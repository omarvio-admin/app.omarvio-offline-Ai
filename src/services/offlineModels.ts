import {
  CreateMLCEngine,
  deleteModelAllInfoInCache,
  hasModelInCache,
  type MLCEngineInterface,
} from "@mlc-ai/web-llm";
import type { GlobalOfflineModel, LocalVaultModel } from "../types/chat";

const IMG_LLAMA = "/src/assets/images/model_llama_family_1795815687821.jpg";
const IMG_QWEN = "/src/assets/images/model_qwen_family_1795815688478.jpg";
const IMG_DEEPSEEK = "/src/assets/images/model_deepseek_family_1795815689287.jpg";
const IMG_GEMMA = "/src/assets/images/model_gemma_family_1795815689353.jpg";
const IMG_MISTRAL = "/src/assets/images/model_mistral_family_1795815689914.jpg";
const IMG_PHI_SMOL = "/src/assets/images/model_phi_smol_family_1795815690603.jpg";

export const GLOBAL_OFFLINE_MODELS: GlobalOfflineModel[] = [
  // --- 3-4 GB RAM Phones (Compact MB scale) ---
  {
    id: "SmolLM2-360M-Instruct-q4f16_1-MLC",
    webGpuModelId: "SmolLM2-360M-Instruct-q4f16_1-MLC",
    name: "SmolLM2 360M Instruct",
    family: "Hugging Face SmolLM",
    params: "360M",
    sizeDisplay: "220 MB",
    sizeBytesApprox: 220 * 1024 * 1024,
    ramRequired: "3–4 GB RAM",
    deviceCompatibility: "Budget & 3–4 GB RAM Android Phones",
    tier: "phone-small",
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_PHI_SMOL,
    description: "Ultra-lightweight open-source model built for entry-level Android phones and instant offline browser chat.",
    directDownloadUrl: "https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct-GGUF/resolve/main/smollm2-360m-instruct-q4_k_m.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description: "Compact multilingual open-weight model supporting 29+ languages smoothly on low-memory phones.",
    directDownloadUrl: "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_LLAMA,
    description: "Classic 1.1B Llama-architecture offline model trained on 3 trillion tokens for fast mobile chat.",
    directDownloadUrl: "https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF/resolve/main/tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Llama 3.2 Community",
    imageUrl: IMG_LLAMA,
    description: "Meta's official mobile-tuned 1B model with strong summarization, instruction following, and tool logic.",
    directDownloadUrl: "https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description: "High-accuracy multilingual open-source model with strong reasoning and math in a 1.1 GB footprint.",
    directDownloadUrl: "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_QWEN,
    description: "Specialized offline coding assistant for HTML, TypeScript, Kotlin, and Android Studio XML.",
    directDownloadUrl: "https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/resolve/main/qwen2.5-coder-1.5b-instruct-q4_k_m.gguf",
    repoUrl: "https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF",
  },
  {
    id: "DeepSeek-R1-Distill-Qwen-1.5B-q4f16_1-MLC",
    webGpuModelId: "DeepSeek-R1-Distill-Qwen-1.5B-q4f16_1-MLC",
    name: "DeepSeek R1 Distill 1.5B",
    family: "DeepSeek",
    params: "1.5B",
    sizeDisplay: "1.1 GB",
    sizeBytesApprox: 1.1 * 1024 * 1024 * 1024,
    ramRequired: "6–8 GB RAM",
    deviceCompatibility: "6–8 GB RAM Phones & Laptops",
    tier: "phone-flagship",
    format: "MLC WebGPU · GGUF",
    license: "MIT",
    imageUrl: IMG_DEEPSEEK,
    description: "Chain-of-thought reasoning model distilled from DeepSeek-R1 under MIT license for mobile devices.",
    directDownloadUrl: "https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_PHI_SMOL,
    description: "Hugging Face's flagship on-device language model trained on 11T tokens for offline mobile workflows.",
    directDownloadUrl: "https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct-GGUF/resolve/main/smollm2-1.7b-instruct-q4_k_m.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Gemma Terms",
    imageUrl: IMG_GEMMA,
    description: "Open-weights Gemma 2 model distilled for clean prose, multilingual understanding, and fast mobile inference.",
    directDownloadUrl: "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "Llama 3.2 Community",
    imageUrl: IMG_LLAMA,
    description: "High-capability mobile & laptop model balancing strong coding, analysis, and multilingual fluency.",
    directDownloadUrl: "https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf",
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
    format: "MLC WebGPU · GGUF",
    license: "MIT",
    imageUrl: IMG_PHI_SMOL,
    description: "Microsoft's MIT-licensed 128K context reasoning model built for dense logic and code synthesis.",
    directDownloadUrl: "https://huggingface.co/bartowski/Phi-3.5-mini-instruct-GGUF/resolve/main/Phi-3.5-mini-instruct-Q4_K_M.gguf",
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
    deviceCompatibility: "12–16 GB RAM Phones / Laptops",
    tier: "laptop",
    format: "MLC WebGPU · GGUF",
    license: "Apache 2.0",
    imageUrl: IMG_MISTRAL,
    description: "Versatile 7B open-source model with extended vocabulary and native function calling.",
    directDownloadUrl: "https://huggingface.co/bartowski/Mistral-7B-Instruct-v0.3-GGUF/resolve/main/Mistral-7B-Instruct-v0.3-Q4_K_M.gguf",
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
    deviceCompatibility: "16 GB RAM Phones (Snapdragon 8 Elite) & PCs",
    tier: "laptop",
    format: "GGUF Q4_K_M",
    license: "Llama 3.1 Community",
    imageUrl: IMG_LLAMA,
    description: "Industry-standard 8B open-weight model supporting 128K context and strong multilingual generation.",
    directDownloadUrl: "https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF/resolve/main/Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf",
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
    description: "High-accuracy 7B model excelling at Bengali, English, structured JSON, and programming.",
    directDownloadUrl: "https://huggingface.co/Qwen/Qwen2.5-7B-Instruct-GGUF/resolve/main/qwen2.5-7b-instruct-q4_k_m-00001-of-00002.gguf",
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
    description: "Punchy 9B open-weights model competitive with much larger models on reasoning benchmarks.",
    directDownloadUrl: "https://huggingface.co/bartowski/gemma-2-9b-it-GGUF/resolve/main/gemma-2-9b-it-Q4_K_M.gguf",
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
    description: "Workstation-class open-source model for deep coding, architecture, and multilingual synthesis.",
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
    description: "Elite desktop reasoning model delivering step-by-step math and engineering proofs offline.",
    directDownloadUrl: "https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-32B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-32B-Q4_K_M.gguf",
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
    description: "Sparse Mixture-of-Experts architecture activating 12.9B parameters per token at high speed.",
    directDownloadUrl: "https://huggingface.co/TheBloke/Mixtral-8x7B-Instruct-v0.1-GGUF/resolve/main/mixtral-8x7b-instruct-v0.1.Q4_K_M.gguf",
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
    description: "70B flagship open-weight model matching much larger models in coding, prose, and instruction accuracy.",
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
    description: "Massive sparse Mixture-of-Experts flagship with 64K context and native multi-language coding.",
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
    description: "Dense 405-billion parameter open-weights frontier model approaching 1 Terabyte in full BF16 precision.",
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
    description: "Full 671B DeepSeek-R1 open-source reasoning model—over 1.34 Terabytes in full BF16 weights under MIT license.",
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
    description: "685-billion parameter general-purpose open-source MoE weights reaching 1.37 Terabytes in BF16.",
    directDownloadUrl: "https://huggingface.co/deepseek-ai/DeepSeek-V3/tree/main",
    repoUrl: "https://huggingface.co/deepseek-ai/DeepSeek-V3",
  },
];

export const WEBGPU_RUNNABLE_MODELS = GLOBAL_OFFLINE_MODELS.filter((m) =>
  Boolean(m.webGpuModelId)
);

export function isWebGPUSupported(): boolean {
  return typeof navigator !== "undefined" && "gpu" in navigator;
}

const loadedEngines = new Map<string, MLCEngineInterface>();

export async function checkCachedWebLLMModels(): Promise<Record<string, boolean>> {
  const results: Record<string, boolean> = {};
  await Promise.all(
    WEBGPU_RUNNABLE_MODELS.map(async (model) => {
      if (!model.webGpuModelId) return;
      try {
        results[model.webGpuModelId] = await hasModelInCache(model.webGpuModelId);
      } catch {
        results[model.webGpuModelId] = false;
      }
    })
  );
  return results;
}

export async function downloadOrLoadWebLLMModel(
  modelId: string,
  onProgress: (progress: number, text: string) => void
): Promise<MLCEngineInterface> {
  if (!isWebGPUSupported()) {
    throw new Error(
      "WebGPU is not available in this browser. Use Chrome/Edge 113+ on Android or Desktop for local WebGPU inference, or use the Direct Download Links for GGUF."
    );
  }

  const existing = loadedEngines.get(modelId);
  if (existing) {
    onProgress(1, "Model ready in memory");
    return existing;
  }

  const engine = await CreateMLCEngine(modelId, {
    initProgressCallback: (report) => {
      onProgress(report.progress ?? 0, report.text ?? "Downloading weights...");
    },
  });
  loadedEngines.set(modelId, engine);
  return engine;
}

export async function removeWebLLMModelFromCache(modelId: string): Promise<void> {
  const existing = loadedEngines.get(modelId);
  if (existing) {
    try {
      await existing.unload();
    } catch {
      // Ignore unload error
    }
    loadedEngines.delete(modelId);
  }
  await deleteModelAllInfoInCache(modelId);
}

export async function streamOfflineWebLLMChat(
  modelId: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  onDelta: (text: string) => void,
  onProgress: (progress: number, text: string) => void,
  signal?: AbortSignal,
  customSystemPrompt?: string
): Promise<void> {
  const engine = await downloadOrLoadWebLLMModel(modelId, onProgress);

  const systemContent =
    customSystemPrompt?.trim() ||
    "You are OMARVIO Offline Ai running 100% offline on the user's device. Respond clearly and accurately in the exact language the user writes in.";

  const chunks = await engine.chat.completions.create({
    messages: [
      {
        role: "system",
        content: systemContent,
      },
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
}

export async function generateOfflineIdeCode(
  modelId: string,
  prompt: string,
  target: "web" | "android",
  files: Array<{ path: string; content: string }>
): Promise<{ summary: string; files: Array<{ path: string; content: string }> }> {
  const engine = await downloadOrLoadWebLLMModel(modelId, () => {});
  const contextSnippet = files
    .slice(0, 6)
    .map((f) => `--- ${f.path} ---\n${f.content.slice(0, 1500)}`)
    .join("\n\n");

  const completion = await engine.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `You are OMARVIO Offline Ai Studio. Output valid JSON ONLY matching {"summary":"...","files":[{"path":"index.html","content":"..."}]}. Target: ${target}.`,
      },
      {
        role: "user",
        content: `Current files:\n${contextSnippet}\n\nRequest: ${prompt}\n\nReturn JSON with updated files:`,
      },
    ],
    stream: false,
  });

  const raw = completion.choices?.[0]?.message?.content ?? "{}";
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
const STORE_NAME = "local_models";

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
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

export async function listLocalVaultModels(): Promise<LocalVaultModel[]> {
  try {
    const db = await openVaultDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as LocalVaultModel[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function addLocalVaultModel(file: File): Promise<LocalVaultModel> {
  const ext = file.name.split(".").pop()?.toUpperCase() || "MODEL";
  const entry: LocalVaultModel = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name.replace(/\.[^.]+$/, ""),
    fileName: file.name,
    format: ext,
    sizeBytes: file.size,
    addedAt: Date.now(),
  };

  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return entry;
}

export async function removeLocalVaultModel(id: string): Promise<void> {
  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
