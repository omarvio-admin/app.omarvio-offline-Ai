export type WorkspaceMode = "assistant" | "synthesis" | "code" | "briefs";

export type WorkspaceTab = "chat" | "directory" | "ide" | "models";

export type Role = "user" | "assistant";

export interface Attachment {
  id: string;
  name: string;
  mimeType: string;
  data: string;
  previewUrl?: string;
  mediaSummary?: string;
  sizeBytes: number;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  attachments?: Attachment[];
  error?: string;
  mode?: WorkspaceMode;
  engineLabel?: string;
}

export interface Thread {
  id: string;
  title: string;
  mode: WorkspaceMode;
  messages: ChatMessage[];
  pinned?: boolean;
  locked?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface IdeFile {
  path: string;
  content: string;
}

export type DeviceTier =
  | "phone-small"
  | "phone-flagship"
  | "laptop"
  | "workstation"
  | "cluster-tb";

export interface GlobalOfflineModel {
  id: string;
  name: string;
  family: string;
  params: string;
  sizeDisplay: string;
  sizeBytesApprox?: number;
  ramRequired: string;
  deviceCompatibility: string;
  tier: DeviceTier;
  format: string;
  license: string;
  description: string;
  imageUrl: string;
  repoUrl: string;
  directDownloadUrl: string;
  webGpuModelId?: string;
}

export interface HubModelResult {
  id: string;
  author: string;
  downloads: number;
  likes: number;
  pipelineTag: string;
  tags: string[];
  lastModified: string;
  hubUrl: string;
}

export type EngineBackend = "webgpu" | "wasm" | "vault";

export interface LocalVaultModel {
  id: string;
  name: string;
  fileName: string;
  sizeBytes: number;
  format: string;
  addedAt: number;
  hasBlob?: boolean;
}

export interface ActiveOfflineEngine {
  modelId: string;
  label: string;
  backend: EngineBackend;
}

export interface MemoryEntry {
  id: string;
  text: string;
  updatedAt: number;
}

export type PersonalityPreset =
  | "balanced"
  | "concise"
  | "coder"
  | "teacher"
  | "creative";

export interface CustomizeSettings {
  memories: MemoryEntry[];
  personality: PersonalityPreset;
  customInstructions: string;
  autoRememberContext: boolean;
}

export interface DictionaryWord {
  id: string;
  term: string;
  meaning: string;
  example?: string;
  category: string;
  isCustom?: boolean;
}

export const MODE_META: Record<
  WorkspaceMode,
  {
    label: string;
    shortLabel: string;
    description: string;
    systemPrompt: string;
  }
> = {
  assistant: {
    label: "General Assistant",
    shortLabel: "Assistant",
    description:
      "Clear, grounded answers running 100% locally offline on your device.",
    systemPrompt:
      "You are OMARVIO Offline Ai, a helpful, concise, and intelligent local assistant running offline on the user's device. Answer in the user's language naturally and accurately.",
  },
  synthesis: {
    label: "Research Synthesis",
    shortLabel: "Synthesis",
    description:
      "Structured analysis across notes, audio/video metadata, and attached files.",
    systemPrompt:
      "You are OMARVIO Offline Ai in Research Synthesis mode. Organize findings into crisp, structured sections with clear takeaways and evidence.",
  },
  code: {
    label: "Code & App Architect",
    shortLabel: "Code",
    description:
      "Production-grade Web, Android Kotlin/XML, TypeScript, and architecture help.",
    systemPrompt:
      "You are OMARVIO Offline Ai in Code & App Architect mode. Write clean, complete, copy-ready code with concise explanations.",
  },
  briefs: {
    label: "Executive Brief",
    shortLabel: "Briefs",
    description:
      "High-signal summaries, decision memos, and action items.",
    systemPrompt:
      "You are OMARVIO Offline Ai in Executive Brief mode. Lead with the key conclusion, followed by crisp bullet points and next actions.",
  },
};
