import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Code2,
  FileArchive,
  Languages,
  ListChecks,
  Music,
  Plus,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { TranslationStrings } from "../i18n/translations";
import type { DictionaryWord } from "../types/chat";

interface PhoneDirectoryViewProps {
  t: TranslationStrings;
  customWords: DictionaryWord[];
  forceDesktopLayout?: boolean;
  onAddWord: (word: Omit<DictionaryWord, "id" | "isCustom">) => void;
  onDeleteWord: (id: string) => void;
  onLaunchTaskInChat: (prompt: string) => void;
  onLaunchMediaTask: () => void;
  onOpenIdeTask: (target: "web" | "android") => void;
}

const BUILTIN_DICTIONARY: DictionaryWord[] = [
  {
    id: "dict-1",
    term: "Offline AI (অফলাইন এআই)",
    meaning: "ইন্টারনেট ছাড়াই সরাসরি ফোনের প্রসেসর ও মেমোরিতে চলা কৃত্রিম বুদ্ধিমত্তা।",
    example: "OMARVIO runs open-source LLMs locally on your device.",
    category: "Tech & AI",
  },
  {
    id: "dict-2",
    term: "WebGPU",
    meaning: "ব্রাউজারের মাধ্যমে ফোনের GPU ব্যবহার করে দ্রুত অফলাইন AI চালানোর প্রযুক্তি।",
    example: "Chrome on Android uses WebGPU for local model inference.",
    category: "Tech & AI",
  },
  {
    id: "dict-3",
    term: "GGUF / ONNX",
    meaning: "অফলাইন AI মডেল সংরক্ষণ ও চালানোর জনপ্রিয় ওপেন-সোর্স ফাইল ফরম্যাট।",
    example: "Download quantized .gguf weights for mobile devices.",
    category: "Tech & AI",
  },
  {
    id: "dict-4",
    term: "Quantization (Q4 / Q8)",
    meaning: "মডেলের ফাইল সাইজ কমিয়ে অল্প RAM-এর ফোনে চালানোর উপযোগী করার প্রক্রিয়া।",
    example: "Q4_K_M reduces RAM needed by ~70% with strong accuracy.",
    category: "Tech & AI",
  },
  {
    id: "dict-5",
    term: "Context / Memory (স্মৃতি)",
    meaning: "আগের কথোপকথন ও গুরুত্বপূর্ণ তথ্য মনে রেখে ধারাবাহিকভাবে উত্তর দেওয়ার ক্ষমতা।",
    example: "Keep project context locked across multiple chats.",
    category: "Tech & AI",
  },
  {
    id: "dict-6",
    term: "APK (Android Package)",
    meaning: "অ্যান্ড্রয়েড ফোনে সরাসরি অ্যাপ ইনস্টল করার প্যাকেজ ফাইল।",
    example: "GitHub Actions builds a signed Android APK automatically.",
    category: "Coding & Android",
  },
  {
    id: "dict-7",
    term: "Kotlin & XML",
    meaning: "অ্যান্ড্রয়েড স্টুডিওতে নেটিভ অ্যাপ ও ডিজাইন লেআউট তৈরির প্রধান ভাষা।",
    example: "MainActivity.kt controls logic and activity_main.xml defines UI.",
    category: "Coding & Android",
  },
  {
    id: "dict-8",
    term: "Live Preview (লাইভ প্রিভিউ)",
    meaning: "কোড লেখার সাথে সাথে পাশেই অ্যাপ বা ওয়েবসাইটের বাস্তব রূপ দেখা।",
    example: "Edit index.html and see instant results in the split pane.",
    category: "Coding & Android",
  },
  {
    id: "dict-9",
    term: "ZIP Archive (.zip)",
    meaning: "অনেকগুলো কোড বা ডকুমেন্ট ফাইল একসাথে কমপ্রেস করে রাখা ফোল্ডার।",
    example: "Attach any .zip repository to inspect all source files offline.",
    category: "Coding & Android",
  },
  {
    id: "dict-10",
    term: "PWA (Progressive Web App)",
    meaning: "ওয়েবসাইটকে সরাসরি ফোনের হোম স্ক্রিনে অফলাইন অ্যাপ হিসেবে ইনস্টল করার সুবিধা।",
    example: "Install OMARVIO Offline Ai as a standalone PWA.",
    category: "Coding & Android",
  },
  {
    id: "dict-11",
    term: "Accurate (সঠিক / নির্ভুল)",
    meaning: "কোনো ভুল ছাড়া ঠিক ও বাস্তবসম্মত।",
    example: "Provide an accurate Bengali translation.",
    category: "Daily EN↔BN",
  },
  {
    id: "dict-12",
    term: "Analyze (বিশ্লেষণ করা)",
    meaning: "কোনো লেখা, অডিও, ভিডিও বা ডেটা গভীরভাবে পরীক্ষা করে সারাংশ বের করা।",
    example: "Analyze this song file and summarize its audio details.",
    category: "Daily EN↔BN",
  },
  {
    id: "dict-13",
    term: "Customize (নিজের মতো সাজানো)",
    meaning: "ব্যবহারকারীর পছন্দ ও প্রয়োজন অনুযায়ী সেটিংস পরিবর্তন করা।",
    example: "Customize AI personality and saved memory.",
    category: "Daily EN↔BN",
  },
  {
    id: "dict-14",
    term: "Consistent (ধারাবাহিক)",
    meaning: "একই মান বা নিয়ম বজায় রেখে চলা।",
    example: "Consistent design makes apps easy to use on mobile.",
    category: "Daily EN↔BN",
  },
  {
    id: "dict-15",
    term: "Deploy (প্রকাশ / চালু করা)",
    meaning: "তৈরি করা সফটওয়্যার বা ওয়েবসাইট সবার ব্যবহারের জন্য চালু করা।",
    example: "Push code to GitHub to deploy and build the APK.",
    category: "Daily EN↔BN",
  },
  {
    id: "dict-16",
    term: "Lightweight (হালকা ও দ্রুতগতির)",
    meaning: "কম স্টোরেজ ও কম র‍্যামে খুব দ্রুত কাজ করে এমন অ্যাপ বা মডেল।",
    example: "SmolLM2 360M is a lightweight 220 MB phone model.",
    category: "Daily EN↔BN",
  },
];

export function PhoneDirectoryView({
  t,
  customWords,
  forceDesktopLayout = false,
  onAddWord,
  onDeleteWord,
  onLaunchTaskInChat,
  onLaunchMediaTask,
  onOpenIdeTask,
}: PhoneDirectoryViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dictionary" | "tasks">(
    "dictionary"
  );
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTerm, setNewTerm] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [newExample, setNewExample] = useState("");

  const allWords = useMemo(
    () => [...customWords, ...BUILTIN_DICTIONARY],
    [customWords]
  );

  const categories = [
    "All",
    "Tech & AI",
    "Coding & Android",
    "Daily EN↔BN",
    "My Words",
  ];

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allWords.filter((w) => {
      if (selectedCategory === "My Words" && !w.isCustom) return false;
      if (
        selectedCategory !== "All" &&
        selectedCategory !== "My Words" &&
        w.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        w.term.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        (w.example && w.example.toLowerCase().includes(q))
      );
    });
  }, [allWords, query, selectedCategory]);

  const phoneTasks = [
    {
      id: "task-web",
      title: t.cardWebApp,
      subtitle: "HTML, CSS & JS কোড লিখুন এবং সাথে সাথে লাইভ প্রিভিউ দেখুন",
      icon: Code2,
      iconBg: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
      onClick: () => onOpenIdeTask("web"),
    },
    {
      id: "task-android",
      title: t.cardAndroidApp,
      subtitle: "Kotlin, XML ও GitHub APK অটো-বিল্ড প্রজেক্ট শুরু করুন",
      icon: Smartphone,
      iconBg: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
      onClick: () => onOpenIdeTask("android"),
    },
    {
      id: "task-media",
      title: t.cardMediaAnalyze,
      subtitle: "অডিও, গান বা ভিডিও ফাইল যুক্ত করে অফলাইনে বিশ্লেষণ করুন",
      icon: Music,
      iconBg: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
      onClick: onLaunchMediaTask,
    },
    {
      id: "task-zip",
      title: "ডকুমেন্ট ও .ZIP ফাইল সারাংশ",
      subtitle: "যেকোনো PDF, কোড ফাইল বা .ZIP আর্কাইভ পড়ে মূল পয়েন্ট বের করুন",
      icon: FileArchive,
      iconBg: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
      onClick: onLaunchMediaTask,
    },
    {
      id: "task-translate",
      title: "ইংরেজি ↔ বাংলা অনুবাদ ও ভাষা শিক্ষা",
      subtitle: "সহজ বাংলায় অর্থ, উচ্চারণ এবং দৈনন্দিন কথোপকথন প্র্যাকটিস করুন",
      icon: Languages,
      iconBg: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
      onClick: () =>
        onLaunchTaskInChat(
          "আমি ইংরেজি ও বাংলা অনুবাদ প্র্যাকটিস করতে চাই। সহজ ৫টি দৈনন্দিন বাক্য অর্থসহ লিখে দাও।"
        ),
    },
    {
      id: "task-plan",
      title: "দৈনন্দিন কাজের তালিকা ও কোড ডিবাগ",
      subtitle: "পড়াশোনা, অফিসের পরিকল্পনা অথবা অ্যাপের এরর সমাধান করুন",
      icon: ListChecks,
      iconBg: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
      onClick: () =>
        onLaunchTaskInChat(
          "আমার আজকের কাজের একটি সুন্দর ও বাস্তবসম্মত রুটিন/চেকলিস্ট তৈরি করে দাও।"
        ),
    },
  ];

  const handleSubmitWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim() || !newMeaning.trim()) return;
    onAddWord({
      term: newTerm.trim(),
      meaning: newMeaning.trim(),
      example: newExample.trim() || undefined,
      category: "My Words",
    });
    setNewTerm("");
    setNewMeaning("");
    setNewExample("");
    setShowAddForm(false);
  };

  return (
    <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 pb-8 sm:px-8 sm:py-6">
      <div className="mx-auto max-w-4xl space-y-4">
        {/* Top Segmented Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setActiveSubTab("dictionary")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeSubTab === "dictionary"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{t.dictionaryTitle}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab("tasks")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeSubTab === "tasks"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
              <span>{t.tasksTitle}</span>
            </button>
          </div>

          {activeSubTab === "dictionary" && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.addWordLabel}</span>
            </button>
          )}
        </div>

        {activeSubTab === "dictionary" ? (
          <div className="space-y-3">
            {showAddForm && (
              <form
                onSubmit={handleSubmitWord}
                className="space-y-2.5 rounded-2xl border border-blue-200 bg-blue-50/40 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/20"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={newTerm}
                    onChange={(e) => setNewTerm(e.target.value)}
                    placeholder="Word or Term (e.g. Prompt)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    value={newMeaning}
                    onChange={(e) => setNewMeaning(e.target.value)}
                    placeholder="অর্থ / Meaning..."
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newExample}
                    onChange={(e) => setNewExample(e.target.value)}
                    placeholder="Example sentence (optional)..."
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 shrink-0"
                  >
                    {t.saveLabel}
                  </button>
                </div>
              </form>
            )}

            {/* Search & Category Strip */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search offline English / Bengali words, tech terms..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === cat
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Dictionary Entries */}
            <div
              className={`grid gap-2.5 ${
                forceDesktopLayout
                  ? "grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-2"
              }`}
            >
              {filteredWords.map((word) => (
                <article
                  key={word.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {word.term}
                      </h3>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                        {word.category}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {word.meaning}
                    </p>
                    {word.example && (
                      <p className="text-[11px] italic text-slate-500 dark:text-slate-400">
                        “{word.example}”
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800/80">
                    <button
                      type="button"
                      onClick={() =>
                        onLaunchTaskInChat(
                          `"${word.term}" সম্পর্কে আরও বিস্তারিত উদাহরণসহ সহজ বাংলায় বুঝিয়ে দাও।`
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline dark:text-blue-400"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>{t.askAiLabel}</span>
                    </button>

                    {word.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteWord(word.id)}
                        aria-label={`Delete ${word.term}`}
                        className="rounded p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {phoneTasks.map((task) => {
              const Icon = task.icon;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={task.onClick}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-left transition-colors hover:border-blue-500/40 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:hover:bg-slate-800/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${task.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {task.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
