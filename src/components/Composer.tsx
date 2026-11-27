import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, ClipboardEvent, KeyboardEvent } from "react";
import JSZip from "jszip";
import {
  ArrowUp,
  BookOpen,
  Camera,
  Code2,
  FileArchive,
  FileText,
  Film,
  Image as ImageIcon,
  Mic,
  Music,
  Plus,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import type { TranslationStrings } from "../i18n/translations";
import type {
  ActiveOfflineEngine,
  Attachment,
  WorkspaceMode,
} from "../types/chat";
import { MODE_META } from "../types/chat";

interface ComposerProps {
  t: TranslationStrings;
  isStreaming: boolean;
  activeEngine: ActiveOfflineEngine | null;
  activeMode: WorkspaceMode;
  speechLang?: string;
  onChangeMode: (mode: WorkspaceMode) => void;
  onOpenModelsHub: () => void;
  onOpenIde: () => void;
  onOpenDirectory: () => void;
  onSend: (text: string, attachments: Attachment[]) => void;
  onStop: () => void;
  fileInputRef?: React.RefObject<HTMLInputElement | null>;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        const commaIdx = result.indexOf(",");
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      } else {
        reject(new Error("Failed to read file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function analyzeAudioFile(file: File, previewUrl: string): Promise<string> {
  const sizeLabel = formatFileSize(file.size);
  try {
    if (file.size <= 45 * 1024 * 1024) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        try {
          const buffer = await file.arrayBuffer();
          const decoded = await ctx.decodeAudioData(buffer.slice(0));
          const channel = decoded.getChannelData(0);
          let peak = 0;
          let sumSq = 0;
          const step = Math.max(1, Math.floor(channel.length / 48000));
          let samples = 0;
          for (let i = 0; i < channel.length; i += step) {
            const abs = Math.abs(channel[i]);
            if (abs > peak) peak = abs;
            sumSq += channel[i] * channel[i];
            samples += 1;
          }
          const rms = samples > 0 ? Math.sqrt(sumSq / samples) : 0;
          const peakDb = peak > 0 ? (20 * Math.log10(peak)).toFixed(1) : "-∞";
          const rmsDb = rms > 0 ? (20 * Math.log10(rms)).toFixed(1) : "-∞";
          return `Audio · ${formatDuration(decoded.duration)} · ${decoded.sampleRate} Hz · Peak ${peakDb} dBFS · RMS ${rmsDb} dBFS · ${sizeLabel}`;
        } finally {
          await ctx.close().catch(() => {});
        }
      }
    }
  } catch {
    // Fallback below
  }

  return await new Promise<string>((resolve) => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    const timer = setTimeout(() => {
      resolve(`Audio · ${sizeLabel}`);
    }, 1500);
    audio.onloadedmetadata = () => {
      clearTimeout(timer);
      resolve(`Audio · ${formatDuration(audio.duration)} · ${sizeLabel}`);
    };
    audio.onerror = () => {
      clearTimeout(timer);
      resolve(`Audio · ${sizeLabel}`);
    };
    audio.src = previewUrl;
  });
}

async function analyzeVideoFile(file: File, previewUrl: string): Promise<string> {
  const sizeLabel = formatFileSize(file.size);
  return await new Promise<string>((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    const timer = setTimeout(() => {
      resolve(`Video · ${sizeLabel}`);
    }, 1800);
    video.onloadedmetadata = () => {
      clearTimeout(timer);
      const dims =
        video.videoWidth && video.videoHeight
          ? `${video.videoWidth}×${video.videoHeight}`
          : "Video";
      resolve(`Video · ${dims} · ${formatDuration(video.duration)} · ${sizeLabel}`);
    };
    video.onerror = () => {
      clearTimeout(timer);
      resolve(`Video · ${sizeLabel}`);
    };
    video.src = previewUrl;
  });
}

export function Composer({
  t,
  isStreaming,
  activeEngine,
  activeMode,
  speechLang = "en-US",
  onChangeMode,
  onOpenModelsHub,
  onOpenIde,
  onOpenDirectory,
  onSend,
  onStop,
  fileInputRef: externalFileInputRef,
  textareaRef: externalTextareaRef,
}: ComposerProps) {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  const internalFileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const documentInputRef = useRef<HTMLInputElement | null>(null);
  const internalTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const activeFileInputRef = externalFileInputRef ?? internalFileInputRef;
  const textareaRef = externalTextareaRef ?? internalTextareaRef;

  useEffect(() => {
    if (!showPlusMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setShowPlusMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showPlusMenu]);

  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const toggleVoiceInput = () => {
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setUploadError("Voice speech recognition is not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = speechLang;
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const chunks: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const transcript = event.results[i]?.[0]?.transcript;
          if (transcript) chunks.push(transcript);
        }
        const spoken = chunks.join(" ").trim();
        if (spoken) {
          setText((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
          requestAnimationFrame(resizeTextarea);
        }
      };

      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
      setUploadError(null);
    } catch {
      setIsRecording(false);
      setUploadError("Microphone access could not be started.");
    }
  };

  const processFiles = async (files: FileList | File[]) => {
    setUploadError(null);
    const list = Array.from(files);
    const nextAttachments: Attachment[] = [];

    for (const file of list) {
      const lower = file.name.toLowerCase();
      const isAudio =
        file.type.startsWith("audio/") ||
        /\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(lower);
      const isVideo =
        file.type.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi)$/i.test(lower);

      const maxBytes = isAudio || isVideo ? 150 * 1024 * 1024 : 20 * 1024 * 1024;
      if (file.size > maxBytes) {
        setUploadError(
          `"${file.name}" exceeds the ${isAudio || isVideo ? "150 MB" : "20 MB"} attachment limit.`
        );
        continue;
      }

      if (lower.endsWith(".zip")) {
        try {
          const zip = await JSZip.loadAsync(await file.arrayBuffer());
          const entries = Object.values(zip.files).filter((z) => !z.dir);
          const snippets: string[] = [`Archive: ${file.name} (${entries.length} files)`];
          for (const entry of entries.slice(0, 20)) {
            if (/\.(png|jpg|jpeg|gif|webp|ico|woff2?|ttf|jar|so|apk)$/i.test(entry.name)) {
              snippets.push(`- ${entry.name} (binary)`);
              continue;
            }
            const content = await entry.async("string");
            snippets.push(`\n--- ${entry.name} ---\n${content.slice(0, 4000)}`);
          }
          const combined = snippets.join("\n");
          nextAttachments.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: `${file.name} (extracted)`,
            mimeType: "text/plain",
            data: encodeUtf8ToBase64(combined),
            sizeBytes: file.size,
          });
          continue;
        } catch {
          setUploadError(`Could not extract "${file.name}".`);
          continue;
        }
      }

      if (isAudio) {
        const previewUrl = URL.createObjectURL(file);
        const mediaSummary = await analyzeAudioFile(file, previewUrl);
        nextAttachments.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || "audio/mpeg",
          data: "",
          previewUrl,
          mediaSummary,
          sizeBytes: file.size,
        });
        continue;
      }

      if (isVideo) {
        const previewUrl = URL.createObjectURL(file);
        const mediaSummary = await analyzeVideoFile(file, previewUrl);
        nextAttachments.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || "video/mp4",
          data: "",
          previewUrl,
          mediaSummary,
          sizeBytes: file.size,
        });
        continue;
      }

      const isImage = file.type.startsWith("image/");
      const isPdf = file.type === "application/pdf";
      const mimeType = isImage || isPdf ? file.type : "text/plain";
      const base64 = await fileToBase64(file);

      nextAttachments.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        mimeType,
        data: base64,
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
        sizeBytes: file.size,
      });
    }

    if (nextAttachments.length > 0) {
      setAttachments((prev) => [...prev, ...nextAttachments].slice(0, 4));
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handlePaste = async (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.files;
    if (items && items.length > 0) {
      e.preventDefault();
      await processFiles(items);
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((a) => a.id !== id);
    });
  };

  const submitMessage = () => {
    if (isStreaming) return;
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;

    if (!activeEngine) {
      onOpenModelsHub();
      return;
    }

    onSend(trimmed, attachments);
    setText("");
    setAttachments([]);
    setUploadError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const hasContent = Boolean(text.trim() || attachments.length > 0);

  return (
    <div
      ref={menuContainerRef}
      className="relative mx-auto w-full max-w-3xl px-3 pb-3 pt-1.5 sm:px-6 sm:pb-5"
    >
      {/* Hidden File Inputs */}
      <input
        ref={activeFileInputRef}
        type="file"
        multiple
        accept="*/*,.zip"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={mediaInputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={audioInputRef}
        type="file"
        multiple
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={documentInputRef}
        type="file"
        multiple
        accept=".pdf,.txt,.md,.doc,.docx,.csv,.json,.zip,.html,.css,.js,.ts,.kt,.xml,*/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Upload Error */}
      {uploadError && (
        <div className="mb-2 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <span className="truncate">{uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="ml-2 rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
            aria-label="Dismiss upload error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ChatGPT-Style [+] Action Sheet with Documents, Media & Tools */}
      {showPlusMenu && (
        <div className="absolute bottom-full left-3 right-3 z-30 mb-2 max-w-xs rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xl dark:border-slate-800 dark:bg-[#171F2E] sm:left-6">
          {/* Top 3 Quick Tiles: Camera, Photos, Documents */}
          <div className="grid grid-cols-3 gap-1.5 pb-2 border-b border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setShowPlusMenu(false);
                cameraInputRef.current?.click();
              }}
              className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 px-2 py-2.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Camera className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              <span className="truncate max-w-full">{t.plusCamera}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPlusMenu(false);
                mediaInputRef.current?.click();
              }}
              className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 px-2 py-2.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ImageIcon className="h-4 w-4 text-blue-500" />
              <span className="truncate max-w-full">{t.plusPhotos}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPlusMenu(false);
                documentInputRef.current?.click();
              }}
              className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 px-2 py-2.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileText className="h-4 w-4 text-amber-500" />
              <span className="truncate max-w-full">{t.plusDocuments}</span>
            </button>
          </div>

          {/* Document & Tool Rows */}
          <div className="mt-1.5 space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setShowPlusMenu(false);
                audioInputRef.current?.click();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Music className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>{t.plusAnalyzeAudio}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPlusMenu(false);
                activeFileInputRef.current?.click();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileArchive className="h-4 w-4 text-violet-500 shrink-0" />
              <span>{t.plusAttachCodeZip}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPlusMenu(false);
                onOpenIde();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Code2 className="h-4 w-4 text-blue-500 shrink-0" />
              <span>{t.navIde}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPlusMenu(false);
                onOpenDirectory();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <BookOpen className="h-4 w-4 text-cyan-500 shrink-0" />
              <span>{t.navDirectory}</span>
            </button>
          </div>

          {/* Mode Selector inside [+] */}
          <div className="mt-2 border-t border-slate-200/80 pt-2 dark:border-slate-800">
            <p className="mb-1 flex items-center gap-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <Sparkles className="h-3 w-3" />
              <span>{t.plusModeLabel}</span>
            </p>
            <div className="grid grid-cols-4 gap-1">
              {(Object.keys(MODE_META) as WorkspaceMode[]).map((modeKey) => {
                const selected = activeMode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => {
                      onChangeMode(modeKey);
                      setShowPlusMenu(false);
                    }}
                    className={`rounded-lg px-1.5 py-1 text-[11px] font-medium transition-colors truncate ${
                      selected
                        ? "bg-blue-700 text-white dark:bg-blue-600"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {MODE_META[modeKey].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Compact Attachment Chips */}
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((att) => {
            const isAudio = att.mimeType.startsWith("audio/");
            const isVideo = att.mimeType.startsWith("video/");
            const isImage = att.mimeType.startsWith("image/");

            return (
              <div
                key={att.id}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-xs dark:border-slate-700 dark:bg-[#171F2E] max-w-full"
              >
                {isImage && att.previewUrl ? (
                  <img
                    src={att.previewUrl}
                    alt={att.name}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded object-cover shrink-0"
                  />
                ) : isAudio ? (
                  <Music className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : isVideo ? (
                  <Film className="h-4 w-4 text-blue-500 shrink-0" />
                ) : (
                  <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                )}

                <div className="min-w-0 max-w-[160px]">
                  <p className="truncate text-[11px] font-medium text-slate-800 dark:text-slate-200">
                    {att.name}
                  </p>
                  <p className="truncate text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {att.mediaSummary || formatFileSize(att.sizeBytes)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveAttachment(att.id)}
                  aria-label={`Remove ${att.name}`}
                  className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Sleek Single-Row ChatGPT Android Pill */}
      <div className="flex items-end gap-1.5 rounded-[26px] border border-slate-200 bg-white px-2 py-1.5 shadow-sm transition-colors focus-within:border-blue-600/60 dark:border-slate-800 dark:bg-[#171F2E] dark:focus-within:border-blue-500/60">
        <button
          type="button"
          onClick={() => setShowPlusMenu((prev) => !prev)}
          aria-label="Documents, media and tools"
          aria-expanded={showPlusMenu}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            showPlusMenu
              ? "bg-blue-700 text-white dark:bg-blue-600"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <Plus
            className={`h-4 w-4 transition-transform ${
              showPlusMenu ? "rotate-45" : ""
            }`}
          />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            resizeTextarea();
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={t.composerPlaceholder}
          aria-label="Prompt input"
          className="max-h-36 min-h-[36px] min-w-0 flex-1 resize-none bg-transparent py-1.5 px-1.5 text-[14px] sm:text-[15px] leading-snug text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        />

        <button
          type="button"
          onClick={toggleVoiceInput}
          aria-label={isRecording ? "Stop voice input" : "Start voice input"}
          title={isRecording ? "Stop voice input" : "Speak in your language"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            isRecording
              ? "bg-red-600 text-white animate-pulse"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          }`}
        >
          {isRecording ? (
            <Square className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
        </button>

        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop response"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submitMessage}
            disabled={!hasContent}
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
