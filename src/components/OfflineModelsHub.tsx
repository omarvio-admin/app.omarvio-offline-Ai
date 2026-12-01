import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FolderPlus,
  HardDrive,
  Info,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import type { TranslationStrings } from "../i18n/translations";
import {
  addLocalVaultModel,
  type CachedModelMap,
  detectWebGPUSupport,
  downloadOfflineModel,
  GLOBAL_OFFLINE_MODELS,
  isInAppRunnableModel,
  isWasmRunnableModel,
  removeCachedOfflineModel,
  removeLocalVaultModel,
} from "../services/offlineModels";
import type {
  ActiveOfflineEngine,
  DeviceTier,
  GlobalOfflineModel,
  HubModelResult,
  LocalVaultModel,
} from "../types/chat";

interface OfflineModelsHubProps {
  t: TranslationStrings;
  cachedModels: CachedModelMap;
  localVaultModels: LocalVaultModel[];
  activeEngine: ActiveOfflineEngine | null;
  forceDesktopLayout?: boolean;
  onRefreshCache: () => Promise<void>;
  onRefreshVault: () => Promise<void>;
  onSelectEngine: (engine: ActiveOfflineEngine | null) => void;
  onOpenChat: () => void;
}

type HubSection = "catalog" | "huggingface" | "vault";

const QUICK_FAMILIES = [
  { label: "GGUF", query: "gguf" },
  { label: "Llama", query: "llama" },
  { label: "Qwen", query: "qwen" },
  { label: "DeepSeek", query: "deepseek" },
  { label: "Gemma", query: "gemma" },
  { label: "Mistral", query: "mistral" },
  { label: "Phi", query: "phi" },
  { label: "SmolLM", query: "smollm" },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes < 1024 * 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  return `${(bytes / (1024 * 1024 * 1024 * 1024)).toFixed(2)} TB`;
}

function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

function parseModelSizeBytes(model: GlobalOfflineModel): number {
  if (typeof model.sizeBytesApprox === "number" && model.sizeBytesApprox > 0) {
    return model.sizeBytesApprox;
  }
  const match = model.sizeDisplay.match(/([\d.]+)\s*(TB|GB|MB|KB)/i);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const val = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  const mult =
    unit === "TB"
      ? 1024 ** 4
      : unit === "GB"
      ? 1024 ** 3
      : unit === "MB"
      ? 1024 ** 2
      : 1024;
  return val * mult;
}

const SERIALLY_ORDERED_MODELS: GlobalOfflineModel[] = [
  ...GLOBAL_OFFLINE_MODELS,
].sort((a, b) => parseModelSizeBytes(a) - parseModelSizeBytes(b));

export function OfflineModelsHub({
  t,
  cachedModels,
  localVaultModels,
  activeEngine,
  forceDesktopLayout = false,
  onRefreshCache,
  onRefreshVault,
  onSelectEngine,
  onOpenChat,
}: OfflineModelsHubProps) {
  const [section, setSection] = useState<HubSection>("catalog");
  const [tierFilter, setTierFilter] = useState<"all" | DeviceTier>("all");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedDetailModel, setSelectedDetailModel] =
    useState<GlobalOfflineModel | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<
    Record<string, { progress: number; text: string }>
  >({});
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const [hubQuery, setHubQuery] = useState("");
  const [hubModels, setHubModels] = useState<HubModelResult[]>([]);
  const [hubLoading, setHubLoading] = useState(false);
  const [hubError, setHubError] = useState<string | null>(null);

  const vaultFileInputRef = useRef<HTMLInputElement | null>(null);
  const [webgpuSupported, setWebgpuSupported] = useState<boolean>(false);
  const [checkingEngine, setCheckingEngine] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    void detectWebGPUSupport().then((supported) => {
      if (!active) return;
      setWebgpuSupported(supported);
      setCheckingEngine(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const downloadedCount = useMemo(() => {
    const catalogCount = Object.values(cachedModels).filter(
      (c) => c.webgpu || c.wasm
    ).length;
    return catalogCount + localVaultModels.length;
  }, [cachedModels, localVaultModels]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return SERIALLY_ORDERED_MODELS.filter((m) => {
      if (tierFilter !== "all" && m.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.family.toLowerCase().includes(q) ||
        m.sizeDisplay.toLowerCase().includes(q) ||
        m.deviceCompatibility.toLowerCase().includes(q)
      );
    });
  }, [tierFilter, catalogSearch]);

  const fetchHubModels = async (queryText: string) => {
    setHubLoading(true);
    setHubError(null);
    try {
      const params = new URLSearchParams();
      if (queryText.trim()) {
        params.set("q", queryText.trim());
      } else {
        params.set("filter", "gguf");
      }
      params.set("limit", "30");

      try {
        const res = await fetch(`/api/models/hub?${params.toString()}`);
        const contentType = res.headers.get("content-type") || "";
        if (res.ok && contentType.includes("application/json")) {
          const data = await res.json();
          if (Array.isArray(data.models)) {
            setHubModels(data.models);
            return;
          }
        }
      } catch {
        // Fall through to direct Hugging Face API fetch (e.g., Capacitor Android APK)
      }

      const hfUrl = new URL("https://huggingface.co/api/models");
      if (queryText.trim()) {
        hfUrl.searchParams.set("search", queryText.trim());
      } else {
        hfUrl.searchParams.set("filter", "gguf");
      }
      hfUrl.searchParams.set("sort", "downloads");
      hfUrl.searchParams.set("direction", "-1");
      hfUrl.searchParams.set("limit", "30");

      const directRes = await fetch(hfUrl.toString(), {
        headers: { Accept: "application/json" },
      });
      if (!directRes.ok) {
        throw new Error("Unable to fetch open-source models from Hugging Face.");
      }
      const rawModels = (await directRes.json()) as Array<{
        id: string;
        author?: string;
        downloads?: number;
        likes?: number;
        pipeline_tag?: string;
        tags?: string[];
        lastModified?: string;
        private?: boolean;
      }>;
      const mapped: HubModelResult[] = rawModels
        .filter((m) => !m.private)
        .map((m) => ({
          id: m.id,
          author: m.author || m.id.split("/")[0] || "open-source",
          downloads: m.downloads ?? 0,
          likes: m.likes ?? 0,
          pipelineTag: m.pipeline_tag || "text-generation",
          tags: Array.isArray(m.tags) ? m.tags.slice(0, 8) : [],
          lastModified: m.lastModified || "",
          hubUrl: `https://huggingface.co/${m.id}`,
        }));
      setHubModels(mapped);
    } catch (err) {
      setHubError(
        err instanceof Error ? err.message : "Failed to load Hugging Face Hub."
      );
    } finally {
      setHubLoading(false);
    }
  };

  useEffect(() => {
    if (section === "huggingface" && hubModels.length === 0 && !hubLoading) {
      void fetchHubModels("");
    }
  }, [section]);

  const handleDownloadCatalogModel = async (model: GlobalOfflineModel) => {
    setDownloadError(null);
    setDownloadProgress((prev) => ({
      ...prev,
      [model.id]: { progress: 0.01, text: "Connecting to Hugging Face..." },
    }));

    try {
      const engine = await downloadOfflineModel(model, (progress, text) => {
        setDownloadProgress((prev) => ({
          ...prev,
          [model.id]: { progress, text },
        }));
      });
      await onRefreshCache();
      onSelectEngine(engine);
      setDownloadProgress((prev) => {
        const next = { ...prev };
        delete next[model.id];
        return next;
      });
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : "Failed to download offline model."
      );
      setDownloadProgress((prev) => {
        const next = { ...prev };
        delete next[model.id];
        return next;
      });
    }
  };

  const handleDeleteCatalogModel = async (model: GlobalOfflineModel) => {
    await removeCachedOfflineModel(model);
    if (activeEngine?.modelId === model.id && activeEngine?.backend !== "vault") {
      onSelectEngine(null);
    }
    await onRefreshCache();
  };

  const handleImportLocalFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    let firstRunnableGguf: LocalVaultModel | null = null;
    for (const file of Array.from(files)) {
      const imported = await addLocalVaultModel(file);
      if (!firstRunnableGguf && imported.fileName.toLowerCase().endsWith(".gguf")) {
        firstRunnableGguf = imported;
      }
    }
    e.target.value = "";
    await onRefreshVault();
    if (firstRunnableGguf) {
      onSelectEngine({
        modelId: firstRunnableGguf.id,
        label: firstRunnableGguf.name,
        backend: "vault",
      });
    }
  };

  const handleDeleteVaultModel = async (id: string) => {
    await removeLocalVaultModel(id);
    if (activeEngine?.modelId === id && activeEngine?.backend === "vault") {
      onSelectEngine(null);
    }
    await onRefreshVault();
  };

  const tierTabs: Array<{ id: "all" | DeviceTier; label: string }> = [
    { id: "all", label: t.tierAll },
    { id: "phone-small", label: t.tierPhoneSmall },
    { id: "phone-flagship", label: t.tierPhoneFlagship },
    { id: "laptop", label: t.tierLaptop },
    { id: "workstation", label: t.tierWorkstation },
    { id: "cluster-tb", label: t.tierClusterTB },
  ];

  return (
    <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 pb-8 sm:px-8 sm:py-6">
      <div className="mx-auto max-w-6xl space-y-4 sm:space-y-6">
        {/* Header & Device Summary */}
        <div
          className={`flex gap-3 border-b border-slate-200 pb-4 dark:border-slate-800 sm:gap-4 sm:pb-6 ${
            forceDesktopLayout
              ? "flex-row items-end justify-between"
              : "flex-col sm:flex-row sm:items-end sm:justify-between"
          }`}
        >
          <div className="min-w-0">
            <h1 className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl break-words">
              {t.hubTitle}
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-slate-600 dark:text-slate-400 sm:text-sm break-words">
              {t.hubSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs tabular-nums shrink-0">
            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50 px-2.5 py-1.5 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
              <span className="font-semibold">
                {downloadedCount} {t.downloadedOnDevice}
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Cpu className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>
                {checkingEngine
                  ? "Checking Engine..."
                  : webgpuSupported
                  ? "WebGPU + WASM Ready"
                  : "Universal CPU/WASM Ready"}
              </span>
            </div>
          </div>
        </div>

        {/* Section Tabs + Local Import */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Model hub sections"
            className="flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={section === "catalog"}
              onClick={() => setSection("catalog")}
              className={`rounded-md px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                section === "catalog"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {t.tabGlobalCatalog} ({GLOBAL_OFFLINE_MODELS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === "huggingface"}
              onClick={() => setSection("huggingface")}
              className={`rounded-md px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                section === "huggingface"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {t.tabHuggingFace}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === "vault"}
              onClick={() => setSection("vault")}
              className={`rounded-md px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                section === "vault"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {t.tabDeviceVault} ({downloadedCount})
            </button>
          </div>

          <input
            ref={vaultFileInputRef}
            type="file"
            multiple
            accept=".gguf,.onnx,.tflite,.bin,.safetensors,.mlc"
            onChange={handleImportLocalFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => vaultFileInputRef.current?.click()}
            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] sm:px-3.5 sm:py-2 sm:text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FolderPlus className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.importLocalModel}</span>
          </button>
        </div>

        {downloadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {downloadError}
          </div>
        )}

        {/* Section 1: Global Open-Source Catalog */}
        {section === "catalog" && (
          <div className="space-y-3 sm:space-y-4">
            <div
              className={`flex gap-2.5 ${
                forceDesktopLayout
                  ? "flex-row items-center justify-between"
                  : "flex-col lg:flex-row lg:items-center lg:justify-between"
              }`}
            >
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search Llama, Qwen, DeepSeek, Gemma, TB, GB, MB, Phone..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 sm:py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100"
                />
              </div>

              <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
                {tierTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTierFilter(tab.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      tierFilter === tab.id
                        ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`grid gap-2.5 sm:gap-4 ${
                forceDesktopLayout
                  ? "grid-cols-3"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {filteredCatalog.map((model, idx) => {
                const serialNum = idx + 1;
                const cacheStatus = cachedModels[model.id];
                const isDownloaded = Boolean(cacheStatus?.webgpu || cacheStatus?.wasm);
                const cachedBackend = cacheStatus?.webgpu ? "webgpu" : "wasm";
                const canRunWasm = isWasmRunnableModel(model);
                const canRunWebGpu = Boolean(model.webGpuModelId) && webgpuSupported;
                const runnableInApp = isInAppRunnableModel(model);
                const runnableOnCurrentDevice = canRunWasm || canRunWebGpu;
                const activeDownload = downloadProgress[model.id];
                const isSelected =
                  activeEngine?.modelId === model.id &&
                  activeEngine?.backend !== "vault";
                const imgBroken = failedImages[model.id];

                return (
                  <article
                    key={model.id}
                    className={`flex flex-col overflow-hidden rounded-xl border transition-colors min-w-0 ${
                      isDownloaded
                        ? "border-emerald-500/60 bg-emerald-50/40 dark:border-emerald-500/45 dark:bg-emerald-950/15"
                        : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
                    }`}
                  >
                    {/* Compact Mobile Header (shown on mobile unless forceDesktopLayout) */}
                    {!forceDesktopLayout && (
                      <button
                        type="button"
                        onClick={() => setSelectedDetailModel(model)}
                        className="flex sm:hidden w-full items-center gap-2.5 p-2.5 text-left hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                          {!imgBroken ? (
                            <img
                              src={model.imageUrl}
                              alt={model.name}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [model.id]: true }))
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-slate-900">
                              <Cpu className="h-5 w-5 text-blue-400" />
                            </div>
                          )}
                          <span className="absolute left-0.5 top-0.5 rounded bg-black/75 px-1 py-0.2 font-mono text-[9px] font-bold text-white tabular-nums">
                            #{serialNum}
                          </span>
                          {isDownloaded && (
                            <span
                              className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
                              aria-label={t.downloadedBadge}
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {model.name}
                            </h3>
                            <span className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400 tabular-nums shrink-0">
                              {model.sizeDisplay}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {model.family} · {model.params} · {model.ramRequired}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-600 dark:text-slate-300 truncate">
                            {model.deviceCompatibility}
                          </p>
                        </div>
                      </button>
                    )}

                    {/* Full Visual Banner Card Header (shown on sm:+ website or when forceDesktopLayout is active) */}
                    <button
                      type="button"
                      onClick={() => setSelectedDetailModel(model)}
                      className={`${
                        forceDesktopLayout ? "flex" : "hidden sm:flex"
                      } group relative aspect-[16/10] w-full overflow-hidden bg-slate-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600`}
                    >
                      {!imgBroken ? (
                        <img
                          src={model.imageUrl}
                          alt={`${model.name} architecture visual`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [model.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950">
                          <Cpu className="h-10 w-10 text-blue-400/70" />
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                      <span className="absolute left-3 top-3 rounded-md bg-black/65 px-2 py-0.5 font-mono text-[11px] font-bold text-white backdrop-blur-xs tabular-nums">
                        #{serialNum}
                      </span>

                      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-200 truncate">
                            {model.family} · {model.params}
                          </p>
                          <h3 className="font-display text-base font-semibold leading-tight truncate">
                            {model.name}
                          </h3>
                        </div>
                        <span className="font-mono text-xs font-semibold text-white bg-black/55 px-2 py-1 rounded-md backdrop-blur-xs tabular-nums shrink-0">
                          {model.sizeDisplay}
                        </span>
                      </div>

                      {isDownloaded && (
                        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.downloadedBadge}</span>
                        </div>
                      )}
                    </button>

                    {/* Body & Actions */}
                    <div
                      className={`flex flex-1 flex-col justify-between ${
                        forceDesktopLayout ? "p-4" : "px-2.5 pb-2.5 pt-0 sm:p-4"
                      }`}
                    >
                      <div className={forceDesktopLayout ? "block" : "hidden sm:block"}>
                        <div className="mb-2 flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                          <span className="break-words min-w-0">
                            <strong className="font-semibold">{t.suitableFor}:</strong>{" "}
                            {model.deviceCompatibility} ({model.ramRequired})
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                          {model.description}
                        </p>

                        <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                          {model.format} · {model.license}
                        </p>
                      </div>

                      <div
                        className={`space-y-1.5 sm:space-y-2 border-t border-slate-200/70 pt-2 sm:mt-3.5 sm:pt-3 dark:border-slate-800/70`}
                      >
                        {activeDownload ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                              <span className="min-w-0 flex-1 truncate">
                                {activeDownload.text}
                              </span>
                              <span className="shrink-0">
                                {Math.round(activeDownload.progress * 100)}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div
                                className="h-full bg-blue-600 transition-all"
                                style={{
                                  width: `${Math.max(
                                    4,
                                    Math.round(activeDownload.progress * 100)
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        ) : isDownloaded ? (
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectEngine({
                                  modelId: model.id,
                                  label: model.name,
                                  backend: cachedBackend,
                                });
                                onOpenChat();
                              }}
                              className={`min-w-0 flex-1 truncate rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-medium text-white transition-colors ${
                                isSelected
                                  ? "bg-emerald-700 dark:bg-emerald-600"
                                  : "bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500"
                              }`}
                            >
                              {isSelected ? t.activeInChat : t.useOfflineInChat}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCatalogModel(model)}
                              aria-label={`Remove ${model.name}`}
                              className="rounded-lg border border-slate-200 p-1.5 sm:p-2 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : runnableInApp ? (
                          <button
                            type="button"
                            onClick={() => handleDownloadCatalogModel(model)}
                            disabled={!runnableOnCurrentDevice}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-blue-600 dark:hover:bg-blue-500"
                          >
                            <Download className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              {runnableOnCurrentDevice
                                ? t.downloadForBrowser
                                : "WebGPU Required (4.1 GB)"}
                            </span>
                          </button>
                        ) : null}

                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedDetailModel(model)}
                            className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Info className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{t.viewDetails}</span>
                          </button>
                          <a
                            href={model.directDownloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            title={t.directDownload}
                            aria-label={`${t.directDownload}: ${model.name}`}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 sm:p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white shrink-0"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 2: Live Hugging Face Open-Source Hub */}
        {section === "huggingface" && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void fetchHubModels(hubQuery);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={hubQuery}
                  onChange={(e) => setHubQuery(e.target.value)}
                  placeholder="Search all global open-source models on Hugging Face (Llama, Qwen, DeepSeek, GGUF, Gemma)..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                Search Hub
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_FAMILIES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setHubQuery(item.query);
                    void fetchHubModels(item.query);
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600/50 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-blue-400 whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {hubError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                {hubError}
              </div>
            )}

            {hubLoading ? (
              <div
                className={`grid gap-3 ${
                  forceDesktopLayout ? "grid-cols-2" : "grid-cols-1 md:grid-cols-2"
                }`}
              >
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
                  />
                ))}
              </div>
            ) : (
              <div
                className={`grid gap-3 ${
                  forceDesktopLayout ? "grid-cols-2" : "grid-cols-1 md:grid-cols-2"
                }`}
              >
                {hubModels.map((m) => (
                  <div
                    key={m.id}
                    className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 dark:border-slate-800 dark:bg-[#111827]"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        {m.id}
                      </h3>
                      <p className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums break-words">
                        {m.author} · {m.pipelineTag} · {formatCompactNumber(m.downloads)} downloads · {formatCompactNumber(m.likes)} likes
                      </p>
                      {m.tags.length > 0 && (
                        <p className="mt-1.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {m.tags.slice(0, 5).join(" · ")}
                        </p>
                      )}
                    </div>

                    <a
                      href={`${m.hubUrl}/tree/main`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section 3: On This Device (Green-Marked Models) */}
        {section === "vault" && (
          <div className="space-y-4">
            {downloadedCount === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
                <HardDrive className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  No offline models downloaded on this device yet
                </h3>
                <p className="mt-1.5 mx-auto max-w-md text-xs text-slate-600 dark:text-slate-400">
                  Download any WebGPU model in the Global Catalog or import a local `.gguf` / `.onnx` / `.tflite` model file from your phone storage. Every downloaded model shows a green indicator here.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSection("catalog")}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600"
                  >
                    {t.tabGlobalCatalog}
                  </button>
                  <button
                    type="button"
                    onClick={() => vaultFileInputRef.current?.click()}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {t.importLocalModel}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {GLOBAL_OFFLINE_MODELS.filter(
                  (m) => cachedModels[m.id]?.webgpu || cachedModels[m.id]?.wasm
                ).map((m) => {
                  const cacheEntry = cachedModels[m.id];
                  const backend = cacheEntry?.webgpu ? "webgpu" : "wasm";
                  return (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/50 bg-emerald-50/40 px-4 py-3.5 dark:border-emerald-500/40 dark:bg-emerald-950/15"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={m.imageUrl}
                          alt={m.name}
                          referrerPolicy="no-referrer"
                          className="h-11 w-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                              {m.name}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t.downloadedBadge} ({backend === "webgpu" ? "WebGPU" : "WASM"})
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {m.sizeDisplay} · {m.deviceCompatibility}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectEngine({
                              modelId: m.id,
                              label: m.name,
                              backend,
                            });
                            onOpenChat();
                          }}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap"
                        >
                          {t.useOfflineInChat}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCatalogModel(m)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}

                {localVaultModels.map((v) => {
                  const canRunVault =
                    Boolean(v.hasBlob) && v.fileName.toLowerCase().endsWith(".gguf");
                  return (
                    <div
                      key={v.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/50 bg-emerald-50/40 px-4 py-3.5 dark:border-emerald-500/40 dark:bg-emerald-950/15"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="h-3 w-3 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                              {v.name}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              On Phone Storage
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {v.fileName} · {v.format} · {formatBytes(v.sizeBytes)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {canRunVault && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectEngine({
                                modelId: v.id,
                                label: v.name,
                                backend: "vault",
                              });
                              onOpenChat();
                            }}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap"
                          >
                            {t.useOfflineInChat}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteVaultModel(v.id)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detailed Model View Modal */}
      {selectedDetailModel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          onClick={() => setSelectedDetailModel(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-model-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
              <img
                src={selectedDetailModel.imageUrl}
                alt={selectedDetailModel.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedDetailModel(null)}
                aria-label="Close model details"
                className="absolute right-3 top-3 rounded-lg bg-black/50 p-2 text-white backdrop-blur-xs hover:bg-black/75"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute inset-x-5 bottom-4 flex flex-wrap items-end justify-between gap-3 text-white">
                <div>
                  <p className="text-xs font-medium text-slate-200">
                    {selectedDetailModel.family}
                  </p>
                  <h2
                    id="detail-model-title"
                    className="font-display text-2xl font-bold"
                  >
                    {selectedDetailModel.name}
                  </h2>
                </div>
                {(cachedModels[selectedDetailModel.id]?.webgpu ||
                  cachedModels[selectedDetailModel.id]?.wasm) && (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                    <CheckCircle2 className="h-4 w-4" />
                    {t.downloadedBadge}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-5 p-6">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedDetailModel.description}
              </p>

              {/* Spec Matrix */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>{t.hardwareRequirements}</span>
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.parameterCount}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                      {selectedDetailModel.params}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.fileSizeLabel}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                      {selectedDetailModel.sizeDisplay}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      RAM / VRAM
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                      {selectedDetailModel.ramRequired}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70 col-span-2 sm:col-span-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.suitableFor}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                      {selectedDetailModel.deviceCompatibility}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.licenseLabel}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                      {selectedDetailModel.license}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                <strong>{t.modelFormatLabel}:</strong> {selectedDetailModel.format}
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                {isInAppRunnableModel(selectedDetailModel) && (
                  cachedModels[selectedDetailModel.id]?.webgpu ||
                  cachedModels[selectedDetailModel.id]?.wasm ? (
                    <button
                      type="button"
                      onClick={() => {
                        const c = cachedModels[selectedDetailModel.id];
                        onSelectEngine({
                          modelId: selectedDetailModel.id,
                          label: selectedDetailModel.name,
                          backend: c?.webgpu ? "webgpu" : "wasm",
                        });
                        setSelectedDetailModel(null);
                        onOpenChat();
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{t.useOfflineInChat}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        !isWasmRunnableModel(selectedDetailModel) && !webgpuSupported
                      }
                      onClick={() => {
                        void handleDownloadCatalogModel(selectedDetailModel);
                        setSelectedDetailModel(null);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-45 dark:bg-blue-600"
                    >
                      <Cpu className="h-4 w-4" />
                      <span>{t.downloadForBrowser}</span>
                    </button>
                  )
                )}

                <a
                  href={selectedDetailModel.directDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.directDownload}</span>
                </a>

                <a
                  href={selectedDetailModel.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Hugging Face</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
