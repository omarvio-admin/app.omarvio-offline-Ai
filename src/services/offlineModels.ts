import {
  CreateMLCEngine,
  deleteModelAllInfoInCache,
  hasModelInCache,
  type MLCEngineInterface,
} from "@mlc-ai/web-llm";
import {
  ModelManager,
  ModelValidationStatus,
  Wllama,
  type WllamaChatMessage,
} from "@wllama/wllama";
import wllamaWasmUrl from "@wllama/wllama/esm/wasm/wllama.wasm?url";
import type {
  ActiveOfflineEngine,
  EngineBackend,
  GlobalOfflineModel,
  LocalVaultModel,
} from "../types/chat";

const IMG_LLAMA = "/src/assets/images/model_llama_family_1795815687821.jpg";
const IMG_QWEN = "/src/assets/images/model_qwen_family_1795815688478.jpg";
const IMG_DEEPSEEK = "/src/assets/images/model_deepseek_family_1795815689287.jpg";
const IMG_GEMMA = "/src/assets/images/model_gemma_family_1795815689353.jpg";
const IMG_MISTRAL = "/src/assets/images/model_mistral_family_1795815689914.jpg";
const IMG_PHI_SMOL = "/src/assets/images/model_phi_smol_family_1795815690603.jpg";

export const MAX_WASM_MODEL_BYTES = 2.5 * 1024 * 1024 * 1024;

export const GLOBAL_OFFLINE_MODELS: GlobalOfflineModel[] = [
  // --- 3-4 GB RAM Phones (Compact MB scale) ---
  {
    id: "SmolLM2-360M-Instruct-q4f16_1-MLC",
    webGpuModelId: "SmolLM2-360M-Instruct-q4f16_1-MLC",
    name: "SmolLM2 360M Instruct",
    family: "Hugging Face SmolLM",
    params: "360M",
    sizeDisplay: "386 MB",
    sizeBytesApprox: 386 * 1024 * 1024,
    ramRequired: "3–4 GB RAM",
    deviceCompatibility: "Budget & 3–4 GB RAM Android Phones",
    tier: "phone-small",
    format: "GGUF WASM · WebGPU",
    license: "Apache 2.0",
    imageUrl: IMG_PHI_SMOL,
    description:
      "Ultra-lightweight open-source model built for entry-level Android phones and instant offline chat.",
    directDownloadUrl:
      "https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct-GGUF/resolve/main/smollm2-360m-instruct-q8_0.gguf",
    repoUrl: "https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct-GGUF",
  },
  {
    id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC",
    webGpuModelId: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC",
    name: "Qwen 2.5 0.5B Instruct",
    family: "Alibaba Qwen",
    params: "0.5B",
    sizeDisplay: "390 MB",
    sizeBytesApprox: 390 * 1024 * 1024,
    ramRequired: "3–4 GB RAM",
    deviceCompatibility: "3–4 GB RAM Android & iOS Phones",
    tier: "phone-small",
    format: "GGUF WASM · WebGPU",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description:
      "Compact multilingual open-weight model supporting 29+ languages smoothly on low-memory phones.",
    directDownloadUrl:
      "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf",
    repoUrl: "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF",
  },
  {
    id: "TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC",
    webGpuModelId: "TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC",
    name: "TinyLlama 1.1B Chat",
    family: "TinyLlama",
    params: "1.1B",
    sizeDisplay: "670 MB",
    sizeBytesApprox: 670 * 1024 * 1024,
    ramRequired: "4 GB RAM",
    deviceCompatibility: "4 GB RAM Phones & Edge Devices",
    tier: "phone-small",
    format: "GGUF WASM · WebGPU",
    license: "Apache 2.0",
    imageUrl: IMG_LLAMA,
    description:
      "Classic 1.1B Llama-architecture offline model trained on 3 trillion tokens for fast mobile chat.",
    directDownloadUrl:
      "https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF/resolve/main/tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF",
  },

  // --- 6-8 GB RAM Phones (Mobile Flagships) ---
  {
    id: "Llama-3.2-1B-Instruct-q4f16_1-MLC",
    webGpuModelId: "Llama-3.2-1B-Instruct-q4f16_1-MLC",
    name: "Llama 3.2 1B Instruct",
    family: "Meta Llama",
    params: "1.2B",
    sizeDisplay: "880 MB",
    sizeBytesApprox: 880 * 1024 * 1024,
    ramRequired: "6 GB RAM",
    deviceCompatibility: "6–8 GB RAM Android Phones",
    tier: "phone-flagship",
    format: "GGUF WASM · WebGPU",
    license: "Llama 3.2 Community",
    imageUrl: IMG_LLAMA,
    description:
      "Meta's official mobile-tuned 1B model with strong summarization, instruction following, and tool logic.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF",
  },
  {
    id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",
    webGpuModelId: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",
    name: "Qwen 2.5 1.5B Instruct",
    family: "Alibaba Qwen",
    params: "1.5B",
    sizeDisplay: "1.1 GB",
    sizeBytesApprox: 1.1 * 1024 * 1024 * 1024,
    ramRequired: "6–8 GB RAM",
    deviceCompatibility: "6–8 GB RAM Phones & Tablets",
    tier: "phone-flagship",
    format: "GGUF WASM · WebGPU",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description:
      "High-accuracy multilingual open-source model with strong reasoning and math in a 1.1 GB footprint.",
    directDownloadUrl:
      "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf",
    repoUrl: "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF",
  },
  {
    id: "Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC",
    webGpuModelId: "Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC",
    name: "Qwen 2.5 Coder 1.5B",
    family: "Alibaba Qwen",
    params: "1.5B",
    sizeDisplay: "1.1 GB",
    sizeBytesApprox: 1.1 * 1024 * 1024 * 1024,
    ramRequired: "6–8 GB RAM",
    deviceCompatibility: "6–8 GB RAM Phones & Laptops",
    tier: "phone-flagship",
    format: "GGUF WASM · WebGPU",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description:
      "Specialized offline coding assistant for HTML, TypeScript, Kotlin, and Android Studio XML.",
    directDownloadUrl:
      "https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/resolve/main/qwen2.5-coder-1.5b-instruct-q4_k_m.gguf",
    repoUrl: "https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF",
  },
  {
    id: "DeepSeek-R1-Distill-Qwen-1.5B-GGUF",
    name: "DeepSeek R1 Distill 1.5B",
    family: "DeepSeek",
    params: "1.5B",
    sizeDisplay: "1.1 GB",
    sizeBytesApprox: 1.1 * 1024 * 1024 * 1024,
    ramRequired: "6–8 GB RAM",
    deviceCompatibility: "6–8 GB RAM Phones & Laptops",
    tier: "phone-flagship",
    format: "GGUF Q4_K_M · WASM",
    license: "MIT",
    imageUrl: IMG_DEEPSEEK,
    description:
      "Chain-of-thought reasoning model distilled from DeepSeek-R1 under MIT license for mobile devices.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF",
  },
  {
    id: "SmolLM2-1.7B-Instruct-q4f16_1-MLC",
    webGpuModelId: "SmolLM2-1.7B-Instruct-q4f16_1-MLC",
    name: "SmolLM2 1.7B Instruct",
    family: "Hugging Face SmolLM",
    params: "1.7B",
    sizeDisplay: "1.2 GB",
    sizeBytesApprox: 1.2 * 1024 * 1024 * 1024,
    ramRequired: "6–8 GB RAM",
    deviceCompatibility: "6–8 GB RAM Android Phones",
    tier: "phone-flagship",
    format: "GGUF WASM · WebGPU",
    license: "Apache 2.0",
    imageUrl: IMG_PHI_SMOL,
    description:
      "Hugging Face's flagship on-device language model trained on 11T tokens for offline mobile workflows.",
    directDownloadUrl:
      "https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct-GGUF/resolve/main/smollm2-1.7b-instruct-q4_k_m.gguf",
    repoUrl: "https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct-GGUF",
  },
  {
    id: "gemma-2-2b-it-q4f16_1-MLC",
    webGpuModelId: "gemma-2-2b-it-q4f16_1-MLC",
    name: "Gemma 2 2B Instruct",
    family: "Google Gemma",
    params: "2.6B",
    sizeDisplay: "1.7 GB",
    sizeBytesApprox: 1.7 * 1024 * 1024 * 1024,
    ramRequired: "8 GB RAM",
    deviceCompatibility: "8 GB RAM Phones & Tablets",
    tier: "phone-flagship",
    format: "GGUF WASM · WebGPU",
    license: "Gemma Terms",
    imageUrl: IMG_GEMMA,
    description:
      "Open-weights Gemma 2 model distilled for clean prose, multilingual understanding, and fast mobile inference.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF",
  },

  // --- 12-16 GB RAM Phones / Laptops ---
  {
    id: "Llama-3.2-3B-Instruct-q4f16_1-MLC",
    webGpuModelId: "Llama-3.2-3B-Instruct-q4f16_1-MLC",
    name: "Llama 3.2 3B Instruct",
    family: "Meta Llama",
    params: "3.2B",
    sizeDisplay: "2.2 GB",
    sizeBytesApprox: 2.2 * 1024 * 1024 * 1024,
    ramRequired: "8–12 GB RAM",
    deviceCompatibility: "8–12 GB RAM Flagship Phones & Laptops",
    tier: "laptop",
    format: "GGUF WASM · WebGPU",
    license: "Llama 3.2 Community",
    imageUrl: IMG_LLAMA,
    description:
      "High-capability mobile & laptop model balancing strong coding, analysis, and multilingual fluency.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF",
  },
  {
    id: "Phi-3.5-mini-instruct-q4f16_1-MLC",
    webGpuModelId: "Phi-3.5-mini-instruct-q4f16_1-MLC",
    name: "Phi 3.5 Mini Instruct",
    family: "Microsoft Phi",
    params: "3.8B",
    sizeDisplay: "2.4 GB",
    sizeBytesApprox: 2.4 * 1024 * 1024 * 1024,
    ramRequired: "12 GB RAM",
    deviceCompatibility: "12 GB RAM Phones & 16 GB Laptops",
    tier: "laptop",
    format: "GGUF WASM · WebGPU",
    license: "MIT",
    imageUrl: IMG_PHI_SMOL,
    description:
      "Microsoft's MIT-licensed 128K context reasoning model built for dense logic and code synthesis.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/Phi-3.5-mini-instruct-GGUF/resolve/main/Phi-3.5-mini-instruct-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/Phi-3.5-mini-instruct-GGUF",
  },
  {
    id: "Mistral-7B-Instruct-v0.3-q4f16_1-MLC",
    webGpuModelId: "Mistral-7B-Instruct-v0.3-q4f16_1-MLC",
    name: "Mistral 7B Instruct v0.3",
    family: "Mistral AI",
    params: "7.2B",
    sizeDisplay: "4.1 GB",
    sizeBytesApprox: 4.1 * 1024 * 1024 * 1024,
    ramRequired: "12–16 GB RAM",
    deviceCompatibility: "12–16 GB RAM WebGPU Laptops",
    tier: "laptop",
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_MISTRAL,
    description:
      "Versatile 7B open-source model with extended vocabulary and native function calling.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/Mistral-7B-Instruct-v0.3-GGUF/resolve/main/Mistral-7B-Instruct-v0.3-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/Mistral-7B-Instruct-v0.3-GGUF",
  },
  {
    id: "Llama-3.1-8B-Instruct-GGUF",
    name: "Llama 3.1 8B Instruct",
    family: "Meta Llama",
    params: "8.0B",
    sizeDisplay: "4.9 GB",
    sizeBytesApprox: 4.9 * 1024 * 1024 * 1024,
    ramRequired: "16 GB RAM",
    deviceCompatibility: "16 GB RAM Phones (Native GGUF) & PCs",
    tier: "laptop",
    format: "GGUF Q4_K_M",
    license: "Llama 3.1 Community",
    imageUrl: IMG_LLAMA,
    description:
      "Industry-standard 8B open-weight model supporting 128K context and strong multilingual generation.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF/resolve/main/Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF",
  },
  {
    id: "Qwen2.5-7B-Instruct-GGUF",
    name: "Qwen 2.5 7B Instruct",
    family: "Alibaba Qwen",
    params: "7.6B",
    sizeDisplay: "4.7 GB",
    sizeBytesApprox: 4.7 * 1024 * 1024 * 1024,
    ramRequired: "16 GB RAM",
    deviceCompatibility: "16 GB RAM Phones & Desktops",
    tier: "laptop",
    format: "GGUF Q4_K_M",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description:
      "High-accuracy 7B model excelling at Bengali, English, structured JSON, and programming.",
    directDownloadUrl:
      "https://huggingface.co/Qwen/Qwen2.5-7B-Instruct-GGUF/resolve/main/qwen2.5-7b-instruct-q4_k_m-00001-of-00002.gguf",
    repoUrl: "https://huggingface.co/Qwen/Qwen2.5-7B-Instruct-GGUF",
  },
  {
    id: "Gemma-2-9B-Instruct-GGUF",
    name: "Gemma 2 9B Instruct",
    family: "Google Gemma",
    params: "9.2B",
    sizeDisplay: "5.8 GB",
    sizeBytesApprox: 5.8 * 1024 * 1024 * 1024,
    ramRequired: "16 GB RAM",
    deviceCompatibility: "16 GB RAM Laptops & High-End Tablets",
    tier: "laptop",
    format: "GGUF Q4_K_M",
    license: "Gemma Terms",
    imageUrl: IMG_GEMMA,
    description:
      "Punchy 9B open-weights model competitive with much larger models on reasoning benchmarks.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/gemma-2-9b-it-GGUF/resolve/main/gemma-2-9b-it-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/gemma-2-9b-it-GGUF",
  },

  // --- 32-64 GB RAM Workstations ---
  {
    id: "Qwen2.5-32B-Instruct-GGUF",
    name: "Qwen 2.5 32B Instruct",
    family: "Alibaba Qwen",
    params: "32.5B",
    sizeDisplay: "19.8 GB",
    sizeBytesApprox: 19.8 * 1024 * 1024 * 1024,
    ramRequired: "32 GB RAM",
    deviceCompatibility: "32 GB RAM Laptops, MacBooks & Desktops",
    tier: "workstation",
    format: "GGUF Q4_K_M",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description:
      "Workstation-class open-source model for deep coding, architecture, and multilingual synthesis.",
    directDownloadUrl: "https://huggingface.co/Qwen/Qwen2.5-32B-Instruct-GGUF/tree/main",
    repoUrl: "https://huggingface.co/Qwen/Qwen2.5-32B-Instruct-GGUF",
  },
  {
    id: "DeepSeek-R1-Distill-Qwen-32B-GGUF",
    name: "DeepSeek R1 Distill 32B",
    family: "DeepSeek",
    params: "32.5B",
    sizeDisplay: "19.8 GB",
    sizeBytesApprox: 19.8 * 1024 * 1024 * 1024,
    ramRequired: "32 GB RAM",
    deviceCompatibility: "32 GB RAM Workstations & RTX 4090/5090",
    tier: "workstation",
    format: "GGUF Q4_K_M",
    license: "MIT",
    imageUrl: IMG_DEEPSEEK,
    description:
      "Elite desktop reasoning model delivering step-by-step math and engineering proofs offline.",
    directDownloadUrl:
      "https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-32B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-32B-Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-32B-GGUF",
  },
  {
    id: "Mixtral-8x7B-Instruct-v0.1-GGUF",
    name: "Mixtral 8x7B Instruct (MoE)",
    family: "Mistral AI",
    params: "46.7B MoE",
    sizeDisplay: "26.4 GB",
    sizeBytesApprox: 26.4 * 1024 * 1024 * 1024,
    ramRequired: "32–48 GB RAM",
    deviceCompatibility: "36–48 GB RAM MacBooks & Workstations",
    tier: "workstation",
    format: "GGUF Q4_K_M",
    license: "Apache 2.0",
    imageUrl: IMG_MISTRAL,
    description:
      "Sparse Mixture-of-Experts architecture activating 12.9B parameters per token at high speed.",
    directDownloadUrl:
      "https://huggingface.co/TheBloke/Mixtral-8x7B-Instruct-v0.1-GGUF/resolve/main/mixtral-8x7b-instruct-v0.1.Q4_K_M.gguf",
    repoUrl: "https://huggingface.co/TheBloke/Mixtral-8x7B-Instruct-v0.1-GGUF",
  },
  {
    id: "Llama-3.3-70B-Instruct-GGUF",
    name: "Llama 3.3 70B Instruct",
    family: "Meta Llama",
    params: "70.6B",
    sizeDisplay: "42.5 GB",
    sizeBytesApprox: 42.5 * 1024 * 1024 * 1024,
    ramRequired: "64 GB RAM",
    deviceCompatibility: "64 GB RAM Mac Studio & Dual-GPU Workstations",
    tier: "workstation",
    format: "GGUF Q4_K_M",
    license: "Llama 3.3 Community",
    imageUrl: IMG_LLAMA,
    description:
      "70B flagship open-weight model matching much larger models in coding, prose, and instruction accuracy.",
    directDownloadUrl: "https://huggingface.co/bartowski/Llama-3.3-70B-Instruct-GGUF/tree/main",
    repoUrl: "https://huggingface.co/bartowski/Llama-3.3-70B-Instruct-GGUF",
  },

  // --- 100 GB to Multi-Terabyte (TB) Frontier Open Weights ---
  {
    id: "Mixtral-8x22B-Instruct-v0.1-GGUF",
    name: "Mixtral 8x22B Instruct (141B)",
    family: "Mistral AI",
    params: "141B MoE",
    sizeDisplay: "282 GB FP16 · 80 GB Q4",
    sizeBytesApprox: 282 * 1024 * 1024 * 1024,
    ramRequired: "128–320 GB RAM",
    deviceCompatibility: "Mac Studio Ultra / Multi-GPU Server",
    tier: "cluster-tb",
    format: "Safetensors · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_MISTRAL,
    description:
      "Massive sparse Mixture-of-Experts flagship with 64K context and native multi-language coding.",
    directDownloadUrl: "https://huggingface.co/mistralai/Mixtral-8x22B-Instruct-v0.1/tree/main",
    repoUrl: "https://huggingface.co/mistralai/Mixtral-8x22B-Instruct-v0.1",
  },
  {
    id: "Qwen3-235B-A22B-FP16",
    name: "Qwen 3 235B-A22B (MoE)",
    family: "Alibaba Qwen",
    params: "235B MoE",
    sizeDisplay: "470 GB FP16 · 135 GB Q4",
    sizeBytesApprox: 470 * 1024 * 1024 * 1024,
    ramRequired: "192–512 GB RAM",
    deviceCompatibility: "Enterprise Multi-GPU / High-RAM Server",
    tier: "cluster-tb",
    format: "Safetensors · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description: "235B parameter hybrid-thinking open-source MoE powerhouse under Apache 2.0.",
    directDownloadUrl: "https://huggingface.co/Qwen/Qwen3-235B-A22B/tree/main",
    repoUrl: "https://huggingface.co/Qwen/Qwen3-235B-A22B",
  },
  {
    id: "Meta-Llama-3.1-405B-Instruct",
    name: "Llama 3.1 405B Instruct",
    family: "Meta Llama",
    params: "405B",
    sizeDisplay: "0.81 TB (810 GB) BF16 · 230 GB Q4",
    sizeBytesApprox: 810 * 1024 * 1024 * 1024,
    ramRequired: "256 GB – 1 TB VRAM/RAM",
    deviceCompatibility: "8× H100/A100 Server & EPYC Workstations",
    tier: "cluster-tb",
    format: "BF16 Safetensors · GGUF",
    license: "Llama 3.1 Community",
    imageUrl: IMG_LLAMA,
    description:
      "Dense 405-billion parameter open-weights frontier model approaching 1 Terabyte in full BF16 precision.",
    directDownloadUrl: "https://huggingface.co/meta-llama/Llama-3.1-405B-Instruct/tree/main",
    repoUrl: "https://huggingface.co/meta-llama/Llama-3.1-405B-Instruct",
  },
  {
    id: "DeepSeek-R1-671B-Full",
    name: "DeepSeek-R1 (671B Frontier)",
    family: "DeepSeek",
    params: "671B MoE",
    sizeDisplay: "1.34 TB BF16 · 720 GB FP8",
    sizeBytesApprox: 1.34 * 1024 * 1024 * 1024 * 1024,
    ramRequired: "768 GB – 1.5 TB RAM",
    deviceCompatibility: "Multi-Node GPU Cluster / 1 TB+ Server",
    tier: "cluster-tb",
    format: "FP8 · BF16 · GGUF",
    license: "MIT",
    imageUrl: IMG_DEEPSEEK,
    description:
      "Full 671B DeepSeek-R1 open-source reasoning model—over 1.34 Terabytes in full BF16 weights under MIT license.",
    directDownloadUrl: "https://huggingface.co/deepseek-ai/DeepSeek-R1/tree/main",
    repoUrl: "https://huggingface.co/deepseek-ai/DeepSeek-R1",
  },
  {
    id: "DeepSeek-V3-685B-Full",
    name: "DeepSeek-V3 (685B Frontier)",
    family: "DeepSeek",
    params: "685B MoE",
    sizeDisplay: "1.37 TB BF16 · 685 GB FP8",
    sizeBytesApprox: 1.37 * 1024 * 1024 * 1024 * 1024,
    ramRequired: "768 GB – 1.5 TB RAM",
    deviceCompatibility: "Multi-Node GPU Cluster / 1.5 TB Server",
    tier: "cluster-tb",
    format: "FP8 · BF16 · GGUF",
    license: "MIT",
    imageUrl: IMG_DEEPSEEK,
    description:
      "685-billion parameter general-purpose open-source MoE weights reaching 1.37 Terabytes in BF16.",
    directDownloadUrl: "https://huggingface.co/deepseek-ai/DeepSeek-V3/tree/main",
    repoUrl: "https://huggingface.co/deepseek-ai/DeepSeek-V3",
  },
];

export type CachedModelMap = Record<string, { webgpu: boolean; wasm: boolean }>;

export function isWasmRunnableModel(model: GlobalOfflineModel): boolean {
  return (
    model.directDownloadUrl.toLowerCase().endsWith(".gguf") &&
    typeof model.sizeBytesApprox === "number" &&
    model.sizeBytesApprox <= MAX_WASM_MODEL_BYTES
  );
}

export function isInAppRunnableModel(model: GlobalOfflineModel): boolean {
  return Boolean(model.webGpuModelId) || isWasmRunnableModel(model);
}

export const IN_APP_RUNNABLE_MODELS = GLOBAL_OFFLINE_MODELS.filter(isInAppRunnableModel);

let webgpuSupportPromise: Promise<boolean> | null = null;

export async function detectWebGPUSupport(): Promise<boolean> {
  if (typeof navigator === "undefined" || !("gpu" in navigator)) {
    return false;
  }
  if (!webgpuSupportPromise) {
    webgpuSupportPromise = (async () => {
      try {
        const adapter = await navigator.gpu.requestAdapter();
        return Boolean(adapter);
      } catch {
        return false;
      }
    })();
  }
  return webgpuSupportPromise;
}

const wllamaModelManager = new ModelManager({
  allowOffline: true,
  parallelDownloads: 2,
});

const loadedWebLLMEngines = new Map<string, MLCEngineInterface>();
let loadedWllamaInstance: Wllama | null = null;
let loadedWllamaKey: string | null = null;

async function unloadLoadedWebLLMEngines(): Promise<void> {
  for (const [id, engine] of loadedWebLLMEngines.entries()) {
    try {
      await engine.unload();
    } catch {
      // Ignore cleanup failures
    }
    loadedWebLLMEngines.delete(id);
  }
}

async function unloadLoadedWllama(): Promise<void> {
  if (loadedWllamaInstance) {
    try {
      await loadedWllamaInstance.exit();
    } catch {
      // Ignore cleanup failures
    }
    loadedWllamaInstance = null;
    loadedWllamaKey = null;
  }
}

function createWllamaInstance(): Wllama {
  const wllama = new Wllama(
    { default: wllamaWasmUrl },
    {
      allowOffline: true,
      parallelDownloads: 2,
      suppressNativeLog: true,
    }
  );
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    wllama.setCompat(null);
  }
  return wllama;
}

export async function checkAllCachedModels(): Promise<CachedModelMap> {
  const results: CachedModelMap = {};

  let cachedWasmUrls = new Set<string>();
  try {
    const models = await wllamaModelManager.getModels();
    cachedWasmUrls = new Set(
      models
        .filter((m) => m.validate() === ModelValidationStatus.VALID)
        .map((m) => m.url)
    );
  } catch {
    cachedWasmUrls = new Set();
  }

  await Promise.all(
    GLOBAL_OFFLINE_MODELS.map(async (model) => {
      let webgpu = false;
      if (model.webGpuModelId) {
        try {
          webgpu = await hasModelInCache(model.webGpuModelId);
        } catch {
          webgpu = false;
        }
      }
      const wasm = isWasmRunnableModel(model) && cachedWasmUrls.has(model.directDownloadUrl);
      if (webgpu || wasm) {
        results[model.id] = { webgpu, wasm };
      }
    })
  );

  return results;
}

async function loadWebLLMEngineByModel(
  model: GlobalOfflineModel,
  onProgress: (progress: number, text: string) => void
): Promise<MLCEngineInterface> {
  if (!model.webGpuModelId) {
    throw new Error(`${model.name} does not have a WebGPU build.`);
  }
  const hasWebGpu = await detectWebGPUSupport();
  if (!hasWebGpu) {
    throw new Error("WebGPU GPU adapter is unavailable on this device.");
  }

  await unloadLoadedWllama();

  const existing = loadedWebLLMEngines.get(model.webGpuModelId);
  if (existing) {
    onProgress(1, "WebGPU model ready in memory");
    return existing;
  }

  await unloadLoadedWebLLMEngines();

  const engine = await CreateMLCEngine(model.webGpuModelId, {
    initProgressCallback: (report) => {
      onProgress(report.progress ?? 0, report.text ?? "Downloading WebGPU weights...");
    },
  });
  loadedWebLLMEngines.set(model.webGpuModelId, engine);
  return engine;
}

async function loadWasmEngineByModel(
  model: GlobalOfflineModel,
  onProgress: (progress: number, text: string) => void
): Promise<Wllama> {
  if (!isWasmRunnableModel(model)) {
    throw new Error(
      `${model.name} (${model.sizeDisplay}) exceeds browser WASM memory limits. Use a <= 2.4 GB model in-app or download the GGUF for native desktop llama.cpp.`
    );
  }

  await unloadLoadedWebLLMEngines();

  const cacheKey = `wasm:${model.id}`;
  if (loadedWllamaInstance && loadedWllamaKey === cacheKey && loadedWllamaInstance.isModelLoaded()) {
    onProgress(1, "GGUF WASM model ready in memory");
    return loadedWllamaInstance;
  }

  await unloadLoadedWllama();

  onProgress(0.05, "Checking local GGUF cache...");
  const existingModels = await wllamaModelManager.getModels();
  let cachedEntry = existingModels.find(
    (m) => m.url === model.directDownloadUrl && m.validate() === ModelValidationStatus.VALID
  );

  if (!cachedEntry) {
    onProgress(0.08, `Downloading ${model.name} (${model.sizeDisplay})...`);
    cachedEntry = await wllamaModelManager.downloadModel(model.directDownloadUrl, {
      progressCallback: ({ loaded, total }) => {
        const ratio = total > 0 ? loaded / total : 0.1;
        const pct = Math.min(0.95, Math.max(0.08, ratio * 0.9));
        onProgress(pct, `Downloading GGUF (${Math.round(ratio * 100)}%)...`);
      },
    });
  }

  onProgress(0.96, "Initializing offline llama.cpp WASM runtime...");
  const wllama = createWllamaInstance();
  try {
    await wllama.loadModel(cachedEntry, { n_ctx: 2048 });
  } catch (err) {
    // Retry with compat disabled if offline blocked compat lookup
    wllama.setCompat(null);
    await wllama.loadModel(cachedEntry, { n_ctx: 2048 });
    if (err instanceof Error && !wllama.isModelLoaded()) {
      throw err;
    }
  }

  loadedWllamaInstance = wllama;
  loadedWllamaKey = cacheKey;
  onProgress(1, "Model ready offline");
  return wllama;
}

async function loadVaultEngineById(
  vaultId: string,
  onProgress: (progress: number, text: string) => void
): Promise<Wllama> {
  await unloadLoadedWebLLMEngines();

  const cacheKey = `vault:${vaultId}`;
  if (loadedWllamaInstance && loadedWllamaKey === cacheKey && loadedWllamaInstance.isModelLoaded()) {
    onProgress(1, "Local GGUF vault model ready in memory");
    return loadedWllamaInstance;
  }

  await unloadLoadedWllama();

  const stored = await getLocalVaultModelEntry(vaultId);
  if (!stored || !stored.blob) {
    throw new Error(
      "Model file binary is missing from device storage. Re-import the .gguf file in Device Storage."
    );
  }
  if (!stored.fileName.toLowerCase().endsWith(".gguf")) {
    throw new Error(
      `${stored.fileName} (${stored.format}) is stored in your vault, but in-app execution supports .gguf models.`
    );
  }
  if (stored.sizeBytes > MAX_WASM_MODEL_BYTES) {
    throw new Error(
      `${stored.name} exceeds the 2.5 GB in-browser WASM memory limit. Use a 360M–3B Q4_K_M .gguf file for mobile/browser execution.`
    );
  }

  onProgress(0.85, `Loading ${stored.name} from device storage...`);
  const wllama = createWllamaInstance();
  wllama.setCompat(null);
  await wllama.loadModel([stored.blob], { n_ctx: 2048 });

  loadedWllamaInstance = wllama;
  loadedWllamaKey = cacheKey;
  onProgress(1, "Local vault GGUF ready offline");
  return wllama;
}

export async function downloadOfflineModel(
  model: GlobalOfflineModel,
  onProgress: (progress: number, text: string) => void,
  preferredBackend?: EngineBackend
): Promise<ActiveOfflineEngine> {
  const hasWebGpu = await detectWebGPUSupport();

  if (preferredBackend === "webgpu" || (preferredBackend !== "wasm" && hasWebGpu && model.webGpuModelId)) {
    try {
      await loadWebLLMEngineByModel(model, onProgress);
      return { modelId: model.id, label: model.name, backend: "webgpu" };
    } catch (webgpuErr) {
      if (!isWasmRunnableModel(model)) {
        throw webgpuErr;
      }
      onProgress(0.02, "Switching to universal CPU/WASM GGUF engine...");
    }
  }

  if (isWasmRunnableModel(model)) {
    await loadWasmEngineByModel(model, onProgress);
    return { modelId: model.id, label: model.name, backend: "wasm" };
  }

  throw new Error(
    `${model.name} (${model.sizeDisplay}) is too large for browser/APK memory. Download a 360M–3B model or use the Direct GGUF Link for desktop.`
  );
}

export async function removeCachedOfflineModel(model: GlobalOfflineModel): Promise<void> {
  if (model.webGpuModelId) {
    const existing = loadedWebLLMEngines.get(model.webGpuModelId);
    if (existing) {
      try {
        await existing.unload();
      } catch {
        // Ignore unload error
      }
      loadedWebLLMEngines.delete(model.webGpuModelId);
    }
    try {
      await deleteModelAllInfoInCache(model.webGpuModelId);
    } catch {
      // Ignore WebLLM cache clear error if unavailable
    }
  }

  if (loadedWllamaKey === `wasm:${model.id}`) {
    await unloadLoadedWllama();
  }

  try {
    const models = await wllamaModelManager.getModels({ includeInvalid: true });
    for (const entry of models) {
      if (entry.url === model.directDownloadUrl) {
        await entry.remove();
      }
    }
  } catch {
    // Ignore cache clear error
  }
}

export async function streamOfflineChat(
  activeEngine: ActiveOfflineEngine,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  onDelta: (text: string) => void,
  onProgress: (progress: number, text: string) => void,
  signal?: AbortSignal,
  customSystemPrompt?: string
): Promise<void> {
  const systemContent =
    customSystemPrompt?.trim() ||
    "You are OMARVIO Offline Ai running 100% offline on the user's device. Respond clearly and accurately in the exact language the user writes in.";

  if (activeEngine.backend === "webgpu") {
    const model = GLOBAL_OFFLINE_MODELS.find(
      (m) => m.id === activeEngine.modelId || m.webGpuModelId === activeEngine.modelId
    );
    if (model?.webGpuModelId) {
      try {
        const engine = await loadWebLLMEngineByModel(model, onProgress);
        const chunks = await engine.chat.completions.create({
          messages: [
            { role: "system", content: systemContent },
            ...messages.map((m) => ({ role: m.role, content: m.content })),
          ],
          stream: true,
        });

        for await (const chunk of chunks) {
          if (signal?.aborted) break;
          const delta = chunk.choices?.[0]?.delta?.content;
          if (delta) {
            onDelta(delta);
          }
        }
        return;
      } catch (err) {
        if (!isWasmRunnableModel(model)) {
          throw err;
        }
      }
    }
  }

  let wllama: Wllama;
  if (activeEngine.backend === "vault") {
    wllama = await loadVaultEngineById(activeEngine.modelId, onProgress);
  } else {
    const model = GLOBAL_OFFLINE_MODELS.find(
      (m) => m.id === activeEngine.modelId || m.webGpuModelId === activeEngine.modelId
    );
    if (!model) {
      throw new Error("Selected offline model was not found in catalog.");
    }
    wllama = await loadWasmEngineByModel(model, onProgress);
  }

  const chatMessages: WllamaChatMessage[] = [
    { role: "system", content: systemContent },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const stream = await wllama.createChatCompletion({
    messages: chatMessages,
    stream: true,
    abortSignal: signal,
    max_tokens: 1024,
    temperature: 0.7,
  });

  for await (const chunk of stream) {
    if (signal?.aborted) break;
    const delta = chunk.choices?.[0]?.delta?.content;
    if (delta) {
      onDelta(delta);
    }
  }
}

export async function generateOfflineIdeCode(
  activeEngine: ActiveOfflineEngine,
  prompt: string,
  target: "web" | "android",
  files: Array<{ path: string; content: string }>
): Promise<{ summary: string; files: Array<{ path: string; content: string }> }> {
  const contextSnippet = files
    .slice(0, 6)
    .map((f) => `--- ${f.path} ---\n${f.content.slice(0, 1500)}`)
    .join("\n\n");

  const systemPrompt = `You are OMARVIO Offline Ai Studio. Output valid JSON ONLY matching {"summary":"...","files":[{"path":"index.html","content":"..."}]}. Target: ${target}.`;
  const userPrompt = `Current files:\n${contextSnippet}\n\nRequest: ${prompt}\n\nReturn JSON with updated files:`;

  let raw = "{}";

  if (activeEngine.backend === "webgpu") {
    const model = GLOBAL_OFFLINE_MODELS.find(
      (m) => m.id === activeEngine.modelId || m.webGpuModelId === activeEngine.modelId
    );
    if (model?.webGpuModelId) {
      const engine = await loadWebLLMEngineByModel(model, () => {});
      const completion = await engine.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        stream: false,
      });
      raw = completion.choices?.[0]?.message?.content ?? "{}";
    }
  } else {
    const wllama =
      activeEngine.backend === "vault"
        ? await loadVaultEngineById(activeEngine.modelId, () => {})
        : await (() => {
            const model = GLOBAL_OFFLINE_MODELS.find(
              (m) => m.id === activeEngine.modelId || m.webGpuModelId === activeEngine.modelId
            );
            if (!model) {
              throw new Error("Selected offline model was not found in catalog.");
            }
            return loadWasmEngineByModel(model, () => {});
          })();

    const completion = await wllama.createChatCompletion({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      stream: false,
      max_tokens: 1536,
      temperature: 0.2,
    });
    raw = completion.choices?.[0]?.message?.content ?? "{}";
  }

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Offline model did not return structured file JSON. Try refining your prompt.");
  }
  const parsed = JSON.parse(jsonMatch[0]) as {
    summary?: string;
    files?: Array<{ path: string; content: string }>;
  };
  return {
    summary: parsed.summary || "Updated project files offline.",
    files: Array.isArray(parsed.files) ? parsed.files : [],
  };
}

// IndexedDB persistence for local phone/desktop model files (.gguf, .onnx, .tflite, .bin, .safetensors)
const DB_NAME = "omarvio_local_model_vault";
const DB_VERSION = 2;
const STORE_NAME = "local_models";

interface StoredVaultRecord extends LocalVaultModel {
  blob?: Blob;
}

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getLocalVaultModelEntry(id: string): Promise<StoredVaultRecord | undefined> {
  const db = await openVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result as StoredVaultRecord | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function listLocalVaultModels(): Promise<LocalVaultModel[]> {
  try {
    const db = await openVaultDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as StoredVaultRecord[]) || [];
        resolve(
          rows.map(({ blob, ...meta }) => ({
            ...meta,
            hasBlob: Boolean(blob),
          }))
        );
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function addLocalVaultModel(file: File): Promise<LocalVaultModel> {
  const ext = file.name.split(".").pop()?.toUpperCase() || "MODEL";
  const record: StoredVaultRecord = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name.replace(/\.[^.]+$/, ""),
    fileName: file.name,
    format: ext,
    sizeBytes: file.size,
    addedAt: Date.now(),
    blob: file,
    hasBlob: true,
  };

  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const { blob: _ignored, ...meta } = record;
  return meta;
}

export async function removeLocalVaultModel(id: string): Promise<void> {
  if (loadedWllamaKey === `vault:${id}`) {
    await unloadLoadedWllama();
  }
  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
