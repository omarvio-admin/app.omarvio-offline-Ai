import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Cpu,
  Download,
  FileText,
  Globe,
  Layers,
  Menu,
  MessageSquare,
  Music,
  Play,
  RotateCcw,
  Settings,
  Smartphone,
  SquarePen,
} from "lucide-react";
import { Composer } from "./components/Composer";
import {
  ANDROID_STARTER_FILES,
  IdeWorkspace,
  WEB_STARTER_FILES,
} from "./components/IdeWorkspace";
import { MarkdownRenderer } from "./components/MarkdownRenderer";
import { OfflineModelsHub } from "./components/OfflineModelsHub";
import { PhoneDirectoryView } from "./components/PhoneDirectoryView";
import { SettingsModal } from "./components/SettingsModal";
import {
  Sidebar,
  type UiScalePreference,
  type ViewModePreference,
} from "./components/Sidebar";
import {
  getTranslations,
  SUPPORTED_LANGUAGES,
  type LanguageCode,
} from "./i18n/translations";
import {
  type CachedModelMap,
  checkAllCachedModels,
  GLOBAL_OFFLINE_MODELS,
  listLocalVaultModels,
  streamOfflineChat,
} from "./services/offlineModels";
import type {
  ActiveOfflineEngine,
  Attachment,
  ChatMessage,
  CustomizeSettings,
  DictionaryWord,
  IdeFile,
  LocalVaultModel,
  PersonalityPreset,
  Thread,
  WorkspaceMode,
  WorkspaceTab,
} from "./types/chat";
import { MODE_META } from "./types/chat";

const STORAGE_KEY = "omarvio_ai_threads_v1";
const THEME_STORAGE_KEY = "omarvio_ai_theme_v1";
const IDE_FILES_KEY = "omarvio_ide_files_v1";
const LANG_STORAGE_KEY = "omarvio_language_v1";
const VIEW_MODE_KEY = "omarvio_view_mode_v1";
const UI_SCALE_KEY = "omarvio_ui_scale_v1";
const CUSTOMIZE_STORAGE_KEY = "omarvio_customize_v1";
const DICTIONARY_STORAGE_KEY = "omarvio_phone_dictionary_v1";

const DEFAULT_CUSTOMIZE: CustomizeSettings = {
  memories: [],
  personality: "balanced",
  customInstructions: "",
  autoRememberContext: true,
};

const PERSONALITY_PROMPTS: Record<PersonalityPreset, string> = {
  balanced: "",
  concise: "Keep answers brief, direct, and easy to read on a phone screen.",
  coder:
    "Focus on clean, modular production code for Web, Android Kotlin/XML, and APK workflows.",
  teacher:
    "Explain concepts step-by-step with beginner-friendly clarity and examples.",
  creative:
    "Write expressively with rich ideas, engaging phrasing, and original structure.",
};

function createEmptyThread(mode: WorkspaceMode = "assistant"): Thread {
  const now = Date.now();
  return {
    id: `thread-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: "New conversation",
    mode,
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

function deriveThreadTitle(text: string, attachments: Attachment[]): string {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (cleaned.length > 0) {
    return cleaned.length > 44 ? `${cleaned.slice(0, 44)}…` : cleaned;
  }
  if (attachments.length > 0) {
    return `Analysis: ${attachments[0].name}`;
  }
  return "New conversation";
}

function loadThreadsFromStorage(): Thread[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createEmptyThread()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return [createEmptyThread()];
  } catch {
    return [createEmptyThread()];
  }
}

function saveThreadsToStorage(threads: Thread[]): void {
  try {
    const lightweight = threads.slice(0, 35).map((t) => ({
      ...t,
      messages: t.messages.map((m) => ({
        ...m,
        attachments: m.attachments?.map((a) => ({
          id: a.id,
          name: a.name,
          mimeType: a.mimeType,
          data: "",
          mediaSummary: a.mediaSummary,
          sizeBytes: a.sizeBytes,
        })),
      })),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

function loadCustomizeSettings(): CustomizeSettings {
  try {
    const raw = localStorage.getItem(CUSTOMIZE_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMIZE;
    const parsed = JSON.parse(raw) as Partial<CustomizeSettings>;
    return {
      memories: Array.isArray(parsed.memories) ? parsed.memories : [],
      personality: parsed.personality || "balanced",
      customInstructions:
        typeof parsed.customInstructions === "string"
          ? parsed.customInstructions
          : "",
      autoRememberContext:
        typeof parsed.autoRememberContext === "boolean"
          ? parsed.autoRememberContext
          : true,
    };
  } catch {
    return DEFAULT_CUSTOMIZE;
  }
}

function loadCustomWords(): DictionaryWord[] {
  try {
    const raw = localStorage.getItem(DICTIONARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadIdeFiles(): IdeFile[] {
  try {
    const raw = localStorage.getItem(IDE_FILES_KEY);
    if (!raw) return WEB_STARTER_FILES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return WEB_STARTER_FILES;
  } catch {
    return WEB_STARTER_FILES;
  }
}

function extractCodeFilesFromMarkdown(markdown: string): IdeFile[] {
  const regex = /```(\w+)?\n([\s\S]*?)```/g;
  const extracted: IdeFile[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    const lang = (match[1] || "").toLowerCase();
    const code = match[2].trim();
    if (!code) continue;
    if (lang === "html") {
      extracted.push({ path: "index.html", content: code });
    } else if (lang === "css") {
      extracted.push({ path: "styles.css", content: code });
    } else if (lang === "js" || lang === "javascript") {
      extracted.push({ path: "app.js", content: code });
    } else if (lang === "kotlin" || lang === "kt") {
      extracted.push({
        path: "app/src/main/java/com/omarvio/app/MainActivity.kt",
        content: code,
      });
    } else if (lang === "xml") {
      extracted.push({
        path: "app/src/main/res/layout/activity_main.xml",
        content: code,
      });
    }
  }
  return extracted;
}

function decodeBase64TextSnippet(base64: string): string {
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes).slice(0, 6000);
  } catch {
    return "";
  }
}

function extractContextMemoryNote(userText: string): string | null {
  const cleaned = userText.trim().replace(/\s+/g, " ");
  if (cleaned.length < 24) return null;
  const triggerPattern =
    /(my name|i am|remember|prefer|always|building|project|app|bangla|bengali|android|kotlin|website|আমার|মনে রাখ|তৈরি করছি|অ্যাপ|ওয়েবসাইট)/i;
  if (!triggerPattern.test(cleaned)) return null;
  return cleaned.length > 110 ? `${cleaned.slice(0, 110)}…` : cleaned;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("chat");
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
      return "en";
    } catch {
      return "en";
    }
  });
  const [threads, setThreads] = useState<Thread[]>(loadThreadsFromStorage);
  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    const initial = loadThreadsFromStorage();
    return initial[0].id;
  });
  const [ideFiles, setIdeFiles] = useState<IdeFile[]>(loadIdeFiles);
  const [customize, setCustomize] = useState<CustomizeSettings>(
    loadCustomizeSettings
  );
  const [customWords, setCustomWords] = useState<DictionaryWord[]>(
    loadCustomWords
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isModelPopoverOpen, setIsModelPopoverOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark") return true;
      if (saved === "light") return false;
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    } catch {
      return false;
    }
  });

  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );
  const [viewMode, setViewMode] = useState<ViewModePreference>(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODE_KEY);
      if (saved === "desktop" || saved === "mobile" || saved === "auto") {
        return saved;
      }
      return "auto";
    } catch {
      return "auto";
    }
  });
  const [uiScale, setUiScale] = useState<UiScalePreference>(() => {
    try {
      const saved = localStorage.getItem(UI_SCALE_KEY);
      if (saved === "compact" || saved === "normal" || saved === "large") {
        return saved;
      }
      return "normal";
    } catch {
      return "normal";
    }
  });

  const [activeEngine, setActiveEngine] = useState<ActiveOfflineEngine | null>(null);
  const [cachedModels, setCachedModels] = useState<CachedModelMap>({});
  const [localVaultModels, setLocalVaultModels] = useState<LocalVaultModel[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollBottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const modelPopoverRef = useRef<HTMLDivElement | null>(null);

  const t = useMemo(() => getTranslations(language), [language]);

  const speechLang = useMemo(() => {
    return (
      SUPPORTED_LANGUAGES.find((l) => l.code === language)?.speechLang || "en-US"
    );
  }, [language]);

  const downloadedCatalogModels = useMemo(() => {
    return GLOBAL_OFFLINE_MODELS.filter(
      (m) => cachedModels[m.id]?.webgpu || cachedModels[m.id]?.wasm
    );
  }, [cachedModels]);

  const runnableVaultModels = useMemo(() => {
    return localVaultModels.filter(
      (v) => Boolean(v.hasBlob) && v.fileName.toLowerCase().endsWith(".gguf")
    );
  }, [localVaultModels]);

  const downloadedModelsCount = useMemo(() => {
    return downloadedCatalogModels.length + localVaultModels.length;
  }, [downloadedCatalogModels, localVaultModels]);

  const refreshModelCache = async () => {
    const status = await checkAllCachedModels();
    setCachedModels(status);
    setActiveEngine((current) => {
      if (current?.backend === "vault") return current;
      if (current && (status[current.modelId]?.webgpu || status[current.modelId]?.wasm)) {
        return current;
      }
      const firstCached = GLOBAL_OFFLINE_MODELS.find(
        (m) => status[m.id]?.webgpu || status[m.id]?.wasm
      );
      if (firstCached) {
        const entry = status[firstCached.id];
        return {
          modelId: firstCached.id,
          label: firstCached.name,
          backend: entry.webgpu ? "webgpu" : "wasm",
        };
      }
      return null;
    });
  };

  const refreshLocalVault = async () => {
    const items = await listLocalVaultModels();
    setLocalVaultModels(items);
    setActiveEngine((current) => {
      if (current) return current;
      const firstGguf = items.find(
        (v) => Boolean(v.hasBlob) && v.fileName.toLowerCase().endsWith(".gguf")
      );
      if (firstGguf) {
        return {
          modelId: firstGguf.id,
          label: firstGguf.name,
          backend: "vault",
        };
      }
      return null;
    });
  };

  useEffect(() => {
    void refreshModelCache();
    void refreshLocalVault();
    const timer = setTimeout(() => setShowSplash(false), 750);
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (!isModelPopoverOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        modelPopoverRef.current &&
        !modelPopoverRef.current.contains(e.target as Node)
      ) {
        setIsModelPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isModelPopoverOpen]);

  const isMobileViewport = viewportWidth < 768;
  const forceDesktopLayout = viewMode === "desktop";
  const desktopVirtualWidth = 1180;
  const desktopZoom =
    forceDesktopLayout && viewportWidth < desktopVirtualWidth
      ? Math.max(0.28, viewportWidth / desktopVirtualWidth)
      : 1;

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_KEY, viewMode);
    } catch {
      // Ignore
    }
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(UI_SCALE_KEY, uiScale);
    } catch {
      // Ignore
    }
    const basePx = forceDesktopLayout ? 15.5 : isMobileViewport ? 14 : 16;
    const scaleDelta = uiScale === "compact" ? -1.5 : uiScale === "large" ? 1.5 : 0;
    document.documentElement.style.fontSize = `${Math.max(12, basePx + scaleDelta)}px`;
  }, [uiScale, isMobileViewport, forceDesktopLayout]);

  useEffect(() => {
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta?.dir || "ltr";
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore
    }
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore
    }
  }, [isDark]);

  useEffect(() => {
    saveThreadsToStorage(threads);
  }, [threads]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMIZE_STORAGE_KEY, JSON.stringify(customize));
    } catch {
      // Ignore
    }
  }, [customize]);

  useEffect(() => {
    try {
      localStorage.setItem(DICTIONARY_STORAGE_KEY, JSON.stringify(customWords));
    } catch {
      // Ignore
    }
  }, [customWords]);

  useEffect(() => {
    try {
      localStorage.setItem(IDE_FILES_KEY, JSON.stringify(ideFiles));
    } catch {
      // Ignore
    }
  }, [ideFiles]);

  const activeThread = useMemo(() => {
    return threads.find((th) => th.id === activeThreadId) ?? threads[0];
  }, [threads, activeThreadId]);

  useEffect(() => {
    if (activeThread && activeThread.id !== activeThreadId) {
      setActiveThreadId(activeThread.id);
    }
  }, [activeThread, activeThreadId]);

  useEffect(() => {
    if (isStreaming && activeTab === "chat") {
      scrollBottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [activeThread?.messages, isStreaming, activeTab]);

  const updateThread = (threadId: string, updater: (th: Thread) => Thread) => {
    setThreads((prev) =>
      prev.map((th) => (th.id === threadId ? updater(th) : th))
    );
  };

  const handleNewThread = (mode: WorkspaceMode = activeThread?.mode ?? "assistant") => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
      setIsStreaming(false);
    }
    const existingEmpty = threads.find((th) => th.messages.length === 0);
    if (existingEmpty) {
      updateThread(existingEmpty.id, (th) => ({ ...th, mode, updatedAt: Date.now() }));
      setActiveThreadId(existingEmpty.id);
      return;
    }
    const fresh = createEmptyThread(mode);
    setThreads((prev) => [fresh, ...prev]);
    setActiveThreadId(fresh.id);
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const hasMod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (hasMod && !e.shiftKey && !e.altKey && key === "k") {
        e.preventDefault();
        setActiveTab("chat");
        requestAnimationFrame(() => composerTextareaRef.current?.focus());
        return;
      }

      if (hasMod && !e.shiftKey && !e.altKey && key === "n") {
        e.preventDefault();
        setActiveTab("chat");
        handleNewThread();
        requestAnimationFrame(() => {
          composerTextareaRef.current?.focus();
        });
        return;
      }

      if (hasMod && e.shiftKey && !e.altKey && key === "d") {
        e.preventDefault();
        setIsDark((prev) => !prev);
        return;
      }

      if (key === "escape" && !hasMod && !e.shiftKey && !e.altKey) {
        if (isSettingsOpen) {
          setIsSettingsOpen(false);
        } else if (isModelPopoverOpen) {
          setIsModelPopoverOpen(false);
        } else if (isMobileSidebarOpen) {
          setIsMobileSidebarOpen(false);
        } else if (isStreaming) {
          abortControllerRef.current?.abort();
          setIsStreaming(false);
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  });

  const handlePinThread = (id: string) => {
    updateThread(id, (th) => ({ ...th, pinned: !th.pinned }));
  };

  const handleRenameThread = (id: string, title: string) => {
    updateThread(id, (th) => ({ ...th, title, updatedAt: Date.now() }));
  };

  const handleLockThread = (id: string) => {
    updateThread(id, (th) => ({ ...th, locked: !th.locked }));
  };

  const handleDeleteThread = (id: string) => {
    const target = threads.find((th) => th.id === id);
    if (target?.locked) return;

    if (id === activeThread?.id && isStreaming) {
      abortControllerRef.current?.abort();
      setIsStreaming(false);
    }
    setThreads((prev) => {
      const remaining = prev.filter((th) => th.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptyThread();
        setActiveThreadId(fresh.id);
        return [fresh];
      }
      if (id === activeThread?.id) {
        setActiveThreadId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleClearAllThreads = () => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
      setIsStreaming(false);
    }
    setThreads((prev) => {
      const lockedOnly = prev.filter((th) => th.locked);
      if (lockedOnly.length > 0) {
        setActiveThreadId(lockedOnly[0].id);
        return lockedOnly;
      }
      const fresh = createEmptyThread();
      setActiveThreadId(fresh.id);
      return [fresh];
    });
  };

  const handleModeChange = (mode: WorkspaceMode) => {
    if (!activeThread) return;
    updateThread(activeThread.id, (th) => ({ ...th, mode }));
  };

  const buildSystemPrompt = (mode: WorkspaceMode): string => {
    const parts: string[] = [MODE_META[mode].systemPrompt];
    const persona = PERSONALITY_PROMPTS[customize.personality];
    if (persona) parts.push(`Response style: ${persona}`);
    if (customize.customInstructions.trim()) {
      parts.push(`User custom instructions: ${customize.customInstructions.trim()}`);
    }
    if (customize.memories.length > 0) {
      const memList = customize.memories
        .slice(0, 12)
        .map((m) => `- ${m.text}`)
        .join("\n");
      parts.push(`Persistent user memory & context:\n${memList}`);
    }
    return parts.join("\n\n");
  };

  const streamOfflineResponse = async (
    threadId: string,
    mode: WorkspaceMode,
    historyMessages: ChatMessage[],
    assistantMessageId: string
  ) => {
    if (!activeEngine) {
      updateThread(threadId, (th) => ({
        ...th,
        messages: th.messages.map((m) =>
          m.id === assistantMessageId
            ? { ...m, error: t.noModelDownloadedPrompt }
            : m
        ),
      }));
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsStreaming(true);

    try {
      const formattedMessages = historyMessages.map((m) => {
        let content = m.content;
        if (m.attachments && m.attachments.length > 0) {
          const attContext = m.attachments
            .map((a) => {
              if (a.mimeType.startsWith("text/") && a.data) {
                return `[Attached file: ${a.name}]\n${decodeBase64TextSnippet(a.data)}`;
              }
              if (a.mediaSummary) {
                return `[Attached media: ${a.name}]\n${a.mediaSummary}`;
              }
              return `[Attached file: ${a.name} (${a.mimeType})]`;
            })
            .join("\n\n");
          if (attContext) {
            content = `${content}\n\n${attContext}`.trim();
          }
        }
        return {
          role: m.role,
          content,
        };
      });

      const systemPrompt = buildSystemPrompt(mode);

      await streamOfflineChat(
        activeEngine,
        formattedMessages,
        (deltaText) => {
          updateThread(threadId, (th) => ({
            ...th,
            updatedAt: Date.now(),
            messages: th.messages.map((m) =>
              m.id === assistantMessageId
                ? { ...m, content: m.content + deltaText }
                : m
            ),
          }));
        },
        () => {},
        controller.signal,
        systemPrompt
      );
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        const errMessage =
          error instanceof Error
            ? error.message
            : "Offline model inference interrupted.";
        updateThread(threadId, (th) => ({
          ...th,
          messages: th.messages.map((m) =>
            m.id === assistantMessageId ? { ...m, error: errMessage } : m
          ),
        }));
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleSendMessage = async (
    text: string,
    attachments: Attachment[],
    overrideMode?: WorkspaceMode
  ) => {
    if (!activeThread || isStreaming) return;
    if (!activeEngine) {
      setActiveTab("models");
      return;
    }

    if (customize.autoRememberContext) {
      const distilled = extractContextMemoryNote(text);
      if (distilled) {
        setCustomize((prev) => {
          const duplicate = prev.memories.some(
            (m) => m.text.toLowerCase() === distilled.toLowerCase()
          );
          if (duplicate) return prev;
          return {
            ...prev,
            memories: [
              {
                id: `mem-auto-${Date.now()}`,
                text: distilled,
                updatedAt: Date.now(),
              },
              ...prev.memories,
            ].slice(0, 25),
          };
        });
      }
    }

    const targetMode = overrideMode ?? activeThread.mode;
    const now = Date.now();
    const userMessage: ChatMessage = {
      id: `msg-u-${now}`,
      role: "user",
      content: text,
      createdAt: now,
      attachments: attachments.length > 0 ? attachments : undefined,
      mode: targetMode,
    };

    const assistantMessageId = `msg-a-${now + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
      createdAt: now + 1,
      mode: targetMode,
      engineLabel: `${activeEngine.label} (Offline)`,
    };

    const nextHistory = [...activeThread.messages, userMessage];
    const nextTitle =
      activeThread.messages.length === 0
        ? deriveThreadTitle(text, attachments)
        : activeThread.title;

    updateThread(activeThread.id, (th) => ({
      ...th,
      title: nextTitle,
      mode: targetMode,
      updatedAt: now,
      messages: [...th.messages, userMessage, assistantPlaceholder],
    }));

    setTimeout(() => {
      scrollBottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 40);

    await streamOfflineResponse(
      activeThread.id,
      targetMode,
      nextHistory,
      assistantMessageId
    );
  };

  const handleRegenerate = async (assistantMsgId: string) => {
    if (!activeThread || isStreaming) return;
    const idx = activeThread.messages.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;

    const historyUpToUser = activeThread.messages.slice(0, idx);
    const assistantMsg = activeThread.messages[idx];

    updateThread(activeThread.id, (th) => ({
      ...th,
      updatedAt: Date.now(),
      messages: [
        ...historyUpToUser,
        {
          ...assistantMsg,
          content: "",
          error: undefined,
          engineLabel: activeEngine ? `${activeEngine.label} (Offline)` : undefined,
          createdAt: Date.now(),
        },
      ],
    }));

    await streamOfflineResponse(
      activeThread.id,
      activeThread.mode,
      historyUpToUser,
      assistantMsg.id
    );
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  };

  const handleCopyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(id);
      setTimeout(() => setCopiedMessageId(null), 1800);
    } catch {
      // Ignore
    }
  };

  const handleOpenCodeInIde = (markdown: string) => {
    const extracted = extractCodeFilesFromMarkdown(markdown);
    if (extracted.length > 0) {
      const merged = new Map<string, string>();
      for (const f of ideFiles) merged.set(f.path, f.content);
      for (const f of extracted) merged.set(f.path, f.content);
      setIdeFiles(
        Array.from(merged.entries()).map(([path, content]) => ({ path, content }))
      );
    }
    setActiveTab("ide");
  };

  const handleExportMarkdown = () => {
    if (!activeThread || activeThread.messages.length === 0) return;
    const lines: string[] = [
      `# ${activeThread.title}`,
      `App: ${t.brandName}`,
      "",
      ...activeThread.messages.flatMap((m) => [
        `## ${m.role === "user" ? "You" : t.brandName}`,
        m.content,
        "",
      ]),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeThread.title.toLowerCase().replace(/[^a-z0-9]+/gi, "-") || "omarvio-offline-chat"}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAddDictionaryWord = (word: Omit<DictionaryWord, "id" | "isCustom">) => {
    const entry: DictionaryWord = {
      ...word,
      id: `custom-word-${Date.now()}`,
      isCustom: true,
    };
    setCustomWords((prev) => [entry, ...prev]);
  };

  const handleDeleteDictionaryWord = (id: string) => {
    setCustomWords((prev) => prev.filter((w) => w.id !== id));
  };

  const handleLaunchTaskInChat = (prompt: string) => {
    setActiveTab("chat");
    if (activeEngine) {
      void handleSendMessage(prompt, []);
    } else {
      setActiveTab("models");
    }
  };

  const handleLaunchMediaTask = () => {
    setActiveTab("chat");
    requestAnimationFrame(() => fileInputRef.current?.click());
  };

  const handleOpenIdeTask = (target: "web" | "android") => {
    setIdeFiles(target === "android" ? ANDROID_STARTER_FILES : WEB_STARTER_FILES);
    setActiveTab("ide");
  };

  const hasMessages = (activeThread?.messages.length ?? 0) > 0;

  return (
    <div className="safe-app-shell h-dvh w-full overflow-hidden bg-[#FAF9F6] text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
      {showSplash && (
        <div
          onClick={() => setShowSplash(false)}
          role="presentation"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3.5 bg-[#0B0F17] text-white transition-opacity"
        >
          <img
            src="/app-icon.png"
            alt="OMARVIO Offline Ai"
            className="h-28 w-28 aspect-square rounded-2xl object-contain shadow-2xl"
          />
          <p className="font-display text-lg font-bold tracking-tight">
            {t.brandName}
          </p>
        </div>
      )}

      <div
        className="flex h-full w-full overflow-hidden"
        style={
          desktopZoom < 1
            ? {
                width: `${desktopVirtualWidth}px`,
                height: `${100 / desktopZoom}dvh`,
                zoom: desktopZoom,
              }
            : undefined
        }
      >
        <Sidebar
          t={t}
          threads={threads}
          activeThreadId={activeThread?.id ?? ""}
          activeTab={activeTab}
          downloadedModelsCount={downloadedModelsCount}
          isOpenMobile={isMobileSidebarOpen}
          forceDesktopLayout={forceDesktopLayout}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onChangeTab={setActiveTab}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onSelectThread={(id) => {
            if (isStreaming) {
              abortControllerRef.current?.abort();
              setIsStreaming(false);
            }
            setActiveThreadId(id);
          }}
          onNewThread={() => {
            handleNewThread();
            requestAnimationFrame(() => composerTextareaRef.current?.focus());
          }}
          onPinThread={handlePinThread}
          onRenameThread={handleRenameThread}
          onLockThread={handleLockThread}
          onDeleteThread={handleDeleteThread}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Pure ChatGPT-Style Minimal Top Header */}
          <header className="relative z-20 flex items-center justify-between gap-2 bg-[#FAF9F6]/90 px-3 py-2.5 backdrop-blur-sm dark:bg-[#0B0F17]/90 sm:px-5">
            {/* Left: Hamburger */}
            <div className="flex items-center gap-2 shrink-0">
              {!forceDesktopLayout && (
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(true)}
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
              )}

              {activeTab !== "chat" && (
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{t.backToChat}</span>
                </button>
              )}
            </div>

            {/* Center: Model Selector Pill */}
            <div className="flex min-w-0 flex-1 items-center justify-center">
              {activeTab === "chat" ? (
                <div ref={modelPopoverRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsModelPopoverOpen((prev) => !prev)}
                    className="inline-flex max-w-[220px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161E2E] dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${
                        activeEngine ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    <span className="truncate">
                      {activeEngine ? activeEngine.label : t.selectModelPrompt}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>

                  {isModelPopoverOpen && (
                    <div className="absolute left-1/2 top-full z-40 mt-2 w-64 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl dark:border-slate-800 dark:bg-[#161E2E]">
                      <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {t.downloadedModelsStrip} ({downloadedModelsCount})
                      </div>

                      {downloadedCatalogModels.length === 0 &&
                      runnableVaultModels.length === 0 ? (
                        <p className="px-2.5 py-2 text-xs text-slate-500 dark:text-slate-400">
                          {t.noModelDownloadedPrompt}
                        </p>
                      ) : (
                        <div className="max-h-56 space-y-0.5 overflow-y-auto">
                          {downloadedCatalogModels.map((m) => {
                            const entry = cachedModels[m.id];
                            const backend = entry?.webgpu ? "webgpu" : "wasm";
                            const selected =
                              activeEngine?.modelId === m.id &&
                              activeEngine?.backend !== "vault";
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  setActiveEngine({
                                    modelId: m.id,
                                    label: m.name,
                                    backend,
                                  });
                                  setIsModelPopoverOpen(false);
                                }}
                                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                                  selected
                                    ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                  <span className="truncate font-medium">
                                    {m.name}
                                  </span>
                                </span>
                                <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                                  {m.sizeDisplay}
                                </span>
                              </button>
                            );
                          })}
                          {runnableVaultModels.map((v) => {
                            const selected =
                              activeEngine?.modelId === v.id &&
                              activeEngine?.backend === "vault";
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => {
                                  setActiveEngine({
                                    modelId: v.id,
                                    label: v.name,
                                    backend: "vault",
                                  });
                                  setIsModelPopoverOpen(false);
                                }}
                                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                                  selected
                                    ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                  <span className="truncate font-medium">
                                    {v.name}
                                  </span>
                                </span>
                                <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                                  GGUF
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-1 border-t border-slate-200/80 pt-1 dark:border-slate-800 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsModelPopoverOpen(false);
                            setActiveTab("models");
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                        >
                          <Cpu className="h-3.5 w-3.5" />
                          <span>{t.openModelsHub}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsModelPopoverOpen(false);
                            setIsSettingsOpen(true);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Settings className="h-3.5 w-3.5" />
                          <span>{t.settingsAndMemory}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <span className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {activeTab === "models"
                    ? t.navModels
                    : activeTab === "ide"
                    ? t.navIde
                    : t.navDirectory}
                </span>
              )}
            </div>

            {/* Right: Export (if messages), Settings, New Chat */}
            <div className="flex items-center gap-1 shrink-0">
              {activeTab === "chat" && hasMessages && (
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  title={t.exportMd}
                  aria-label={t.exportMd}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                title={t.settingsTitle}
                aria-label={t.settingsTitle}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              >
                <Settings className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("chat");
                  handleNewThread();
                  requestAnimationFrame(() =>
                    composerTextareaRef.current?.focus()
                  );
                }}
                title={t.newThread}
                aria-label={t.newThread}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-700 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <SquarePen className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Compact Mobile Workspace Bar so Chat, Models, IDE & Tools are always 1 tap away */}
          {!forceDesktopLayout && (
            <nav
              aria-label="Workspace tabs"
              className="grid grid-cols-4 gap-1 border-b border-slate-200/80 bg-[#FAF9F6] px-2.5 pb-2 dark:border-slate-800/80 dark:bg-[#0B0F17] lg:hidden"
            >
              {(
                [
                  {
                    id: "chat" as WorkspaceTab,
                    label: t.tabShortChat,
                    icon: MessageSquare,
                  },
                  {
                    id: "models" as WorkspaceTab,
                    label: t.tabShortModels,
                    icon: Cpu,
                    badge: downloadedModelsCount,
                  },
                  {
                    id: "ide" as WorkspaceTab,
                    label: t.tabShortIde,
                    icon: Code2,
                  },
                  {
                    id: "directory" as WorkspaceTab,
                    label: t.tabShortTools,
                    icon: BookOpen,
                  },
                ]
              ).map((tabItem) => {
                const IconComp = tabItem.icon;
                const isActive = activeTab === tabItem.id;
                return (
                  <button
                    key={tabItem.id}
                    type="button"
                    onClick={() => setActiveTab(tabItem.id)}
                    className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap min-w-0 ${
                      isActive
                        ? "bg-blue-700 text-white shadow-xs dark:bg-blue-600"
                        : "bg-slate-200/60 text-slate-700 hover:bg-slate-200 dark:bg-[#161E2E] dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <IconComp className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{tabItem.label}</span>
                    {typeof tabItem.badge === "number" && (
                      <span
                        className={`rounded-full px-1 text-[10px] font-semibold tabular-nums shrink-0 ${
                          tabItem.badge > 0
                            ? isActive
                              ? "bg-emerald-500 text-white"
                              : "bg-emerald-600/20 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : isActive
                            ? "bg-white/20 text-white"
                            : "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {tabItem.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Workspace Content */}
          {activeTab === "ide" ? (
            <IdeWorkspace
              t={t}
              files={ideFiles}
              activeEngine={activeEngine}
              forceDesktopLayout={forceDesktopLayout}
              onChangeFiles={setIdeFiles}
              onOpenModelsHub={() => setActiveTab("models")}
            />
          ) : activeTab === "models" ? (
            <OfflineModelsHub
              t={t}
              cachedModels={cachedModels}
              localVaultModels={localVaultModels}
              activeEngine={activeEngine}
              forceDesktopLayout={forceDesktopLayout}
              onRefreshCache={refreshModelCache}
              onRefreshVault={refreshLocalVault}
              onSelectEngine={setActiveEngine}
              onOpenChat={() => setActiveTab("chat")}
            />
          ) : activeTab === "directory" ? (
            <PhoneDirectoryView
              t={t}
              customWords={customWords}
              forceDesktopLayout={forceDesktopLayout}
              onAddWord={handleAddDictionaryWord}
              onDeleteWord={handleDeleteDictionaryWord}
              onLaunchTaskInChat={handleLaunchTaskInChat}
              onLaunchMediaTask={handleLaunchMediaTask}
              onOpenIdeTask={handleOpenIdeTask}
            />
          ) : (
            <>
              <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
                {!hasMessages ? (
                  <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-4 py-6 text-center">
                    <img
                      src="/app-icon.png"
                      alt="OMARVIO Offline Ai"
                      className="mb-3 h-12 w-12 aspect-square rounded-2xl object-contain shadow-sm"
                    />
                    <h1
                      className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
                      style={{ textWrap: "balance" }}
                    >
                      {t.heroGreeting}
                    </h1>
                    <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                      {t.heroSubtitle}
                    </p>

                    {!activeEngine && (
                      <div className="mt-4 w-full max-w-md rounded-2xl border border-blue-500/30 bg-blue-50/70 p-3.5 text-left dark:border-blue-500/30 dark:bg-blue-950/25">
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {t.noModelDownloadedPrompt}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab("models")}
                          className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                        >
                          <Cpu className="h-4 w-4 shrink-0" />
                          <span>{t.openModelsHub}</span>
                        </button>
                      </div>
                    )}

                    <div className="mt-4 grid w-full max-w-lg grid-cols-2 gap-2.5 text-left">
                      <button
                        type="button"
                        onClick={() => setActiveTab("models")}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-500/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:hover:bg-slate-800/70"
                      >
                        <Cpu className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="min-w-0 text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                          {t.cardOfflineModels}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenIdeTask("web")}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-500/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:hover:bg-slate-800/70"
                      >
                        <Globe className="mt-0.5 h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="min-w-0 text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                          {t.cardWebApp}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenIdeTask("android")}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-500/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:hover:bg-slate-800/70"
                      >
                        <Smartphone className="mt-0.5 h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />
                        <span className="min-w-0 text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                          {t.cardAndroidApp}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleLaunchMediaTask}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-500/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:hover:bg-slate-800/70"
                      >
                        <Music className="mt-0.5 h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="min-w-0 text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                          {t.cardMediaAnalyze}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto w-full max-w-3xl divide-y divide-slate-200/70 px-3.5 py-4 dark:divide-slate-800/70 sm:px-6 sm:py-6">
                    {activeThread?.messages.map((msg, idx) => {
                      const isUser = msg.role === "user";
                      const isLastAssistant =
                        !isUser && idx === activeThread.messages.length - 1;
                      const timeStr = new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      });
                      const hasCodeBlocks =
                        !isUser &&
                        /```(html|css|js|javascript|kotlin|kt|xml)/i.test(
                          msg.content
                        );

                      return (
                        <article
                          key={msg.id}
                          className="py-5 first:pt-1 last:pb-3"
                        >
                          <div className="mb-2 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {isUser ? t.youLabel : t.brandName}
                              </span>
                              {!isUser && msg.engineLabel && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate max-w-[140px]">
                                    {msg.engineLabel}
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span>{timeStr}</span>
                            </div>

                            {!isUser &&
                              msg.content &&
                              !(isStreaming && isLastAssistant) && (
                                <div className="flex flex-wrap items-center gap-1">
                                  {hasCodeBlocks && (
                                    <button
                                      type="button"
                                      onClick={() => handleOpenCodeInIde(msg.content)}
                                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 whitespace-nowrap"
                                    >
                                      <Play className="h-3.5 w-3.5" />
                                      <span>IDE</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyMessage(msg.id, msg.content)
                                    }
                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap"
                                  >
                                    {copiedMessageId === msg.id ? (
                                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRegenerate(msg.id)}
                                    aria-label="Regenerate response"
                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap"
                                  >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                          </div>

                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mb-3 flex flex-wrap gap-2">
                              {msg.attachments.map((att) => {
                                const isAudio = att.mimeType.startsWith("audio/");
                                const isVideo = att.mimeType.startsWith("video/");
                                const isImage = att.mimeType.startsWith("image/");

                                if (isImage && att.previewUrl) {
                                  return (
                                    <img
                                      key={att.id}
                                      src={att.previewUrl}
                                      alt={att.name}
                                      referrerPolicy="no-referrer"
                                      className="max-h-56 rounded-xl border border-slate-200 object-contain dark:border-slate-800"
                                    />
                                  );
                                }

                                if (isAudio) {
                                  return (
                                    <div
                                      key={att.id}
                                      className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                                    >
                                      <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200">
                                        <Music className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                        <span className="truncate">{att.name}</span>
                                      </div>
                                      {att.previewUrl && (
                                        <audio
                                          controls
                                          src={att.previewUrl}
                                          className="w-full h-8"
                                        />
                                      )}
                                      {att.mediaSummary && (
                                        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                          {att.mediaSummary}
                                        </p>
                                      )}
                                    </div>
                                  );
                                }

                                if (isVideo) {
                                  return (
                                    <div
                                      key={att.id}
                                      className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                                    >
                                      <p className="mb-1.5 truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                                        {att.name}
                                      </p>
                                      {att.previewUrl && (
                                        <video
                                          controls
                                          src={att.previewUrl}
                                          className="max-h-60 w-full rounded-lg bg-black"
                                        />
                                      )}
                                      {att.mediaSummary && (
                                        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                          {att.mediaSummary}
                                        </p>
                                      )}
                                    </div>
                                  );
                                }

                                return (
                                  <div
                                    key={att.id}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                                  >
                                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                                    <span>{att.name}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {isUser ? (
                            <div className="whitespace-pre-wrap text-[15px] leading-[1.65] text-slate-900 dark:text-slate-100 max-w-[72ch]">
                              {msg.content}
                            </div>
                          ) : msg.error ? (
                            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                              <div className="space-y-1">
                                <p className="font-medium">
                                  {t.offlineRequestError}
                                </p>
                                <p className="text-xs opacity-90">{msg.error}</p>
                              </div>
                            </div>
                          ) : msg.content ? (
                            <MarkdownRenderer content={msg.content} />
                          ) : (
                            <div className="flex items-center gap-2.5 py-2 text-sm text-slate-500 dark:text-slate-400">
                              <span className="inline-block h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                              <span>{t.runningOfflineDevice}</span>
                            </div>
                          )}
                        </article>
                      );
                    })}
                    <div ref={scrollBottomRef} className="h-2" />
                  </div>
                )}
              </main>

              <div className="bg-[#FAF9F6]/90 backdrop-blur-sm dark:bg-[#0B0F17]/95">
                <Composer
                  t={t}
                  isStreaming={isStreaming}
                  activeEngine={activeEngine}
                  activeMode={activeThread?.mode ?? "assistant"}
                  speechLang={speechLang}
                  onChangeMode={handleModeChange}
                  onOpenModelsHub={() => setActiveTab("models")}
                  onOpenIde={() => setActiveTab("ide")}
                  onOpenDirectory={() => setActiveTab("directory")}
                  onSend={(text, attachments) => handleSendMessage(text, attachments)}
                  onStop={handleStopStreaming}
                  fileInputRef={fileInputRef}
                  textareaRef={composerTextareaRef}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <SettingsModal
        t={t}
        isOpen={isSettingsOpen}
        language={language}
        isDark={isDark}
        viewMode={viewMode}
        uiScale={uiScale}
        threadsCount={threads.length}
        customize={customize}
        activeEngine={activeEngine}
        onClose={() => setIsSettingsOpen(false)}
        onChangeLanguage={setLanguage}
        onToggleTheme={() => setIsDark((d) => !d)}
        onChangeViewMode={setViewMode}
        onChangeUiScale={setUiScale}
        onChangeCustomize={setCustomize}
        onClearAllThreads={handleClearAllThreads}
        onOpenModelsHub={() => setActiveTab("models")}
      />
    </div>
  );
}
