import { useState } from "react";
import {
  Brain,
  Check,
  Edit3,
  Globe,
  Monitor,
  Moon,
  Plus,
  Settings,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import {
  SUPPORTED_LANGUAGES,
  type LanguageCode,
  type TranslationStrings,
} from "../i18n/translations";
import type {
  ActiveOfflineEngine,
  CustomizeSettings,
  PersonalityPreset,
} from "../types/chat";
import { PWAInstallButton } from "./PWAInstallButton";
import type { UiScalePreference, ViewModePreference } from "./Sidebar";

interface SettingsModalProps {
  t: TranslationStrings;
  isOpen: boolean;
  initialSection?: "general" | "customize";
  language: LanguageCode;
  isDark: boolean;
  viewMode: ViewModePreference;
  uiScale: UiScalePreference;
  threadsCount: number;
  customize: CustomizeSettings;
  activeEngine: ActiveOfflineEngine | null;
  onClose: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onToggleTheme: () => void;
  onChangeViewMode: (mode: ViewModePreference) => void;
  onChangeUiScale: (scale: UiScalePreference) => void;
  onChangeCustomize: (next: CustomizeSettings) => void;
  onClearAllThreads: () => void;
  onOpenModelsHub: () => void;
}

const getPersonalityOptions = (
  t: TranslationStrings
): Array<{ id: PersonalityPreset; title: string; desc: string }> => [
  { id: "balanced", title: t.personaBalanced, desc: t.personaBalancedDesc },
  { id: "concise", title: t.personaConcise, desc: t.personaConciseDesc },
  { id: "coder", title: t.personaCoder, desc: t.personaCoderDesc },
  { id: "teacher", title: t.personaTeacher, desc: t.personaTeacherDesc },
  { id: "creative", title: t.personaCreative, desc: t.personaCreativeDesc },
];

export function SettingsModal({
  t,
  isOpen,
  language,
  isDark,
  viewMode,
  uiScale,
  threadsCount,
  customize,
  activeEngine,
  onClose,
  onChangeLanguage,
  onToggleTheme,
  onChangeViewMode,
  onChangeUiScale,
  onChangeCustomize,
  onClearAllThreads,
  onOpenModelsHub,
}: SettingsModalProps) {
  const personalityOptions = getPersonalityOptions(t);
  const [section, setSection] = useState<"general" | "customize">("general");
  const [newMemoryText, setNewMemoryText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const handleAddMemory = () => {
    const trimmed = newMemoryText.trim();
    if (!trimmed) return;
    onChangeCustomize({
      ...customize,
      memories: [
        {
          id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: trimmed,
          updatedAt: Date.now(),
        },
        ...customize.memories,
      ],
    });
    setNewMemoryText("");
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;
    onChangeCustomize({
      ...customize,
      memories: customize.memories.map((m) =>
        m.id === id ? { ...m, text: trimmed, updatedAt: Date.now() } : m
      ),
    });
    setEditingId(null);
    setEditingText("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/app-icon.png"
              alt="OMARVIO Offline Ai"
              className="h-8 w-8 aspect-square rounded-lg object-contain shrink-0"
            />
            <div className="min-w-0">
              <h2
                id="settings-modal-title"
                className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate"
              >
                {t.settingsTitle} · {t.brandName}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {activeEngine ? activeEngine.label : t.offlineOnlyBadge}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section Switch */}
        <div className="border-b border-slate-200 px-4 py-2 dark:border-slate-800 sm:px-5">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setSection("general")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                section === "general"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>{t.generalDisplayTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setSection("customize")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                section === "customize"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>
                {t.customizeLabel} &amp; {t.memoryLabel} ({customize.memories.length})
              </span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {section === "general" ? (
            <>
              {/* Account / Active Engine Card */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {t.offlineEngineLabel}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {activeEngine ? activeEngine.label : t.noModelDownloadedPrompt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenModelsHub();
                  }}
                  className="rounded-xl bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 shrink-0"
                >
                  {t.openModelsHub}
                </button>
              </div>

              {/* Language & Theme */}
              <div className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/40">
                <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                  <span className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    <Globe className="h-4 w-4 text-slate-400" />
                    <span>{t.languageLabel}</span>
                  </span>
                  <select
                    aria-label={t.languageLabel}
                    value={language}
                    onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeName}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <span className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    {isDark ? (
                      <Sun className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Moon className="h-4 w-4 text-slate-500" />
                    )}
                    <span>{t.appearanceLabel}</span>
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {isDark ? t.darkTheme : t.lightTheme}
                  </span>
                </button>
              </div>

              {/* View Mode & UI Scale */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {t.layoutModeLabel}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => onChangeViewMode("auto")}
                      className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                        viewMode === "auto"
                          ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                          : "text-slate-500"
                      }`}
                    >
                      {t.viewAuto}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeViewMode("desktop")}
                      className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                        viewMode === "desktop"
                          ? "bg-blue-700 text-white shadow-xs dark:bg-blue-600"
                          : "text-slate-500"
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      <span className="truncate">{t.viewDesktop}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeViewMode("mobile")}
                      className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                        viewMode === "mobile"
                          ? "bg-blue-700 text-white shadow-xs dark:bg-blue-600"
                          : "text-slate-500"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span className="truncate">{t.viewMobile}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {t.uiSizeLabel}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                    {(
                      [
                        { id: "compact", label: t.scaleCompact },
                        { id: "normal", label: t.scaleNormal },
                        { id: "large", label: t.scaleLarge },
                      ] as Array<{ id: UiScalePreference; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeUiScale(opt.id)}
                        className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                          uiScale === opt.id
                            ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                            : "text-slate-500"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Install PWA & Clear History */}
              <div className="space-y-2">
                <PWAInstallButton label={t.installApp} />

                {threadsCount > 0 &&
                  (confirmClear ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs dark:border-red-900/50 dark:bg-red-950/30">
                      <span className="font-medium text-red-700 dark:text-red-300">
                        {t.clearConfirmPrompt}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onClearAllThreads();
                            setConfirmClear(false);
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700"
                        >
                          {t.confirmLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="rounded-lg px-2.5 py-1 font-medium text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          {t.cancelLabel}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200/80 px-3.5 py-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/40 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.clearHistory}</span>
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <>
              {/* Auto-Remember Context */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Brain className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                      {t.autoRememberTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {t.autoRememberDesc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={customize.autoRememberContext}
                  onClick={() =>
                    onChangeCustomize({
                      ...customize,
                      autoRememberContext: !customize.autoRememberContext,
                    })
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    customize.autoRememberContext
                      ? "bg-emerald-600"
                      : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      customize.autoRememberContext
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Saved Memories */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t.memoryLabel} ({customize.memories.length})
                  </h3>
                  {customize.memories.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeCustomize({ ...customize, memories: [] })
                      }
                      className="text-[11px] font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      {t.clearAllLabel}
                    </button>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddMemory();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={newMemoryText}
                    onChange={(e) => setNewMemoryText(e.target.value)}
                    placeholder={t.memoryPlaceholder}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={!newMemoryText.trim()}
                    className="inline-flex items-center gap-1 rounded-xl bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-45 dark:bg-blue-600 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.saveLabel}</span>
                  </button>
                </form>

                {customize.memories.length > 0 && (
                  <ul className="max-h-40 space-y-1.5 overflow-y-auto pr-0.5">
                    {customize.memories.map((mem) => (
                      <li
                        key={mem.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/50"
                      >
                        {editingId === mem.id ? (
                          <div className="flex flex-1 items-center gap-1.5">
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveEdit(mem.id);
                                if (e.key === "Escape") setEditingId(null);
                              }}
                              autoFocus
                              className="min-w-0 flex-1 rounded-lg border border-blue-500 bg-white px-2 py-1 text-xs text-slate-900 focus:outline-none dark:bg-[#0B0F17] dark:text-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(mem.id)}
                              className="rounded-lg bg-emerald-600 p-1 text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <p className="min-w-0 flex-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200 break-words">
                              {mem.text}
                            </p>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(mem.id);
                                  setEditingText(mem.text);
                                }}
                                aria-label="Edit memory"
                                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeCustomize({
                                    ...customize,
                                    memories: customize.memories.filter(
                                      (m) => m.id !== mem.id
                                    ),
                                  })
                                }
                                aria-label="Delete memory"
                                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Personality */}
              <div className="space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                  <span>{t.personalityLabel}</span>
                </h3>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {personalityOptions.map((opt) => {
                    const selected = customize.personality === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeCustomize({ ...customize, personality: opt.id })
                        }
                        className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                          selected
                            ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30"
                            : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:bg-slate-800/60"
                        }`}
                      >
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {opt.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Instructions */}
              <div className="space-y-1.5">
                <label
                  htmlFor="settings-custom-instructions"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  {t.customInstructionsLabel}
                </label>
                <textarea
                  id="settings-custom-instructions"
                  rows={2}
                  value={customize.customInstructions}
                  onChange={(e) =>
                    onChangeCustomize({
                      ...customize,
                      customInstructions: e.target.value,
                    })
                  }
                  placeholder={t.customInstructionsPlaceholder}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
