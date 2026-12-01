import { useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import {
  Archive,
  Code2,
  FileCode2,
  FolderUp,
  GitBranch,
  Monitor,
  Play,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import type { TranslationStrings } from "../i18n/translations";
import { generateOfflineIdeCode } from "../services/offlineModels";
import type { ActiveOfflineEngine, IdeFile } from "../types/chat";

interface IdeWorkspaceProps {
  t: TranslationStrings;
  files: IdeFile[];
  activeEngine: ActiveOfflineEngine | null;
  forceDesktopLayout?: boolean;
  onChangeFiles: (files: IdeFile[]) => void;
  onOpenModelsHub: () => void;
}

type MobileIdeView = "split" | "files" | "code" | "preview";

const DEFAULT_GITHUB_WORKFLOW = `name: Build Android APK
on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "21"
      - uses: android-actions/setup-android@v3
        with:
          packages: "platforms;android-35 build-tools;35.0.0"
      - run: |
          npm install --no-save @capacitor/core@7.4.4 @capacitor/cli@7.4.4 @capacitor/android@7.4.4
          npx cap init "OMARVIO Offline Ai" "com.omarvio.generated" --web-dir . || true
          npx cap add android || true
          npx cap sync android
          cd android && chmod +x gradlew && ./gradlew assembleDebug --no-daemon
      - uses: actions/upload-artifact@v4
        with:
          name: app-debug-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
`;

const DEFAULT_CAPACITOR_CONFIG = `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.omarvio.generated',
  appName: 'OMARVIO Offline Ai',
  webDir: '.',
  android: {
    allowMixedContent: true
  }
};

export default config;
`;

export const WEB_STARTER_FILES: IdeFile[] = [
  {
    path: "index.html",
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OMARVIO App Preview</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <main class="shell">
    <header class="topbar">
      <span class="brand">OMARVIO Studio</span>
      <span class="meta">Web & Android Preview</span>
    </header>
    <section class="hero">
      <h1>Build for Web and Android in one workspace.</h1>
      <p>Edit HTML, CSS, JavaScript, or Android Studio Kotlin/XML files and see live changes immediately.</p>
      <div class="actions">
        <button id="counterBtn" class="primary">Tap Counter: 0</button>
        <button id="themeBtn" class="secondary">Toggle Contrast</button>
      </div>
    </section>
  </main>
  <script src="./app.js"></script>
</body>
</html>`,
  },
  {
    path: "styles.css",
    content: `:root {
  --bg: #faf9f6;
  --surface: #ffffff;
  --text: #0f172a;
  --muted: #475569;
  --border: #e2e8f0;
  --accent: #1d4ed8;
}

body.dark-preview {
  --bg: #0b0f17;
  --surface: #111827;
  --text: #f8fafc;
  --muted: #94a3b8;
  --border: #1e293b;
  --accent: #3b82f6;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: var(--bg);
  color: var(--text);
  padding: 20px;
}

.shell {
  max-width: 720px;
  margin: 0 auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 22px;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.brand { font-weight: 700; font-size: 15px; }
.meta { font-size: 12px; color: var(--muted); }
.hero h1 { font-size: 22px; margin: 18px 0 10px; line-height: 1.25; }
.hero p { color: var(--muted); line-height: 1.6; margin: 0 0 18px; }

.actions { display: flex; gap: 10px; flex-wrap: wrap; }
button {
  border: none;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
button.primary { background: var(--accent); color: #fff; }
button.secondary { background: transparent; color: var(--text); border: 1px solid var(--border); }`,
  },
  {
    path: "app.js",
    content: `let count = 0;
const counterBtn = document.getElementById("counterBtn");
const themeBtn = document.getElementById("themeBtn");

counterBtn?.addEventListener("click", () => {
  count += 1;
  counterBtn.textContent = "Tap Counter: " + count;
});

themeBtn?.addEventListener("click", () => {
  document.body.classList.toggle("dark-preview");
});`,
  },
  {
    path: "capacitor.config.ts",
    content: DEFAULT_CAPACITOR_CONFIG,
  },
  {
    path: ".github/workflows/android-apk.yml",
    content: DEFAULT_GITHUB_WORKFLOW,
  },
];

export const ANDROID_STARTER_FILES: IdeFile[] = [
  ...WEB_STARTER_FILES,
  {
    path: "app/src/main/java/com/omarvio/app/MainActivity.kt",
    content: `package com.omarvio.app

import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val webView = findViewById<WebView>(R.id.omarvioWebView)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.webViewClient = WebViewClient()
        webView.loadUrl("file:///android_asset/public/index.html")
    }
}`,
  },
  {
    path: "app/src/main/res/layout/activity_main.xml",
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:background="#0B0F17">

    <WebView
        android:id="@+id/omarvioWebView"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />
</LinearLayout>`,
  },
  {
    path: "app/src/main/AndroidManifest.xml",
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.omarvio.app">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:label="OMARVIO Offline Ai"
        android:theme="@style/Theme.AppCompat.DayNight.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`,
  },
  {
    path: "app/build.gradle.kts",
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.omarvio.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.omarvio.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.core:core-ktx:1.13.1")
}`,
  },
];

function buildLiveHtmlDocument(files: IdeFile[]): string {
  const htmlFile =
    files.find((f) => f.path === "index.html") ??
    files.find((f) => f.path.endsWith(".html"));

  if (!htmlFile) {
    return `<!doctype html><html><body style="font-family:sans-serif;padding:24px;color:#334155;"><h2>No index.html found</h2><p>Add an <code>index.html</code> file or select the Web template to see a live preview.</p></body></html>`;
  }

  let doc = htmlFile.content;
  const cssFile = files.find((f) => f.path.endsWith(".css"));
  const jsFile = files.find((f) => f.path === "app.js" || f.path.endsWith("/app.js"));

  if (cssFile) {
    doc = doc.replace(
      /<link[^>]*href=["'](?:\.\/)?styles\.css["'][^>]*>/i,
      `<style>\n${cssFile.content}\n</style>`
    );
    if (!doc.includes(cssFile.content) && doc.includes("</head>")) {
      doc = doc.replace("</head>", `<style>\n${cssFile.content}\n</style>\n</head>`);
    }
  }

  if (jsFile) {
    doc = doc.replace(
      /<script[^>]*src=["'](?:\.\/)?app\.js["'][^>]*><\/script>/i,
      `<script>\n${jsFile.content}\n</script>`
    );
    if (!doc.includes(jsFile.content) && doc.includes("</body>")) {
      doc = doc.replace("</body>", `<script>\n${jsFile.content}\n</script>\n</body>`);
    }
  }

  return doc;
}

export function IdeWorkspace({
  t,
  files,
  activeEngine,
  forceDesktopLayout = false,
  onChangeFiles,
  onOpenModelsHub,
}: IdeWorkspaceProps) {
  const initialPath = files[0]?.path ?? "index.html";
  const [selectedPath, setSelectedPath] = useState<string>(initialPath);
  const [openTabs, setOpenTabs] = useState<string[]>(() =>
    files.slice(0, 3).map((f) => f.path)
  );
  const [fileSearch, setFileSearch] = useState("");
  const [mobileView, setMobileView] = useState<MobileIdeView>("split");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "android">("desktop");
  const [previewNonce, setPreviewNonce] = useState(0);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiTarget, setAiTarget] = useState<"web" | "android">("web");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState("");
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [showGitGuide, setShowGitGuide] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const activeFile = useMemo(() => {
    return files.find((f) => f.path === selectedPath) ?? files[0];
  }, [files, selectedPath]);

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => f.path.toLowerCase().includes(q));
  }, [files, fileSearch]);

  const visibleTabs = useMemo(() => {
    const existingSet = new Set(files.map((f) => f.path));
    const kept = openTabs.filter((p) => existingSet.has(p));
    if (activeFile && !kept.includes(activeFile.path)) {
      return [...kept, activeFile.path];
    }
    return kept;
  }, [files, openTabs, activeFile]);

  const liveSrcDoc = useMemo(() => buildLiveHtmlDocument(files), [files]);

  const handleOpenFile = (path: string) => {
    setSelectedPath(path);
    setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]));
    if (mobileView === "files") {
      setMobileView("code");
    }
  };

  const handleCloseTab = (path: string) => {
    setOpenTabs((prev) => {
      const next = prev.filter((p) => p !== path);
      if (selectedPath === path && next.length > 0) {
        setSelectedPath(next[next.length - 1]);
      }
      return next;
    });
  };

  const handleUpdateFileContent = (content: string) => {
    if (!activeFile) return;
    onChangeFiles(
      files.map((f) => (f.path === activeFile.path ? { ...f, content } : f))
    );
  };

  const handleCreateFile = () => {
    const clean = newFileName.trim().replace(/^\/+/, "");
    if (!clean) return;
    if (files.some((f) => f.path === clean)) {
      handleOpenFile(clean);
      setShowNewFileInput(false);
      setNewFileName("");
      return;
    }
    onChangeFiles([...files, { path: clean, content: "" }]);
    handleOpenFile(clean);
    setShowNewFileInput(false);
    setNewFileName("");
  };

  const handleDeleteFile = (pathToDelete: string) => {
    if (files.length <= 1) return;
    const remaining = files.filter((f) => f.path !== pathToDelete);
    onChangeFiles(remaining);
    setOpenTabs((prev) => prev.filter((p) => p !== pathToDelete));
    if (selectedPath === pathToDelete) {
      setSelectedPath(remaining[0].path);
    }
  };

  const handleImportFilesOrZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files;
    if (!picked || picked.length === 0) return;

    const imported: IdeFile[] = [];
    for (const file of Array.from(picked)) {
      if (file.name.toLowerCase().endsWith(".zip")) {
        try {
          const zip = await JSZip.loadAsync(await file.arrayBuffer());
          const entries = Object.values(zip.files).filter((z) => !z.dir);
          for (const entry of entries.slice(0, 60)) {
            if (/\.(png|jpg|jpeg|gif|webp|ico|woff2?|ttf|jar|so|apk)$/i.test(entry.name)) {
              continue;
            }
            const text = await entry.async("string");
            imported.push({ path: entry.name.replace(/^\/+/, ""), content: text });
          }
          setAiStatus(`Extracted ${imported.length} files from ${file.name}`);
        } catch {
          setAiStatus(`Could not read archive ${file.name}`);
        }
      } else {
        const text = await file.text();
        imported.push({ path: file.name, content: text });
        setAiStatus(`Imported ${file.name}`);
      }
    }

    if (imported.length > 0) {
      const mergedMap = new Map<string, string>();
      for (const f of files) mergedMap.set(f.path, f.content);
      for (const f of imported) mergedMap.set(f.path, f.content);
      const nextFiles = Array.from(mergedMap.entries()).map(([path, content]) => ({
        path,
        content,
      }));
      onChangeFiles(nextFiles);
      handleOpenFile(imported[0].path);
    }
    e.target.value = "";
  };

  const handleExportProjectZip = async () => {
    const zip = new JSZip();
    for (const f of files) {
      zip.file(f.path, f.content);
    }
    if (!files.some((f) => f.path === ".github/workflows/android-apk.yml")) {
      zip.file(".github/workflows/android-apk.yml", DEFAULT_GITHUB_WORKFLOW);
    }
    if (!files.some((f) => f.path === "capacitor.config.ts")) {
      zip.file("capacitor.config.ts", DEFAULT_CAPACITOR_CONFIG);
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "omarvio-offline-ai-project.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = aiPrompt.trim();
    if (!prompt || aiLoading) return;

    if (!activeEngine) {
      setAiStatus("Please download an offline model in Global Offline Models first.");
      onOpenModelsHub();
      return;
    }

    setAiLoading(true);
    setAiStatus(null);
    try {
      const data = await generateOfflineIdeCode(
        activeEngine,
        prompt,
        aiTarget,
        files
      );

      const updatedFiles = Array.isArray(data.files) ? (data.files as IdeFile[]) : [];
      if (updatedFiles.length > 0) {
        const merged = new Map<string, string>();
        for (const f of files) merged.set(f.path, f.content);
        for (const f of updatedFiles) merged.set(f.path, f.content);
        const nextList = Array.from(merged.entries()).map(([path, content]) => ({
          path,
          content,
        }));
        onChangeFiles(nextList);
        handleOpenFile(updatedFiles[0].path);
        setPreviewNonce((n) => n + 1);
      }
      setAiStatus(data.summary || "Updated project files offline.");
      setAiPrompt("");
    } catch (err) {
      setAiStatus(err instanceof Error ? err.message : "Failed to generate code offline.");
    } finally {
      setAiLoading(false);
    }
  };

  const lineCount = activeFile ? activeFile.content.split("\n").length : 1;

  const showFilesPane = mobileView === "files";
  const showCodePane = mobileView === "code" || mobileView === "split";
  const showPreviewPane = mobileView === "preview" || mobileView === "split";

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
      {/* Studio Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#101622] sm:px-4">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => {
                onChangeFiles(WEB_STARTER_FILES);
                setOpenTabs(["index.html", "styles.css", "app.js"]);
                setSelectedPath("index.html");
                setAiTarget("web");
              }}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {t.ideWebStarter}
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeFiles(ANDROID_STARTER_FILES);
                setOpenTabs([
                  "app/src/main/java/com/omarvio/app/MainActivity.kt",
                  "app/src/main/res/layout/activity_main.xml",
                  "index.html",
                ]);
                setSelectedPath("app/src/main/java/com/omarvio/app/MainActivity.kt");
                setAiTarget("android");
              }}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {t.ideAndroidStarter}
            </button>
          </div>

          <input
            ref={importInputRef}
            type="file"
            multiple
            accept="*/*"
            onChange={handleImportFilesOrZip}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <FolderUp className="h-3.5 w-3.5" />
            <span>{t.ideImportZip}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGitGuide((g) => !g)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>{t.ideGitHubApk}</span>
          </button>
          <button
            type="button"
            onClick={handleExportProjectZip}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Archive className="h-3.5 w-3.5" />
            <span>{t.ideExportZip}</span>
          </button>
        </div>
      </div>

      {/* Mobile View Mode Switcher (Hidden when Desktop Mode is active or on large screens) */}
      {!forceDesktopLayout && (
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-800 dark:bg-[#0E1420] lg:hidden">
          {(
            [
              { id: "split", label: t.ideTabSplit },
              { id: "files", label: t.ideTabFiles },
              { id: "code", label: t.ideTabCode },
              { id: "preview", label: t.ideTabPreview },
            ] as Array<{ id: MobileIdeView; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileView(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mobileView === tab.id
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* GitHub Auto-Save & APK CI Drawer */}
      {showGitGuide && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900/80">
          <div className="mx-auto flex max-w-5xl items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="font-semibold text-slate-900 dark:text-white">
                Auto-Save & Build Android APK on GitHub Push
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Your project includes <code className="font-mono">.github/workflows/android-apk.yml</code> and <code className="font-mono">capacitor.config.ts</code>. Click <strong>Export .ZIP</strong>, push to GitHub (<code className="font-mono">git push origin main</code>), and GitHub Actions automatically builds and attaches <code className="font-mono">app-debug.apk</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGitGuide(false)}
              className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              aria-label="Dismiss GitHub guide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Replit & Android Studio 3-Pane Split */}
      <div
        className={`min-w-0 flex-1 overflow-hidden ${
          forceDesktopLayout
            ? "grid grid-cols-12"
            : "flex flex-col lg:grid lg:grid-cols-12"
        }`}
      >
        {/* Pane 1: File Explorer */}
        <div
          className={`${
            forceDesktopLayout
              ? "col-span-2 flex border-r"
              : `${showFilesPane ? "flex flex-1" : "hidden"} border-b lg:col-span-2 lg:flex lg:border-b-0 lg:border-r`
          } min-w-0 flex-col overflow-hidden border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0E1420]`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
              {t.ideProjectFiles}
            </span>
            <button
              type="button"
              onClick={() => setShowNewFileInput((v) => !v)}
              aria-label="New file"
              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="border-b border-slate-200 px-2.5 py-1.5 dark:border-slate-800">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
                placeholder="Search in files..."
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-1 pl-6 pr-2 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>
          </div>

          {showNewFileInput && (
            <div className="flex items-center gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateFile();
                }}
                placeholder="src/App.kt"
                className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleCreateFile}
                className="rounded bg-blue-700 px-2 py-1 text-xs font-medium text-white shrink-0"
              >
                Add
              </button>
            </div>
          )}

          <ul className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
            {filteredFiles.map((file) => {
              const active = file.path === activeFile?.path;
              const shortName = file.path.split("/").pop() || file.path;
              const folderHint = file.path.includes("/")
                ? file.path.slice(0, file.path.lastIndexOf("/"))
                : "";
              return (
                <li key={file.path} className="group flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenFile(file.path)}
                    title={file.path}
                    className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-mono transition-colors ${
                      active
                        ? "bg-blue-50 text-blue-700 font-medium dark:bg-blue-950/50 dark:text-blue-300"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{shortName}</div>
                      {folderHint && (
                        <div className="truncate text-[10px] opacity-60">{folderHint}</div>
                      )}
                    </div>
                  </button>
                  {files.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(file.path)}
                      aria-label={`Delete ${file.path}`}
                      className="rounded p-1 text-slate-400 opacity-70 hover:text-red-600 lg:opacity-0 lg:group-hover:opacity-100 shrink-0"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Pane 2: Code Editor + Open Tabs + Offline AI Coding Bar */}
        <div
          className={`${
            forceDesktopLayout
              ? "col-span-5 flex border-r"
              : `${
                  showCodePane
                    ? mobileView === "split"
                      ? "flex h-1/2 lg:h-auto"
                      : "flex flex-1"
                    : "hidden"
                } border-b lg:col-span-5 lg:flex lg:border-b-0 lg:border-r`
          } min-w-0 flex-col overflow-hidden border-slate-200 bg-[#FAF9F6] dark:border-slate-800 dark:bg-[#0B0F17]`}
        >
          {/* Open Tabs Bar */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101622]">
            <div className="flex min-w-0 flex-1 items-center overflow-x-auto">
              {visibleTabs.map((tabPath) => {
                const isSelected = tabPath === activeFile?.path;
                const tabName = tabPath.split("/").pop() || tabPath;
                return (
                  <div
                    key={tabPath}
                    className={`group flex items-center gap-1.5 border-r border-slate-200 px-3 py-2 text-xs font-mono dark:border-slate-800 shrink-0 ${
                      isSelected
                        ? "bg-[#FAF9F6] font-semibold text-slate-900 dark:bg-[#0B0F17] dark:text-white"
                        : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedPath(tabPath)}
                      className="truncate max-w-[140px]"
                      title={tabPath}
                    >
                      {tabName}
                    </button>
                    {visibleTabs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleCloseTab(tabPath)}
                        aria-label={`Close ${tabName}`}
                        className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <span className="px-3 text-[11px] text-slate-400 tabular-nums shrink-0">
              {lineCount}L
            </span>
          </div>

          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            <div
              aria-hidden="true"
              className="hidden sm:block select-none border-r border-slate-200 bg-slate-50 px-2.5 py-3 text-right font-mono text-[12px] leading-[1.6] text-slate-400 tabular-nums dark:border-slate-800 dark:bg-[#0E1420] dark:text-slate-600 overflow-hidden"
            >
              {Array.from({ length: Math.min(lineCount, 400) }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={activeFile?.content ?? ""}
              onChange={(e) => handleUpdateFileContent(e.target.value)}
              spellCheck={false}
              aria-label={`Code editor for ${activeFile?.path}`}
              className="min-w-0 flex-1 resize-none bg-transparent p-3 font-mono text-[13px] leading-[1.6] text-slate-900 focus:outline-none dark:text-slate-100"
            />
          </div>

          {/* Inline Offline AI Code Generator */}
          <div className="border-t border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#101622] sm:p-3">
            {aiStatus && (
              <p className="mb-2 text-xs text-slate-600 dark:text-slate-300 truncate">
                {aiStatus}
              </p>
            )}
            <form onSubmit={handleAiGenerate} className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-900 shrink-0">
                <button
                  type="button"
                  onClick={() => setAiTarget("web")}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                    aiTarget === "web"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                      : "text-slate-500"
                  }`}
                >
                  Web UI
                </button>
                <button
                  type="button"
                  onClick={() => setAiTarget("android")}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                    aiTarget === "android"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                      : "text-slate-500"
                  }`}
                >
                  Android
                </button>
              </div>
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={t.idePromptPlaceholder}
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiPrompt.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-45 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>{aiLoading ? "..." : t.ideGenerateCode}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Pane 3: Live Side Preview */}
        <div
          className={`${
            forceDesktopLayout
              ? "col-span-5 flex"
              : `${
                  showPreviewPane
                    ? mobileView === "split"
                      ? "flex h-1/2 lg:h-auto"
                      : "flex flex-1"
                    : "hidden"
                } lg:col-span-5 lg:flex`
          } min-w-0 flex-col overflow-hidden bg-slate-100 dark:bg-[#070A10]`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#101622] sm:px-4">
            <div className="flex items-center gap-2 min-w-0">
              <Play className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                {t.ideLivePreview}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                    previewDevice === "desktop"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                      : "text-slate-500"
                  }`}
                >
                  <Monitor className="h-3 w-3" />
                  <span>Web</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("android")}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                    previewDevice === "android"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                      : "text-slate-500"
                  }`}
                >
                  <Smartphone className="h-3 w-3" />
                  <span>Android</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPreviewNonce((n) => n + 1)}
                aria-label="Refresh preview"
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-2.5 sm:p-3">
            {previewDevice === "android" ? (
              <div className="flex h-full max-h-[660px] w-full max-w-[360px] flex-col overflow-hidden rounded-[24px] border-[5px] border-slate-800 bg-white shadow-xl dark:border-slate-700">
                <div className="flex items-center justify-between bg-slate-900 px-4 py-1.5 text-[10px] font-mono text-slate-300">
                  <span>OMARVIO Android</span>
                  <span>APK Preview</span>
                </div>
                <iframe
                  key={previewNonce}
                  title="OMARVIO Android Live Preview"
                  srcDoc={liveSrcDoc}
                  sandbox="allow-scripts allow-modals"
                  className="w-full flex-1 bg-white"
                />
              </div>
            ) : (
              <iframe
                key={previewNonce}
                title="OMARVIO Web Live Preview"
                srcDoc={liveSrcDoc}
                sandbox="allow-scripts allow-modals"
                className="h-full w-full rounded-xl border border-slate-200 bg-white dark:border-slate-800"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
