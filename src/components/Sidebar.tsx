import { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Code2,
  Cpu,
  Edit3,
  Lock,
  MessageSquare,
  MoreHorizontal,
  Pin,
  PinOff,
  Search,
  Settings,
  SquarePen,
  Trash2,
  Unlock,
  WifiOff,
  X,
} from "lucide-react";
import { useOnlineStatus } from "../hooks/usePWAInstall";
import type { TranslationStrings } from "../i18n/translations";
import type { Thread, WorkspaceTab } from "../types/chat";
import { MODE_META } from "../types/chat";

export type ViewModePreference = "auto" | "desktop" | "mobile";
export type UiScalePreference = "compact" | "normal" | "large";

interface SidebarProps {
  t: TranslationStrings;
  threads: Thread[];
  activeThreadId: string;
  activeTab: WorkspaceTab;
  downloadedModelsCount: number;
  isOpenMobile: boolean;
  forceDesktopLayout?: boolean;
  onCloseMobile: () => void;
  onChangeTab: (tab: WorkspaceTab) => void;
  onOpenSettings: () => void;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onPinThread: (id: string) => void;
  onRenameThread: (id: string, title: string) => void;
  onLockThread: (id: string) => void;
  onDeleteThread: (id: string) => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function Sidebar({
  t,
  threads,
  activeThreadId,
  activeTab,
  downloadedModelsCount,
  isOpenMobile,
  forceDesktopLayout = false,
  onCloseMobile,
  onChangeTab,
  onOpenSettings,
  onSelectThread,
  onNewThread,
  onPinThread,
  onRenameThread,
  onLockThread,
  onDeleteThread,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpenThreadId, setMenuOpenThreadId] = useState<string | null>(null);
  const [renamingThreadId, setRenamingThreadId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const isOnline = useOnlineStatus();

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (th) =>
        th.title.toLowerCase().includes(q) ||
        th.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [threads, searchQuery]);

  const pinnedThreads = useMemo(
    () => filteredThreads.filter((th) => th.pinned),
    [filteredThreads]
  );

  const regularThreads = useMemo(
    () => filteredThreads.filter((th) => !th.pinned),
    [filteredThreads]
  );

  const renderThreadRow = (thread: Thread) => {
    const isActive = thread.id === activeThreadId && activeTab === "chat";
    const isMenuOpen = menuOpenThreadId === thread.id;
    const isRenaming = renamingThreadId === thread.id;

    return (
      <li key={thread.id} className="group relative">
        {isRenaming ? (
          <div className="flex items-center gap-1.5 rounded-xl border border-blue-500 bg-white px-2.5 py-2 dark:bg-[#0B0F17]">
            <input
              type="text"
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && renameDraft.trim()) {
                  onRenameThread(thread.id, renameDraft.trim());
                  setRenamingThreadId(null);
                }
                if (e.key === "Escape") {
                  setRenamingThreadId(null);
                }
              }}
              autoFocus
              className="min-w-0 flex-1 bg-transparent text-xs text-slate-900 focus:outline-none dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                if (renameDraft.trim()) {
                  onRenameThread(thread.id, renameDraft.trim());
                }
                setRenamingThreadId(null);
              }}
              aria-label="Save thread title"
              className="rounded-lg bg-blue-600 p-1 text-white"
            >
              <Check className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              onChangeTab("chat");
              onSelectThread(thread.id);
              onCloseMobile();
              setMenuOpenThreadId(null);
            }}
            className={`flex w-full flex-col items-start rounded-xl px-3 py-2 pr-9 text-left transition-colors ${
              isActive
                ? "bg-slate-100 text-slate-900 dark:bg-slate-800/80 dark:text-white"
                : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40"
            }`}
          >
            <div className="flex w-full items-center gap-2">
              {thread.pinned ? (
                <Pin className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
              ) : (
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
              )}
              <span className="truncate text-[13px] font-medium flex-1">
                {thread.title}
              </span>
              {thread.locked && (
                <Lock className="h-3 w-3 shrink-0 text-amber-500" />
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 pl-5.5 text-[11px] text-slate-400 tabular-nums">
              <span>{MODE_META[thread.mode].shortLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(thread.updatedAt)}</span>
            </div>
          </button>
        )}

        {!isRenaming && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpenThreadId((prev) =>
                prev === thread.id ? null : thread.id
              );
            }}
            aria-label={`Actions for ${thread.title}`}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        )}

        {isMenuOpen && (
          <div className="absolute right-1 top-full z-40 mt-1 w-40 rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-[#161E2E]">
            <button
              type="button"
              onClick={() => {
                onPinThread(thread.id);
                setMenuOpenThreadId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {thread.pinned ? (
                <>
                  <PinOff className="h-3.5 w-3.5" />
                  <span>{t.unpinChat}</span>
                </>
              ) : (
                <>
                  <Pin className="h-3.5 w-3.5" />
                  <span>{t.pinChat}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setRenamingThreadId(thread.id);
                setRenameDraft(thread.title);
                setMenuOpenThreadId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{t.renameChat}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onLockThread(thread.id);
                setMenuOpenThreadId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {thread.locked ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span>{t.unlockChat}</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>{t.lockChat}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={Boolean(thread.locked)}
              onClick={() => {
                onDeleteThread(thread.id);
                setMenuOpenThreadId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.deleteLabel}</span>
            </button>
          </div>
        )}
      </li>
    );
  };

  const sidebarContent = (
    <aside className="safe-app-shell flex h-full w-[276px] flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101622]">
      {/* ChatGPT-Style Search + New Chat Header */}
      <div className="flex items-center gap-2 px-3 pt-3.5 pb-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.filterThreads}
            aria-label={t.filterThreads}
            className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-[#161E2E] dark:text-slate-200 dark:placeholder:text-slate-500"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            onChangeTab("chat");
            onNewThread();
            onCloseMobile();
          }}
          title={t.newThread}
          aria-label={t.newThread}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <SquarePen className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden shrink-0"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary ChatGPT Drawer Navigation */}
      <div className="space-y-0.5 px-2.5 pb-2.5 border-b border-slate-200/70 dark:border-slate-800/70">
        <button
          type="button"
          onClick={() => {
            onChangeTab("chat");
            onCloseMobile();
          }}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
            activeTab === "chat"
              ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
              : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40"
          }`}
        >
          <img
            src="/app-icon.png"
            alt=""
            className="h-5 w-5 aspect-square rounded object-contain shrink-0"
          />
          <span className="truncate">{t.brandName}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onChangeTab("models");
            onCloseMobile();
          }}
          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
            activeTab === "models"
              ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
              : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40"
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Cpu className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
            <span className="truncate">{t.navModels}</span>
          </span>
          {downloadedModelsCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {downloadedModelsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            onChangeTab("ide");
            onCloseMobile();
          }}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
            activeTab === "ide"
              ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
              : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40"
          }`}
        >
          <Code2 className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
          <span className="truncate">{t.navIde}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onChangeTab("directory");
            onCloseMobile();
          }}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
            activeTab === "directory"
              ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
              : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40"
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
          <span className="truncate">{t.navDirectory}</span>
        </button>
      </div>

      {/* Scrollable Chat History (Pinned + Chats) */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-3">
        {pinnedThreads.length > 0 && (
          <div>
            <div className="mb-1 flex items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
              <span>{t.pinnedChats}</span>
              <span className="tabular-nums">{pinnedThreads.length}</span>
            </div>
            <ul className="space-y-0.5">{pinnedThreads.map(renderThreadRow)}</ul>
          </div>
        )}

        <div>
          <div className="mb-1 flex items-center justify-between px-2 text-[11px] font-medium text-slate-400">
            <span>{t.conversations}</span>
            <span className="tabular-nums">{regularThreads.length}</span>
          </div>

          {filteredThreads.length === 0 ? (
            <div className="px-2 py-6 text-center text-xs text-slate-400">
              {t.noMatchingChats}
            </div>
          ) : (
            <ul className="space-y-0.5">{regularThreads.map(renderThreadRow)}</ul>
          )}
        </div>
      </div>

      {/* Clean Single Settings Footer Bar (like ChatGPT Android) */}
      <div className="border-t border-slate-200/80 p-2.5 dark:border-slate-800 space-y-1.5">
        {!isOnline && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-300/70 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>{t.offlineModeActive}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/app-icon.png"
              alt="OMARVIO Offline Ai"
              className="h-7 w-7 aspect-square rounded-full object-contain shrink-0"
            />
            <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
              {t.brandName}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 shrink-0">
            <Settings className="h-3.5 w-3.5" />
            <span>{t.settingsTitle}</span>
          </span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div
        className={
          forceDesktopLayout ? "block shrink-0" : "hidden lg:block lg:shrink-0"
        }
      >
        {sidebarContent}
      </div>

      {!forceDesktopLayout && isOpenMobile && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
