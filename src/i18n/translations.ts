export type LanguageCode =
  | "en"
  | "bn"
  | "ar"
  | "es"
  | "fr"
  | "de"
  | "hi"
  | "zh"
  | "ja"
  | "pt";

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  speechLang: string;
  dir?: "ltr" | "rtl";
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", nativeName: "English", englishName: "English", speechLang: "en-US", dir: "ltr" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", speechLang: "bn-BD", dir: "ltr" },
  { code: "ar", nativeName: "العربية", englishName: "Arabic", speechLang: "ar-SA", dir: "rtl" },
  { code: "es", nativeName: "Español", englishName: "Spanish", speechLang: "es-ES", dir: "ltr" },
  { code: "fr", nativeName: "Français", englishName: "French", speechLang: "fr-FR", dir: "ltr" },
  { code: "de", nativeName: "Deutsch", englishName: "German", speechLang: "de-DE", dir: "ltr" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", speechLang: "hi-IN", dir: "ltr" },
  { code: "zh", nativeName: "中文", englishName: "Chinese", speechLang: "zh-CN", dir: "ltr" },
  { code: "ja", nativeName: "日本語", englishName: "Japanese", speechLang: "ja-JP", dir: "ltr" },
  { code: "pt", nativeName: "Português", englishName: "Portuguese", speechLang: "pt-BR", dir: "ltr" },
];

export interface TranslationStrings {
  brandName: string;
  navChat: string;
  navIde: string;
  navModels: string;
  newThread: string;
  filterThreads: string;
  conversations: string;
  lightTheme: string;
  darkTheme: string;
  clearHistory: string;
  installApp: string;
  exportMd: string;
  backToChat: string;
  offlineOnlyBadge: string;
  heroGreeting: string;
  heroTitle: string;
  heroSubtitle: string;
  composerPlaceholder: string;
  composerHint: string;
  attachFileZip: string;
  noModelDownloadedPrompt: string;
  openModelsHub: string;
  hubTitle: string;
  hubSubtitle: string;
  downloadedOnDevice: string;
  webgpuLabel: string;
  tabGlobalCatalog: string;
  tabHuggingFace: string;
  tabDeviceVault: string;
  importLocalModel: string;
  directDownload: string;
  downloadForBrowser: string;
  useOfflineInChat: string;
  activeInChat: string;
  downloadedBadge: string;
  suitableFor: string;
  viewDetails: string;
  hardwareRequirements: string;
  parameterCount: string;
  fileSizeLabel: string;
  modelFormatLabel: string;
  licenseLabel: string;
  tierAll: string;
  tierPhoneSmall: string;
  tierPhoneFlagship: string;
  tierLaptop: string;
  tierWorkstation: string;
  tierClusterTB: string;
  ideWebStarter: string;
  ideAndroidStarter: string;
  ideImportZip: string;
  ideExportZip: string;
  ideGitHubApk: string;
  ideProjectFiles: string;
  ideLivePreview: string;
  ideGenerateCode: string;
  idePromptPlaceholder: string;
  ideTabFiles: string;
  ideTabCode: string;
  ideTabPreview: string;
  ideTabSplit: string;
  languageLabel: string;
  downloadedModelsStrip: string;
  cardWebApp: string;
  cardAndroidApp: string;
  cardMediaAnalyze: string;
  cardOfflineModels: string;
  viewAuto: string;
  viewDesktop: string;
  viewMobile: string;
  scaleCompact: string;
  scaleNormal: string;
  scaleLarge: string;
  navDirectory: string;
  customizeLabel: string;
  memoryLabel: string;
  personalityLabel: string;
  pinnedChats: string;
  pinChat: string;
  unpinChat: string;
  renameChat: string;
  lockChat: string;
  unlockChat: string;
  dictionaryTitle: string;
  tasksTitle: string;
  selectModelPrompt: string;
  settingsTitle: string;
  generalDisplayTab: string;
  offlineEngineLabel: string;
  appearanceLabel: string;
  layoutModeLabel: string;
  uiSizeLabel: string;
  autoRememberTitle: string;
  autoRememberDesc: string;
  memoryPlaceholder: string;
  saveLabel: string;
  clearAllLabel: string;
  customInstructionsLabel: string;
  customInstructionsPlaceholder: string;
  clearConfirmPrompt: string;
  confirmLabel: string;
  cancelLabel: string;
  deleteLabel: string;
  offlineModeActive: string;
  noMatchingChats: string;
  plusCamera: string;
  plusPhotos: string;
  plusDocuments: string;
  plusAnalyzeAudio: string;
  plusAttachCodeZip: string;
  plusModeLabel: string;
  youLabel: string;
  runningOfflineDevice: string;
  offlineRequestError: string;
  settingsAndMemory: string;
  addWordLabel: string;
  askAiLabel: string;
  personaBalanced: string;
  personaBalancedDesc: string;
  personaConcise: string;
  personaConciseDesc: string;
  personaCoder: string;
  personaCoderDesc: string;
  personaTeacher: string;
  personaTeacherDesc: string;
  personaCreative: string;
  personaCreativeDesc: string;
  tabShortChat: string;
  tabShortModels: string;
  tabShortIde: string;
  tabShortTools: string;
}

const EN: TranslationStrings = {
  brandName: "OMARVIO Offline Ai",
  navChat: "Offline AI Chat",
  navIde: "IDE & Live Preview",
  navModels: "Global Offline Models",
  newThread: "New Thread",
  filterThreads: "Filter threads...",
  conversations: "Conversations",
  lightTheme: "Light Theme",
  darkTheme: "Dark Theme",
  clearHistory: "Clear History",
  installApp: "Install OMARVIO Offline Ai",
  exportMd: "Export",
  backToChat: "Back to Chat",
  offlineOnlyBadge: "100% Offline AI Engine",
  heroGreeting: "How can I help you today?",
  heroTitle: "Run open-source offline AI models and build Web & Android apps anywhere.",
  heroSubtitle:
    "Chat offline, analyze audio, songs, video, code or .ZIP files, and preview Web & Android Studio apps live on your phone.",
  composerPlaceholder: "Ask offline AI, or attach audio, song, video, code, or .ZIP...",
  composerHint: "to focus · Enter to send · Offline AI · Audio, Video, Code & .ZIP",
  attachFileZip: "Media / .ZIP",
  noModelDownloadedPrompt: "Download an offline model first to start chatting locally.",
  openModelsHub: "Open Model Hub",
  hubTitle: "Global Open-Source Offline AI Models",
  hubSubtitle:
    "Every major open-source offline AI model from compact 220 MB phone models up to 1.37 TB cluster weights—with images, hardware specs, and direct download links.",
  downloadedOnDevice: "Downloaded on Device",
  webgpuLabel: "WebGPU",
  tabGlobalCatalog: "All Global Models",
  tabHuggingFace: "Hugging Face Live Search",
  tabDeviceVault: "On This Device",
  importLocalModel: "Import Local Model (.gguf / .onnx)",
  directDownload: "Direct Download to Local Storage",
  downloadForBrowser: "Download & Run in App",
  useOfflineInChat: "Use Offline in Chat",
  activeInChat: "Active in Chat",
  downloadedBadge: "Downloaded",
  suitableFor: "Device Fit",
  viewDetails: "View Specs & Details",
  hardwareRequirements: "Hardware Requirements",
  parameterCount: "Parameter Count",
  fileSizeLabel: "File Size",
  modelFormatLabel: "Format",
  licenseLabel: "License",
  tierAll: "All Sizes",
  tierPhoneSmall: "3–4 GB Phone (MB)",
  tierPhoneFlagship: "6–8 GB Phone (1–2 GB)",
  tierLaptop: "12–16 GB Phone / PC",
  tierWorkstation: "32–64 GB Workstation",
  tierClusterTB: "100 GB – 1.4 TB Cluster",
  ideWebStarter: "Web Starter",
  ideAndroidStarter: "Android Studio + APK CI",
  ideImportZip: "Import File / .ZIP",
  ideExportZip: "Export .ZIP",
  ideGitHubApk: "GitHub APK Build",
  ideProjectFiles: "File Explorer",
  ideLivePreview: "Live Preview",
  ideGenerateCode: "Generate Offline",
  idePromptPlaceholder: "Describe what to build or edit using your offline AI model...",
  ideTabFiles: "Files",
  ideTabCode: "Code",
  ideTabPreview: "Preview",
  ideTabSplit: "Code + Preview",
  languageLabel: "Language",
  downloadedModelsStrip: "Your Downloaded Models",
  cardWebApp: "Build Web App",
  cardAndroidApp: "Android Studio App",
  cardMediaAnalyze: "Analyze Audio, Song & Video",
  cardOfflineModels: "Download Offline Models",
  viewAuto: "Auto",
  viewDesktop: "Desktop Mode",
  viewMobile: "Mobile Mode",
  scaleCompact: "Compact",
  scaleNormal: "Normal",
  scaleLarge: "Large",
  navDirectory: "Directory",
  customizeLabel: "Customize",
  memoryLabel: "Memory",
  personalityLabel: "Personality",
  pinnedChats: "Pinned",
  pinChat: "Pin",
  unpinChat: "Unpin",
  renameChat: "Rename",
  lockChat: "Lock",
  unlockChat: "Unlock",
  dictionaryTitle: "Offline Phone Dictionary",
  tasksTitle: "Phone Tasks & Workflows",
  selectModelPrompt: "Select Model",
  settingsTitle: "Settings",
  generalDisplayTab: "General & Display",
  offlineEngineLabel: "Offline AI Engine",
  appearanceLabel: "Appearance",
  layoutModeLabel: "Layout Mode (Desktop / Mobile)",
  uiSizeLabel: "Text & UI Size",
  autoRememberTitle: "Auto-Remember Context",
  autoRememberDesc:
    "Saves key project details locally so context stays intact across chats and models.",
  memoryPlaceholder: "Add persistent memory (e.g. Reply in Bengali)...",
  saveLabel: "Save",
  clearAllLabel: "Clear all",
  customInstructionsLabel: "Custom Instructions",
  customInstructionsPlaceholder: "How should OMARVIO respond?",
  clearConfirmPrompt: "Clear all unlocked conversations?",
  confirmLabel: "Confirm",
  cancelLabel: "Cancel",
  deleteLabel: "Delete",
  offlineModeActive: "Offline Mode Active",
  noMatchingChats: "No matching chats.",
  plusCamera: "Camera",
  plusPhotos: "Photos",
  plusDocuments: "Documents",
  plusAnalyzeAudio: "Analyze Audio / Song",
  plusAttachCodeZip: "Attach Code / .ZIP Archive",
  plusModeLabel: "Mode",
  youLabel: "You",
  runningOfflineDevice: "Running offline on device…",
  offlineRequestError: "Unable to complete offline request",
  settingsAndMemory: "Settings & Memory",
  addWordLabel: "Add Word",
  askAiLabel: "Ask AI",
  personaBalanced: "Balanced",
  personaBalancedDesc: "Natural, clear, and helpful in any language.",
  personaConcise: "Concise",
  personaConciseDesc: "Short, direct answers for fast mobile reading.",
  personaCoder: "Coder & Android Pro",
  personaCoderDesc: "Prioritizes clean code, Gradle/APK & web solutions.",
  personaTeacher: "Step-by-Step Teacher",
  personaTeacherDesc: "Explains concepts patiently with clear examples.",
  personaCreative: "Creative Partner",
  personaCreativeDesc: "Expressive writing and brainstorming.",
  tabShortChat: "Chat",
  tabShortModels: "Models",
  tabShortIde: "IDE",
  tabShortTools: "Tools",
};

const BN: TranslationStrings = {
  brandName: "OMARVIO Offline Ai",
  navChat: "অফলাইন এআই চ্যাট",
  navIde: "IDE ও লাইভ প্রিভিউ",
  navModels: "বিশ্বের সব অফলাইন মডেল",
  newThread: "নতুন চ্যাট",
  filterThreads: "চ্যাট খুঁজুন...",
  conversations: "কথোপকথন",
  lightTheme: "লাইট থিম",
  darkTheme: "ডার্ক থিম",
  clearHistory: "হিস্ট্রি মুছুন",
  installApp: "OMARVIO Offline Ai ইনস্টল",
  exportMd: "এক্সপোর্ট",
  backToChat: "চ্যাটে ফিরুন",
  offlineOnlyBadge: "১০০% অফলাইন এআই ইঞ্জিন",
  heroGreeting: "কীভাবে সাহায্য করতে পারি?",
  heroTitle: "যেকোনো জায়গায় অফলাইন এআই মডেল চালান এবং ওয়েব ও অ্যান্ড্রয়েড অ্যাপ তৈরি করুন।",
  heroSubtitle:
    "অফলাইনে চ্যাট করুন, অডিও, গান, ভিডিও, কোড বা .ZIP ফাইল এনালাইস করুন এবং মোবাইলেই ওয়েব ও অ্যান্ড্রয়েড স্টুডিও প্রিভিউ দেখুন।",
  composerPlaceholder: "লিখুন, মাইকে বলুন, অথবা অডিও, গান, ভিডিও, কোড বা .ZIP দিন...",
  composerHint: "ফোকাস · Enter পাঠাতে · সম্পূর্ণ অফলাইন এআই · অডিও, ভিডিও, কোড ও .ZIP",
  attachFileZip: "মিডিয়া / .ZIP",
  noModelDownloadedPrompt: "অফলাইনে চ্যাট শুরু করতে আগে একটি অফলাইন মডেল ডাউনলোড করুন।",
  openModelsHub: "মডেল হাব খুলুন",
  hubTitle: "বিশ্বের সব ওপেন-সোর্স অফলাইন এআই মডেল",
  hubSubtitle:
    "২২০ MB ফোন মডেল থেকে শুরু করে ১.৩৭ TB ক্লাস্টার মডেল—ছবি, হার্ডওয়্যার রিকোয়ারমেন্ট, প্যারামিটার, সাইজ (MB/GB/TB) এবং সরাসরি ডাউনলোড লিংক।",
  downloadedOnDevice: "ডিভাইসে ডাউনলোড করা",
  webgpuLabel: "WebGPU",
  tabGlobalCatalog: "সব গ্লোবাল মডেল",
  tabHuggingFace: "Hugging Face লাইভ সার্চ",
  tabDeviceVault: "আমার ফোনে আছে",
  importLocalModel: "ফোনের মডেল ইম্পোর্ট (.gguf / .onnx)",
  directDownload: "সরাসরি লোকাল স্টোরেজে ডাউনলোড",
  downloadForBrowser: "অ্যাপে ডাউনলোড করুন",
  useOfflineInChat: "চ্যাটে ব্যবহার করুন",
  activeInChat: "চ্যাটে সক্রিয়",
  downloadedBadge: "ডাউনলোড করা",
  suitableFor: "উপযুক্ত ডিভাইস",
  viewDetails: "বিস্তারিত দেখুন",
  hardwareRequirements: "হার্ডওয়্যার রিকোয়ারমেন্ট",
  parameterCount: "প্যারামিটার সংখ্যা",
  fileSizeLabel: "ফাইল সাইজ",
  modelFormatLabel: "ফরম্যাট",
  licenseLabel: "লাইসেন্স",
  tierAll: "সব সাইজ",
  tierPhoneSmall: "৩–৪ জিবি ফোন (MB)",
  tierPhoneFlagship: "৬–৮ জিবি ফোন (১–২ GB)",
  tierLaptop: "১২–১৬ জিবি ফোন / পিসি",
  tierWorkstation: "৩২–৬৪ জিবি ওয়ার্কস্টেশন",
  tierClusterTB: "১০০ GB – ১.৪ TB ক্লাস্টার",
  ideWebStarter: "ওয়েব অ্যাপ",
  ideAndroidStarter: "অ্যান্ড্রয়েড স্টুডিও + APK",
  ideImportZip: "ফাইল / .ZIP আনুন",
  ideExportZip: ".ZIP এক্সপোর্ট",
  ideGitHubApk: "GitHub APK বিল্ড",
  ideProjectFiles: "ফাইল এক্সপ্লোরার",
  ideLivePreview: "লাইভ প্রিভিউ",
  ideGenerateCode: "অফলাইনে কোড লিখুন",
  idePromptPlaceholder: "অফলাইন এআই দিয়ে কী অ্যাপ বা ওয়েবসাইট বানাবেন লিখুন...",
  ideTabFiles: "ফাইল",
  ideTabCode: "কোড",
  ideTabPreview: "প্রিভিউ",
  ideTabSplit: "কোড + প্রিভিউ",
  languageLabel: "ভাষা",
  downloadedModelsStrip: "আপনার ডাউনলোড করা মডেল",
  cardWebApp: "ওয়েব অ্যাপ তৈরি",
  cardAndroidApp: "অ্যান্ড্রয়েড স্টুডিও অ্যাপ",
  cardMediaAnalyze: "অডিও, গান ও ভিডিও এনালাইস",
  cardOfflineModels: "অফলাইন মডেল ডাউনলোড",
  viewAuto: "অটো",
  viewDesktop: "ডেস্কটপ মোড",
  viewMobile: "মোবাইল মোড",
  scaleCompact: "ছোট",
  scaleNormal: "মাঝারি",
  scaleLarge: "বড়",
  navDirectory: "ডিকশনারি",
  customizeLabel: "কাস্টমাইজ",
  memoryLabel: "স্মৃতি",
  personalityLabel: "ব্যক্তিত্ব",
  pinnedChats: "পিন করা হয়েছে",
  pinChat: "পিন করুন",
  unpinChat: "আনপিন করুন",
  renameChat: "নাম বদলান",
  lockChat: "চ্যাট লক করুন",
  unlockChat: "আনলক করুন",
  dictionaryTitle: "অফলাইন ফোন ডিকশনারি",
  tasksTitle: "ফোনের কাজের ডিরেক্টরি",
  selectModelPrompt: "মডেল বাছুন",
  settingsTitle: "সেটিংস",
  generalDisplayTab: "সাধারণ ও ডিসপ্লে",
  offlineEngineLabel: "অফলাইন এআই ইঞ্জিন",
  appearanceLabel: "থিম ও অ্যাপিয়ারেন্স",
  layoutModeLabel: "লেআউট মোড (ডেস্কটপ / মোবাইল)",
  uiSizeLabel: "লেখা ও UI সাইজ",
  autoRememberTitle: "স্বয়ংক্রিয়ভাবে কনটেক্সট মনে রাখুন",
  autoRememberDesc:
    "গুরুত্বপূর্ণ প্রজেক্ট তথ্য ফোনে সংরক্ষণ করে রাখে, যাতে নতুন চ্যাট বা মডেলেও প্রসঙ্গ হারিয়ে না যায়।",
  memoryPlaceholder: "স্থায়ী স্মৃতি যোগ করুন (যেমন: বাংলায় উত্তর দাও)...",
  saveLabel: "সংরক্ষণ",
  clearAllLabel: "সব মুছুন",
  customInstructionsLabel: "কাস্টম নির্দেশনা",
  customInstructionsPlaceholder: "OMARVIO কীভাবে উত্তর দেবে তা লিখুন...",
  clearConfirmPrompt: "লক না করা সব কথোপকথন মুছে ফেলবেন?",
  confirmLabel: "নিশ্চিত",
  cancelLabel: "বাতিল",
  deleteLabel: "মুছুন",
  offlineModeActive: "অফলাইন মোড চালু",
  noMatchingChats: "কোনো চ্যাট পাওয়া যায়নি।",
  plusCamera: "ক্যামেরা",
  plusPhotos: "ছবি ও ভিডিও",
  plusDocuments: "ডকুমেন্টস",
  plusAnalyzeAudio: "অডিও ও গান এনালাইস",
  plusAttachCodeZip: "কোড / .ZIP ফাইল যুক্ত করুন",
  plusModeLabel: "মোড",
  youLabel: "আপনি",
  runningOfflineDevice: "ফোনের অফলাইন ইঞ্জিনে চলছে…",
  offlineRequestError: "অফলাইন অনুরোধ সম্পন্ন করা যায়নি",
  settingsAndMemory: "সেটিংস ও স্মৃতি",
  addWordLabel: "শব্দ যোগ করুন",
  askAiLabel: "AI-কে জিজ্ঞাসা করুন",
  personaBalanced: "সুষম",
  personaBalancedDesc: "যেকোনো ভাষায় স্পষ্ট, স্বাভাবিক ও সহায়ক উত্তর।",
  personaConcise: "সংক্ষিপ্ত",
  personaConciseDesc: "মোবাইলে দ্রুত পড়ার জন্য সংক্ষিপ্ত ও সরাসরি উত্তর।",
  personaCoder: "কোডার ও অ্যান্ড্রয়েড প্রো",
  personaCoderDesc: "পরিচ্ছন্ন কোড, Gradle/APK ও ওয়েব সমাধানে অগ্রাধিকার।",
  personaTeacher: "ধাপে ধাপে শিক্ষক",
  personaTeacherDesc: "সহজ উদাহরণসহ ধাপে ধাপে বুঝিয়ে দেয়।",
  personaCreative: "সৃজনশীল সহকর্মী",
  personaCreativeDesc: "আকর্ষণীয় লেখা ও নতুন আইডিয়া তৈরি।",
  tabShortChat: "চ্যাট",
  tabShortModels: "মডেল",
  tabShortIde: "কোড IDE",
  tabShortTools: "টুলস",
};

const AR: TranslationStrings = {
  ...EN,
  navChat: "دردشة الذكاء الاصطناعي دون اتصال",
  navIde: "بيئة التطوير والمعاينة",
  navModels: "نماذج الذكاء الاصطناعي العالمية",
  newThread: "محادثة جديدة",
  filterThreads: "تصفية المحادثات...",
  conversations: "المحادثات",
  lightTheme: "الوضع الفاتح",
  darkTheme: "الوضع الداكن",
  clearHistory: "مسح السجل",
  installApp: "تثبيت OMARVIO Offline Ai",
  exportMd: "تصدير",
  backToChat: "العودة للدردشة",
  offlineOnlyBadge: "محرك ذكاء اصطناعي محلي ١٠٠٪",
  heroGreeting: "كيف يمكنني مساعدتك اليوم؟",
  composerPlaceholder: "اسأل الذكاء الاصطناعي أو أرفق صوتاً أو فيديو أو كود أو ZIP...",
  noModelDownloadedPrompt: "نزّل نموذجاً أولاً لبدء الدردشة محلياً.",
  openModelsHub: "فتح مركز النماذج",
  hubTitle: "نماذج الذكاء الاصطناعي العالمية مفتوحة المصدر دون اتصال",
  downloadedOnDevice: "محمّل على الجهاز",
  downloadedBadge: "تم التنزيل",
  directDownload: "تنزيل مباشر للتخزين المحلي",
  downloadForBrowser: "تنزيل وتشغيل بالتطبيق",
  useOfflineInChat: "استخدام دون اتصال",
  activeInChat: "نشط في الدردشة",
  suitableFor: "توافق الجهاز",
  viewDetails: "عرض المواصفات",
  hardwareRequirements: "متطلبات الأجهزة",
  parameterCount: "عدد المعلمات",
  fileSizeLabel: "حجم الملف",
  languageLabel: "اللغة",
  downloadedModelsStrip: "النماذج المحمّلة لديك",
  viewAuto: "تلقائي",
  viewDesktop: "وضع سطح المكتب",
  viewMobile: "وضع الجوال",
  navDirectory: "القاموس والمهام",
  customizeLabel: "تخصيص",
  memoryLabel: "الذاكرة",
  personalityLabel: "الشخصية",
  pinnedChats: "مثبتة",
  pinChat: "تثبيت",
  unpinChat: "إلغاء التثبيت",
  renameChat: "إعادة تسمية",
  lockChat: "قفل",
  unlockChat: "إلغاء القفل",
  selectModelPrompt: "اختر نموذجاً",
  settingsTitle: "الإعدادات",
  generalDisplayTab: "عام والعرض",
  appearanceLabel: "المظهر",
  saveLabel: "حفظ",
  deleteLabel: "حذف",
  cancelLabel: "إلغاء",
  confirmLabel: "تأكيد",
  plusCamera: "الكاميرا",
  plusPhotos: "الصور",
  plusDocuments: "المستندات",
  plusAnalyzeAudio: "تحليل الصوت / الأغاني",
  plusAttachCodeZip: "إرفاق كود / ملف ZIP",
  settingsAndMemory: "الإعدادات والذاكرة",
  tabShortChat: "دردشة",
  tabShortModels: "النماذج",
  tabShortIde: "IDE",
  tabShortTools: "أدوات",
};

const ES: TranslationStrings = {
  ...EN,
  navChat: "Chat IA Sin Conexión",
  navIde: "IDE y Vista Previa",
  navModels: "Modelos Globales Offline",
  newThread: "Nuevo Hilo",
  filterThreads: "Buscar hilos...",
  conversations: "Conversaciones",
  lightTheme: "Tema Claro",
  darkTheme: "Tema Oscuro",
  clearHistory: "Borrar Historial",
  installApp: "Instalar OMARVIO Offline Ai",
  exportMd: "Exportar",
  backToChat: "Volver al Chat",
  offlineOnlyBadge: "Motor IA 100% Sin Conexión",
  heroGreeting: "¿Cómo puedo ayudarte hoy?",
  composerPlaceholder: "Pregunta sin conexión o adjunta audio, video, código o .ZIP...",
  noModelDownloadedPrompt: "Descarga primero un modelo offline para chatear localmente.",
  openModelsHub: "Abrir Hub de Modelos",
  hubTitle: "Modelos Globales de IA Open-Source Offline",
  downloadedOnDevice: "Descargado en Dispositivo",
  downloadedBadge: "Descargado",
  directDownload: "Descarga Directa Local",
  downloadForBrowser: "Descargar en la App",
  useOfflineInChat: "Usar Offline en Chat",
  activeInChat: "Activo en Chat",
  suitableFor: "Dispositivo",
  viewDetails: "Ver Detalles",
  hardwareRequirements: "Requisitos de Hardware",
  parameterCount: "Parámetros",
  fileSizeLabel: "Tamaño",
  languageLabel: "Idioma",
  downloadedModelsStrip: "Tus Modelos Descargados",
  viewAuto: "Auto",
  viewDesktop: "Modo Escritorio",
  viewMobile: "Modo Móvil",
  navDirectory: "Directorio",
  customizeLabel: "Personalizar",
  memoryLabel: "Memoria",
  personalityLabel: "Personalidad",
  selectModelPrompt: "Elegir Modelo",
  settingsTitle: "Ajustes",
  generalDisplayTab: "General y Pantalla",
  appearanceLabel: "Apariencia",
  saveLabel: "Guardar",
  deleteLabel: "Eliminar",
  cancelLabel: "Cancelar",
  confirmLabel: "Confirmar",
  plusCamera: "Cámara",
  plusPhotos: "Fotos",
  plusDocuments: "Documentos",
  plusAnalyzeAudio: "Analizar Audio / Canción",
  plusAttachCodeZip: "Adjuntar Código / .ZIP",
  settingsAndMemory: "Ajustes y Memoria",
  tabShortChat: "Chat",
  tabShortModels: "Modelos",
  tabShortIde: "IDE",
  tabShortTools: "Herram.",
};

const FR: TranslationStrings = {
  ...EN,
  navChat: "Chat IA Hors Ligne",
  navIde: "IDE & Aperçu en Direct",
  navModels: "Modèles Hors Ligne",
  newThread: "Nouveau Fil",
  filterThreads: "Filtrer...",
  conversations: "Conversations",
  lightTheme: "Thème Clair",
  darkTheme: "Thème Sombre",
  clearHistory: "Effacer l'historique",
  installApp: "Installer OMARVIO Offline Ai",
  exportMd: "Exporter",
  backToChat: "Retour au Chat",
  offlineOnlyBadge: "Moteur IA 100% Hors Ligne",
  heroGreeting: "Comment puis-je vous aider ?",
  composerPlaceholder: "Demandez hors ligne ou joignez audio, vidéo, code ou .ZIP...",
  noModelDownloadedPrompt: "Téléchargez d'abord un modèle hors ligne pour discuter localement.",
  openModelsHub: "Ouvrir le Hub",
  hubTitle: "Catalogue Mondial de Modèles IA Open-Source",
  downloadedOnDevice: "Téléchargé sur l'appareil",
  downloadedBadge: "Téléchargé",
  directDownload: "Téléchargement Direct Local",
  downloadForBrowser: "Télécharger dans l'app",
  useOfflineInChat: "Utiliser hors ligne",
  activeInChat: "Actif dans le chat",
  suitableFor: "Appareil compatible",
  viewDetails: "Voir les détails",
  hardwareRequirements: "Configuration Requise",
  parameterCount: "Paramètres",
  fileSizeLabel: "Taille du fichier",
  languageLabel: "Langue",
  downloadedModelsStrip: "Vos Modèles Téléchargés",
  viewAuto: "Auto",
  viewDesktop: "Mode Bureau",
  viewMobile: "Mode Mobile",
  navDirectory: "Répertoire",
  customizeLabel: "Personnaliser",
  memoryLabel: "Mémoire",
  personalityLabel: "Personnalité",
  selectModelPrompt: "Choisir Modèle",
  settingsTitle: "Paramètres",
  generalDisplayTab: "Général & Affichage",
  appearanceLabel: "Apparence",
  saveLabel: "Enregistrer",
  deleteLabel: "Supprimer",
  cancelLabel: "Annuler",
  confirmLabel: "Confirmer",
  plusCamera: "Caméra",
  plusPhotos: "Photos",
  plusDocuments: "Documents",
  plusAnalyzeAudio: "Analyser Audio / Musique",
  plusAttachCodeZip: "Joindre Code / .ZIP",
  settingsAndMemory: "Paramètres & Mémoire",
  tabShortChat: "Chat",
  tabShortModels: "Modèles",
  tabShortIde: "IDE",
  tabShortTools: "Outils",
};

const DE: TranslationStrings = {
  ...EN,
  navChat: "Offline-KI-Chat",
  navIde: "IDE & Live-Vorschau",
  navModels: "Globale Offline-Modelle",
  newThread: "Neuer Chat",
  filterThreads: "Chats filtern...",
  conversations: "Unterhaltungen",
  lightTheme: "Helles Design",
  darkTheme: "Dunkles Design",
  clearHistory: "Verlauf löschen",
  installApp: "OMARVIO Offline Ai installieren",
  exportMd: "Exportieren",
  backToChat: "Zurück zum Chat",
  offlineOnlyBadge: "100% Offline-KI-Engine",
  heroGreeting: "Wie kann ich heute helfen?",
  composerPlaceholder: "Offline fragen oder Audio, Video, Code oder .ZIP anhängen...",
  noModelDownloadedPrompt: "Laden Sie zuerst ein Offline-Modell herunter.",
  openModelsHub: "Modell-Hub öffnen",
  hubTitle: "Globale Open-Source Offline-KI-Modelle",
  downloadedOnDevice: "Auf Gerät heruntergeladen",
  downloadedBadge: "Heruntergeladen",
  directDownload: "Direkt-Download (Lokal)",
  downloadForBrowser: "In App herunterladen",
  useOfflineInChat: "Offline im Chat nutzen",
  activeInChat: "Im Chat aktiv",
  suitableFor: "Geräteklasse",
  viewDetails: "Details ansehen",
  hardwareRequirements: "Hardware-Anforderungen",
  parameterCount: "Parameter",
  fileSizeLabel: "Dateigröße",
  languageLabel: "Sprache",
  downloadedModelsStrip: "Heruntergeladene Modelle",
  viewAuto: "Auto",
  viewDesktop: "Desktop-Modus",
  viewMobile: "Mobil-Modus",
  navDirectory: "Verzeichnis",
  customizeLabel: "Anpassen",
  memoryLabel: "Speicher",
  personalityLabel: "Persönlichkeit",
  selectModelPrompt: "Modell wählen",
  settingsTitle: "Einstellungen",
  generalDisplayTab: "Allgemein & Anzeige",
  appearanceLabel: "Darstellung",
  saveLabel: "Speichern",
  deleteLabel: "Löschen",
  cancelLabel: "Abbrechen",
  confirmLabel: "Bestätigen",
  plusCamera: "Kamera",
  plusPhotos: "Fotos",
  plusDocuments: "Dokumente",
  plusAnalyzeAudio: "Audio / Song analysieren",
  plusAttachCodeZip: "Code / .ZIP anhängen",
  settingsAndMemory: "Einstellungen & Speicher",
  tabShortChat: "Chat",
  tabShortModels: "Modelle",
  tabShortIde: "IDE",
  tabShortTools: "Tools",
};

const HI: TranslationStrings = {
  ...EN,
  navChat: "ऑफ़लाइन एआई चैट",
  navIde: "IDE और लाइव प्रीव्यू",
  navModels: "ग्लोबल ऑफ़लाइन मॉडल",
  newThread: "नई चैट",
  filterThreads: "चैट खोजें...",
  conversations: "बातचीत",
  lightTheme: "लाइट थीम",
  darkTheme: "डार्क थीम",
  clearHistory: "इतिहास मिटाएं",
  installApp: "OMARVIO Offline Ai इंस्टॉल करें",
  exportMd: "एक्सपोर्ट",
  backToChat: "चैट पर लौटें",
  offlineOnlyBadge: "100% ऑफ़लाइन एआई इंजन",
  heroGreeting: "आज मैं आपकी क्या मदद कर सकता हूँ?",
  composerPlaceholder: "ऑफ़लाइन पूछें, या ऑडियो, गाना, वीडियो, कोड या .ZIP जोड़ें...",
  noModelDownloadedPrompt: "चैट शुरू करने के लिए पहले एक ऑफ़लाइन मॉडल डाउनलोड करें।",
  openModelsHub: "मॉडल हब खोलें",
  hubTitle: "दुनिया के सभी ओपन-सोर्स ऑफ़लाइन AI मॉडल",
  downloadedOnDevice: "डिवाइस पर डाउनलोड",
  downloadedBadge: "डाउनलोडेड",
  directDownload: "सीधा लोकल डाउनलोड",
  downloadForBrowser: "ऐप में डाउनलोड करें",
  useOfflineInChat: "चैट में उपयोग करें",
  activeInChat: "चैट में सक्रिय",
  suitableFor: "फ़ोन / डिवाइस",
  viewDetails: "विवरण देखें",
  hardwareRequirements: "हार्डवेयर आवश्यकताएं",
  parameterCount: "पैरामीटर",
  fileSizeLabel: "फ़ाइल का आकार",
  languageLabel: "भाषा",
  downloadedModelsStrip: "आपके डाउनलोड किए गए मॉडल",
  viewAuto: "ऑटो",
  viewDesktop: "डेस्कटॉप मोड",
  viewMobile: "मोबाइल मोड",
  navDirectory: "डिक्शनरी",
  customizeLabel: "कस्टमाइज़",
  memoryLabel: "मेमोरी",
  personalityLabel: "व्यक्तित्व",
  selectModelPrompt: "मॉडल चुनें",
  settingsTitle: "सेटिंग्स",
  generalDisplayTab: "सामान्य और डिस्प्ले",
  appearanceLabel: "थीम",
  saveLabel: "सेव करें",
  deleteLabel: "हटाएं",
  cancelLabel: "रद्द करें",
  confirmLabel: "पुष्टि करें",
  plusCamera: "कैमरा",
  plusPhotos: "फ़ोटो",
  plusDocuments: "दस्तावेज़",
  plusAnalyzeAudio: "ऑडियो / गाना विश्लेषण",
  plusAttachCodeZip: "कोड / .ZIP जोड़ें",
  settingsAndMemory: "सेटिंग्स और मेमोरी",
  tabShortChat: "चैट",
  tabShortModels: "मॉडल",
  tabShortIde: "IDE",
  tabShortTools: "टूल्स",
};

const ZH: TranslationStrings = {
  ...EN,
  navChat: "离线 AI 对话",
  navIde: "IDE 与实时预览",
  navModels: "全球离线开源模型",
  newThread: "新建对话",
  filterThreads: "筛选对话...",
  conversations: "历史对话",
  lightTheme: "浅色主题",
  darkTheme: "深色主题",
  clearHistory: "清空历史",
  installApp: "安装 OMARVIO Offline Ai",
  exportMd: "导出",
  backToChat: "返回对话",
  offlineOnlyBadge: "100% 本地离线 AI 引擎",
  heroGreeting: "今天我能为您做些什么？",
  composerPlaceholder: "离线提问，或附加音频、歌曲、视频、代码或 .ZIP...",
  noModelDownloadedPrompt: "请先下载一个离线模型以开始本地对话。",
  openModelsHub: "打开模型中心",
  hubTitle: "全球开源离线 AI 模型库",
  downloadedOnDevice: "已下载到设备",
  downloadedBadge: "已下载",
  directDownload: "直接下载到本地存储",
  downloadForBrowser: "下载并在应用内运行",
  useOfflineInChat: "在对话中使用",
  activeInChat: "当前使用中",
  suitableFor: "适用设备",
  viewDetails: "查看详细参数",
  hardwareRequirements: "硬件要求",
  parameterCount: "参数规模",
  fileSizeLabel: "文件大小",
  languageLabel: "语言",
  downloadedModelsStrip: "已下载的模型",
  viewAuto: "自动",
  viewDesktop: "桌面模式",
  viewMobile: "手机模式",
  navDirectory: "词典与目录",
  customizeLabel: "自定义",
  memoryLabel: "记忆",
  personalityLabel: "风格",
  selectModelPrompt: "选择模型",
  settingsTitle: "设置",
  generalDisplayTab: "常规与显示",
  appearanceLabel: "外观",
  saveLabel: "保存",
  deleteLabel: "删除",
  cancelLabel: "取消",
  confirmLabel: "确认",
  plusCamera: "相机",
  plusPhotos: "照片",
  plusDocuments: "文档",
  plusAnalyzeAudio: "分析音频 / 歌曲",
  plusAttachCodeZip: "附加代码 / .ZIP",
  settingsAndMemory: "设置与记忆",
  tabShortChat: "对话",
  tabShortModels: "模型",
  tabShortIde: "IDE",
  tabShortTools: "工具",
};

const JA: TranslationStrings = {
  ...EN,
  navChat: "オフライン AI チャット",
  navIde: "IDE・ライブプレビュー",
  navModels: "世界のオフラインモデル",
  newThread: "新規スレッド",
  filterThreads: "スレッド検索...",
  conversations: "会話履歴",
  lightTheme: "ライトテーマ",
  darkTheme: "ダークテーマ",
  clearHistory: "履歴を削除",
  installApp: "OMARVIO Offline Ai をインストール",
  exportMd: "エクスポート",
  backToChat: "チャットに戻る",
  offlineOnlyBadge: "100% オフライン AI エンジン",
  heroGreeting: "今日はどのようなお手伝いができますか？",
  composerPlaceholder: "オフラインで質問、または音声・動画・コード・.ZIPを添付...",
  noModelDownloadedPrompt: "ローカルチャットを始めるにはオフラインモデルをダウンロードしてください。",
  openModelsHub: "モデルハブを開く",
  hubTitle: "世界のオープンソース・オフラインAIモデル",
  downloadedOnDevice: "端末にダウンロード済み",
  downloadedBadge: "ダウンロード済み",
  directDownload: "ローカルへ直接ダウンロード",
  downloadForBrowser: "アプリにダウンロード",
  useOfflineInChat: "チャットで使用",
  activeInChat: "チャットで使用中",
  suitableFor: "対応デバイス",
  viewDetails: "詳細・スペックを見る",
  hardwareRequirements: "ハードウェア要件",
  parameterCount: "パラメータ数",
  fileSizeLabel: "ファイルサイズ",
  languageLabel: "言語",
  downloadedModelsStrip: "ダウンロード済みモデル",
  viewAuto: "自動",
  viewDesktop: "デスクトップ",
  viewMobile: "モバイル",
  navDirectory: "辞書・タスク",
  customizeLabel: "カスタマイズ",
  memoryLabel: "メモリ",
  personalityLabel: "性格",
  selectModelPrompt: "モデル選択",
  settingsTitle: "設定",
  generalDisplayTab: "一般・表示",
  appearanceLabel: "外観",
  saveLabel: "保存",
  deleteLabel: "削除",
  cancelLabel: "キャンセル",
  confirmLabel: "確認",
  plusCamera: "カメラ",
  plusPhotos: "写真",
  plusDocuments: "ドキュメント",
  plusAnalyzeAudio: "音声・音楽を解析",
  plusAttachCodeZip: "コード・.ZIPを添付",
  settingsAndMemory: "設定とメモリ",
  tabShortChat: "チャット",
  tabShortModels: "モデル",
  tabShortIde: "IDE",
  tabShortTools: "ツール",
};

const PT: TranslationStrings = {
  ...EN,
  navChat: "Chat IA Offline",
  navIde: "IDE e Prévia ao Vivo",
  navModels: "Modelos Globais Offline",
  newThread: "Nova Conversa",
  filterThreads: "Filtrar conversas...",
  conversations: "Conversas",
  lightTheme: "Tema Claro",
  darkTheme: "Tema Escuro",
  clearHistory: "Limpar Histórico",
  installApp: "Instalar OMARVIO Offline Ai",
  exportMd: "Exportar",
  backToChat: "Voltar ao Chat",
  offlineOnlyBadge: "Motor IA 100% Offline",
  heroGreeting: "Como posso ajudar hoje?",
  composerPlaceholder: "Pergunte offline ou anexe áudio, vídeo, código ou .ZIP...",
  noModelDownloadedPrompt: "Baixe um modelo offline primeiro para conversar localmente.",
  openModelsHub: "Abrir Hub de Modelos",
  hubTitle: "Modelos Globais Open-Source de IA Offline",
  downloadedOnDevice: "Baixado no Dispositivo",
  downloadedBadge: "Baixado",
  directDownload: "Download Direto Local",
  downloadForBrowser: "Baixar no App",
  useOfflineInChat: "Usar Offline no Chat",
  activeInChat: "Ativo no Chat",
  suitableFor: "Dispositivo",
  viewDetails: "Ver Detalhes",
  hardwareRequirements: "Requisitos de Hardware",
  parameterCount: "Parâmetros",
  fileSizeLabel: "Tamanho do Arquivo",
  languageLabel: "Idioma",
  downloadedModelsStrip: "Seus Modelos Baixados",
  viewAuto: "Auto",
  viewDesktop: "Modo Desktop",
  viewMobile: "Modo Mobile",
  navDirectory: "Diretório",
  customizeLabel: "Personalizar",
  memoryLabel: "Memória",
  personalityLabel: "Personalidade",
  selectModelPrompt: "Escolher Modelo",
  settingsTitle: "Configurações",
  generalDisplayTab: "Geral e Tela",
  appearanceLabel: "Aparência",
  saveLabel: "Salvar",
  deleteLabel: "Excluir",
  cancelLabel: "Cancelar",
  confirmLabel: "Confirmar",
  plusCamera: "Câmera",
  plusPhotos: "Fotos",
  plusDocuments: "Documentos",
  plusAnalyzeAudio: "Analisar Áudio / Música",
  plusAttachCodeZip: "Anexar Código / .ZIP",
  settingsAndMemory: "Configurações e Memória",
  tabShortChat: "Chat",
  tabShortModels: "Modelos",
  tabShortIde: "IDE",
  tabShortTools: "Ferram.",
};

const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: EN,
  bn: BN,
  ar: AR,
  es: ES,
  fr: FR,
  de: DE,
  hi: HI,
  zh: ZH,
  ja: JA,
  pt: PT,
};

export function getTranslations(code: LanguageCode): TranslationStrings {
  return TRANSLATIONS[code] ?? EN;
}
