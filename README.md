# OMARVIO Offline Ai

**OMARVIO Offline Ai** is an open-source, offline-first AI workspace, live Web & Android Studio IDE, media/archive analyzer, bilingual phone dictionary, and installable PWA / Android APK application.

- **Repository**: `omarvio-admin/app.omarvio-offline-Ai`
- **Web Runtime**: React 19 + TypeScript + Vite + Tailwind CSS + Workbox PWA
- **On-Device AI Engine**: WebGPU (`@mlc-ai/web-llm`) + Local GGUF/ONNX IndexedDB Vault
- **Edge Deployment**: Cloudflare Pages + Pages Functions (zero external DB or KV bindings required)
- **Mobile Build**: Capacitor Android Wrapper + GitHub Actions CI/CD (Debug & Secret-Signed Release APK)

---

## System Architecture Diagram

```mermaid
flowchart TB
  subgraph Client["User Device (Browser PWA / Android APK WebView)"]
    UI["React UI Shell (src/App.tsx)\nTop Model Pill · Splash · Responsive Desktop/Mobile Zoom"]
    Sidebar["Sidebar Drawer (Sidebar.tsx)\nPinned/Locked/Renamed Threads · Navigation"]
    Composer["Composer (Composer.tsx)\nVoice Input · [+] Action Sheet (Camera, Photos, Docs, Audio, .ZIP)"]
    Settings["Settings & Memory Modal (SettingsModal.tsx)\n10 Languages · Theme · View Mode · Persistent Context"]
    Directory["Phone Directory & Dictionary (PhoneDirectoryView.tsx)\nEN↔BN Offline Dictionary · Mobile Quick Tasks"]
    Hub["Global Offline Models Hub (OfflineModelsHub.tsx)\n220 MB to 1.37 TB Catalog · Hardware Specs · Direct Links"]
    IDE["IDE & Live Preview (IdeWorkspace.tsx)\nWeb & Android Kotlin/XML Starters · Sandboxed Preview · .ZIP Export"]
  end

  subgraph OnDeviceEngines["On-Device Processing Engines (Offline Capable)"]
    WebLLM["WebGPU Inference Engine (src/services/offlineModels.ts)\nMLC WebLLM Streaming + System Prompt + Memory Injection"]
    MediaAnalyzer["Client Media & Archive Parsers\nWeb AudioContext RMS/Peak · Video Metadata · JSZip Extractor"]
    PreviewFrame["Sandboxed Live Preview (iframe srcDoc)\nHTML / CSS / JS Instant Render"]
  end

  subgraph DeviceStorage["Persistent Local Storage (100% On-Device)"]
    CacheAPI["Browser CacheStorage\nWorkbox App Shell + WebLLM Weight Shards"]
    IndexedDB["IndexedDB (omarvio-offline-vault)\nImported .gguf / .onnx / .bin Model Files"]
    LocalStore["localStorage\nThreads · Memories · Custom Instructions · Dictionary · IDE Files"]
  end

  subgraph EdgeNetwork["Cloudflare Pages / Optional Node Server (Online Only)"]
    StaticCDN["Cloudflare Pages Static CDN (dist/)"]
    EdgeAPI["/api/health & /api/models/hub\n(functions/api/ or server.ts)"]
    HF["Hugging Face Hub API & Direct Model Mirrors"]
  end

  subgraph CICD["GitHub Actions Automation (.github/workflows/android-apk.yml)"]
    ViteBuild["npm run lint && npm run build"]
    CapSync["Capacitor Android Init + App Icon Sync + Gradle"]
    DebugAPK["app-debug.apk Artifact"]
    SignSecrets["GitHub Repository Secrets\nANDROID_KEYSTORE_BASE64\nANDROID_KEYSTORE_PASSWORD\nANDROID_KEY_ALIAS / PASSWORD"]
    ReleaseAPK["zipalign + apksigner -> app-release-signed.apk"]
  end

  UI --> Sidebar & Composer & Settings & Directory & Hub & IDE
  Composer --> MediaAnalyzer --> WebLLM
  Settings -->|Injects Language, Persona & Memory| WebLLM
  Hub -->|Download / Cache Weights| CacheAPI
  Hub -->|Import Local .gguf / .onnx| IndexedDB
  Hub -->|Live Search Fallback / Edge Proxy| EdgeAPI --> HF
  IDE --> PreviewFrame
  IDE -->|Generate Code Offline| WebLLM
  UI <--> LocalStore
  WebLLM <--> CacheAPI
  StaticCDN --> UI
  ViteBuild --> CapSync --> DebugAPK
  CapSync --> SignSecrets --> ReleaseAPK
```

---

## How the System Runs (End-to-End Flow)

1. **App Boot & Offline PWA Shell**:
   - `index.html` renders an instant splash shell using `/app-icon.png` while Vite's Workbox service worker caches the entire application (`dist/`) into `CacheStorage`. Once loaded once, the app launches and runs completely offline.
2. **Multilingual & Layout System (`src/i18n/translations.ts`, `src/App.tsx`)**:
   - Supports 10 languages (`en`, `bn`, `ar` RTL, `es`, `fr`, `de`, `hi`, `zh`, `ja`, `pt`). Changing language in **Settings** updates `document.documentElement.lang`, text direction (`ltr`/`rtl`), speech recognition locale, and all UI labels cleanly.
   - Includes **Auto / Desktop Mode / Mobile Mode** (`zoom` scaling for viewing full desktop layouts on mobile screens without clipping) and **Compact / Normal / Large** text scaling.
3. **Offline Model Download, Vault & Chat Inference (`src/services/offlineModels.ts`)**:
   - **Global Models Hub** (`OfflineModelsHub.tsx`) lists global open-source models sorted serially by size (from 220 MB phone models up to 1.37 TB cluster weights) with hardware RAM/VRAM specs, images, and direct Hugging Face download links.
   - **Browser WebGPU Execution**: Models with WebGPU support download directly into browser `CacheStorage` via `@mlc-ai/web-llm` and stream replies locally on the user's GPU/CPU.
   - **Local File Vault**: Users can import `.gguf`, `.onnx`, `.bin`, or `.safetensors` files from phone storage into IndexedDB.
   - **Persistent Context & Memory**: `SettingsModal.tsx` stores custom instructions, personality presets, and auto-remembered or manual memory entries in `localStorage` and injects them into every chat prompt so context stays intact across conversations and model switches.
4. **Media, Audio, Video, Code & `.ZIP` Analysis (`src/components/Composer.tsx`)**:
   - **Audio / Songs**: Decoded client-side using Web `AudioContext` to extract duration, sample rate, peak dBFS, and RMS loudness before passing metadata into the active offline model.
   - **Video**: Extracts resolution (`width × height`) and duration locally via HTML5 `<video>` metadata.
   - **Documents & `.ZIP` Archives**: `JSZip` unpacks `.zip` repositories in memory on-device, extracts source text files safely, and feeds context to the AI.
5. **Replit & Android Studio Live IDE (`src/components/IdeWorkspace.tsx`)**:
   - Provides **Web Starter** (`index.html`, `styles.css`, `app.js`) and **Android Studio Starter** (`MainActivity.kt`, `activity_main.xml`, `AndroidManifest.xml`, `build.gradle.kts`, `capacitor.config.json`).
   - Compiles HTML/CSS/JS live inside a sandboxed `iframe`, supports importing/exporting `.zip` projects, and generates code updates using the active offline AI model.
6. **Offline Phone Dictionary & Task Directory (`src/components/PhoneDirectoryView.tsx`)**:
   - Built-in searchable bilingual (`EN ↔ BN`) tech/coding dictionary plus user-added custom entries persisted locally, alongside one-tap workflow launchers.

---

## Complete Repository Roadmap (`কোন ফাইল কোথায় বসবে`)

| Path | Role & Purpose | কোথায় বসে / কাজের ভূমিকা |
| :--- | :--- | :--- |
| `package.json` | Project dependencies, scripts (`dev`, `build`, `start`, `lint`) | প্রজেক্টের মূল প্যাকেজ ও স্ক্রিপ্ট তালিকা |
| `package-lock.json` | Deterministic npm dependency lockfile for CI & Cloudflare | গিটহাব অ্যাকশন ও ক্লাউডফ্লেয়ারের জন্য npm লকফাইল |
| `tsconfig.json` | Strict TypeScript compiler configuration | টাইপস্ক্রিপ্ট কম্পাইলার কনফিগারেশন |
| `vite.config.ts` | Vite bundler, Tailwind v4 plugin, PWA Workbox manifest & asset copy | অ্যাপ বিল্ড, PWA ও অফলাইন ক্যাশ সেটআপ |
| `capacitor.config.json` | Android wrapper config (`appId: com.omarvio.ai`, `webDir: dist`) | অ্যান্ড্রয়েড APK তৈরির ক্যাপাসিটর কনফিগ |
| `index.html` | HTML root shell, SEO/OG metadata, app icons, inline splash UI | অ্যাপের মূল HTML ও শুরু করার স্প্ল্যাশ স্ক্রিন |
| `server.ts` | Optional Node/Express server for local dev (`tsx server.ts`) & HF proxy | লোকাল ডেভেলপমেন্ট সার্ভার ও মডেল সার্চ প্রক্সি |
| `.env.example` | Sample environment variables (`PORT`, `APP_URL`, `DISABLE_HMR`) | এনভায়রনমেন্ট ভ্যারিয়েবল টেমপ্লেট (কোনো সিক্রেট নেই) |
| `.gitignore` | Excludes `node_modules`, `dist`, `android/`, and `.jks`/`.keystore` files | গিটহাব রিপোতে অপ্রয়োজনীয়/সিক্রেট ফাইল আটকানো |
| `.github/workflows/android-apk.yml` | Automated CI/CD to build Debug APK & Secret-signed Release APK | গিটহাবে পুশ করলেই অটো অ্যান্ড্রয়েড APK বিল্ড |
| `functions/api/health.ts` | Cloudflare Pages Function health check (`/api/health`) | ক্লাউডফ্লেয়ার এজ হেলথ চেক এন্ডপয়েন্ট |
| `functions/api/models/hub.ts` | Cloudflare Pages Function proxy for Hugging Face Hub search (`/api/models/hub`) | ক্লাউডফ্লেয়ারে লাইভ মডেল সার্চ প্রক্সি |
| `public/app-icon.png` | Primary `1:1` crisp square app icon used across splash, headers & dialogs | মূল অ্যাপ আইকন (সকল UI ও স্প্ল্যাশে ব্যবহৃত) |
| `public/pwa-192x192.png` | Standard `192×192` PWA manifest icon | PWA ইনস্টল আইকন (১৯২×১৯২) |
| `public/pwa-512x512.png` | Standard `512×512` PWA & Android launcher icon | মূল PWA ও অ্যান্ড্রয়েড লঞ্চার আইকন |
| `public/pwa-maskable-512x512.png` | Maskable adaptive Android icon (`512×512`) | অ্যান্ড্রয়েড অ্যাডাপ্টিভ রাউন্ড/মাস্কেবল আইকন |
| `public/apple-touch-icon.png` | iOS home screen icon (`180×180`) | আইফোন/আইওএস হোম স্ক্রিন আইকন |
| `public/favicon.ico`, `favicon*.png` | Browser tab icons for search & bookmarks | ব্রাউজার ট্যাব ও বুকমার্ক ফ্যাভিকন |
| `public/_redirects` | Cloudflare Pages SPA fallback routing (`/* /index.html 200`) | ক্লাউডফ্লেয়ার সিঙ্গেল-পেজ রাউটিং রুল |
| `public/_headers` | Security headers & icon/SW cache rules for Cloudflare Pages | ক্লাউডফ্লেয়ার সিকিউরিটি ও ক্যাশ হেডার |
| `src/main.tsx` | React root mount & PWA service worker update registration | রিয়্যাক্ট অ্যাপ বুট ও PWA অটো-আপডেট |
| `src/index.css` | Tailwind CSS v4 entry, font bindings, dark mode & Markdown styling | মূল স্টাইলশিট ও থিম কনফিগ |
| `src/App.tsx` | Central state coordinator (threads, memory, model selector, zoom, views) | পুরো অ্যাপের মূল স্টেট, মডেল সুইচ ও লেআউট |
| `src/types/chat.ts` | Core TypeScript types (`Thread`, `ChatMessage`, `GlobalOfflineModel`, `IdeFile`, etc.) | সব ডেটা মডেল ও ইন্টারফেস টাইপস |
| `src/i18n/translations.ts` | Multi-language translation dictionaries (`en`, `bn`, `ar`, `es`, `fr`, `de`, `hi`, `zh`, `ja`, `pt`) | ১০টি ভাষার সম্পূর্ণ অনুবাদ সিস্টেম |
| `src/services/offlineModels.ts` | WebLLM WebGPU streaming, IndexedDB local vault & global model catalog data | অফলাইন মডেল স্ট্রিমিং, ক্যাশ ও গ্লোবাল ক্যাটালগ |
| `src/hooks/usePWAInstall.ts` | Browser install prompt & online/offline status hooks | অ্যাপ ইনস্টল প্রম্পট ও নেটওয়ার্ক স্ট্যাটাস |
| `src/components/Sidebar.tsx` | Navigation drawer, pinned/locked/renamed threads & Settings footer | সাইডবার মেনু, চ্যাট পিন/লক ও হিস্ট্রি |
| `src/components/Composer.tsx` | Chat input pill, voice input, `[+]` action sheet & audio/video/ZIP parsers | মেসেজ ইনপুট, ভয়েস ও মিডিয়া/.ZIP বিশ্লেষক |
| `src/components/OfflineModelsHub.tsx` | Serialized global model cards, spec modal, HF live search & GGUF/ONNX import | গ্লোবাল মডেল কার্ড, স্পেকস ও ডাউনলোড হাব |
| `src/components/IdeWorkspace.tsx` | Code editor, Web/Android starters, `.zip` import/export & live iframe preview | ওয়েব ও অ্যান্ড্রয়েড কোড IDE ও লাইভ প্রিভিউ |
| `src/components/PhoneDirectoryView.tsx` | Offline EN↔BN dictionary with custom entries & quick phone workflows | অফলাইন ডিকশনারি ও ফোনের কাজের ডিরেক্টরি |
| `src/components/SettingsModal.tsx` | Unified Settings (Language, Theme, Desktop/Mobile View, Scale, Memory & Personality) | সেটিংস, ভিউ মোড, কাস্টমাইজ ও মেমোরি |
| `src/components/MarkdownRenderer.tsx` | Safe GFM Markdown & syntax-highlighted code renderer with one-tap copy | মার্কডাউন ও কোড ব্লক প্রদর্শক |
| `src/components/PWAInstallButton.tsx` | Cross-platform PWA installation button inside Settings | অ্যাপ ইনস্টল করার বাটন |
| `src/assets/images/` | Local family artwork thumbnails (`Llama`, `Qwen`, `DeepSeek`, `Gemma`, `Mistral`, `Phi/Smol`) | প্রতিটি মডেল ফ্যামিলির অফলাইন থাম্বনেইল ছবি |

---

## Development & Build Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local full-stack dev server (port 3000)
npm run dev

# 3. Type-check
npm run lint

# 4. Production build (outputs dist/)
npm run build
```

---

## Deployment Roadmap

### 1. Cloudflare Pages (Zero DB / KV Required)
All AI models, chat history, persistent memories, and dictionary entries stay strictly on the user's device (`CacheStorage`, `IndexedDB`, `localStorage`). **No D1 database or KV namespace bindings are needed.**

- **Git Repository**: `omarvio-admin/app.omarvio-offline-Ai`
- **Build Command**: `npm run build`
- **Build Output Directory**: `dist`
- **Functions Directory**: `functions` (auto-detected by Cloudflare Pages for `/api/health` and `/api/models/hub`)

### 2. Android APK & Release Signing (GitHub Actions)
Every push to `main` automatically compiles the web app, wraps it with Capacitor Android, applies `public/pwa-512x512.png`, increments `versionCode` using `github.run_number`, and builds both Debug and Secret-Signed Release APKs in **Actions → Artifacts** and **GitHub Releases**.

For consistent in-place updates and Play Store / signed Release APKs without committing any keystore files to this open-source repository, add these **Repository Secrets** in **GitHub → Settings → Secrets and variables → Actions**:

1. `ANDROID_KEYSTORE_BASE64`: Base64-encoded contents of your `.jks` / `.keystore` file (`base64 -w 0 release.jks`)
2. `ANDROID_KEYSTORE_PASSWORD`: Your keystore password
3. `ANDROID_KEY_ALIAS`: Your signing key alias (optional in Secrets or Variables — auto-detected from the keystore if omitted)
4. `ANDROID_KEY_PASSWORD`: Your key password (defaults to `ANDROID_KEYSTORE_PASSWORD` if omitted)

Optional **Repository Variables** (`Settings → Secrets and variables → Actions → Variables`):
- `APP_URL`: Deployed public URL injected into the build
- `ANDROID_VERSION_NAME` / `ANDROID_VERSION_CODE`: Override default auto-incrementing version (`1.0.<run_number>`)
- `ANDROID_APP_ID` / `ANDROID_APP_NAME`: Override default package ID or app name

When the keystore secrets are configured, `.github/workflows/android-apk.yml` automatically signs every build with that exact same key and verifies the certificate fingerprint before publishing `omarvio-offline-ai-release-signed.apk`.
