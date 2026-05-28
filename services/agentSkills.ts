/**
 * Veris Agent Skill Registry
 * Defines all actionable tools available to the system.
 */

/**
 * Veris Agent Skill Registry
 * Defines all actionable tools available to the system.
 */

export enum SkillCategory {
  HARDWARE = "HARDWARE",
  FILES = "FILES",
  MEMORY = "MEMORY",
  MODEL = "MODEL",
  SECURITY = "SECURITY",
  ANDROID = "ANDROID",
  WEB = "WEB",
  VISION = "VISION"
}

export interface SkillDefinition {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  parameters: Record<string, string>;
  localOnly: boolean;
  requiresApproval: boolean;
  enabledByDefault: boolean;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "BLOCKED";
}

export const VERIS_SKILLS: SkillDefinition[] = [
  {
    id: "local_llm_generate",
    name: "Local LLM Generate",
    category: SkillCategory.MODEL,
    description: "Generate a response using an installed local GGUF model.",
    parameters: { prompt: "string", modelId: "string" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: true,
    riskLevel: "LOW"
  },
  {
    id: "model_import_gguf",
    name: "Import GGUF Model",
    category: SkillCategory.MODEL,
    description: "Import a GGUF model into the Veris local model folder.",
    parameters: { sourceUri: "string" },
    localOnly: true,
    requiresApproval: true,
    enabledByDefault: true,
    riskLevel: "MEDIUM"
  },
  {
    id: "memory_write",
    name: "Write Local Memory",
    category: SkillCategory.MEMORY,
    description: "Save a fact or conversation summary locally.",
    parameters: { content: "string", tags: "string" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: true,
    riskLevel: "LOW"
  },
  {
    id: "memory_search",
    name: "Search Local Memory",
    category: SkillCategory.MEMORY,
    description: "Search local Veris memory files.",
    parameters: { query: "string" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: true,
    riskLevel: "LOW"
  },
  {
    id: "file_list",
    name: "List Local Files",
    category: SkillCategory.FILES,
    description: "List files inside approved Veris folders.",
    parameters: { path: "string" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: true,
    riskLevel: "LOW"
  },
  {
    id: "file_read",
    name: "Read Local File",
    category: SkillCategory.FILES,
    description: "Read files from approved Veris folders.",
    parameters: { path: "string" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: true,
    riskLevel: "LOW"
  },
  {
    id: "file_write",
    name: "Write Local File",
    category: SkillCategory.FILES,
    description: "Write files into approved Veris folders.",
    parameters: { path: "string", content: "string" },
    localOnly: true,
    requiresApproval: true,
    enabledByDefault: true,
    riskLevel: "MEDIUM"
  },
  {
    id: "privacy_scrub",
    name: "Privacy Scrub",
    category: SkillCategory.SECURITY,
    description: "Scan text for secrets, API keys, phone numbers, emails, and private data before external use.",
    parameters: { text: "string" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: true,
    riskLevel: "LOW"
  },
  {
    id: "android_open_app",
    name: "Open Android App",
    category: SkillCategory.ANDROID,
    description: "Open another Android app by package name.",
    parameters: { packageName: "string" },
    localOnly: true,
    requiresApproval: true,
    enabledByDefault: false,
    riskLevel: "MEDIUM"
  },
  {
    id: "toggle_flashlight",
    name: "Toggle Flashlight",
    category: SkillCategory.HARDWARE,
    description: "Turn the flashlight on or off.",
    parameters: { state: "boolean" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: true,
    riskLevel: "LOW"
  },
  {
    id: "vision_analyze_image",
    name: "Analyze Local Image",
    category: SkillCategory.VISION,
    description: "Analyze an image locally when a local vision model is available.",
    parameters: { imagePath: "string", task: "string" },
    localOnly: true,
    requiresApproval: false,
    enabledByDefault: false,
    riskLevel: "LOW"
  },
  {
    id: "web_search",
    name: "Web Search",
    category: SkillCategory.WEB,
    description: "Search the web only when online mode is enabled.",
    parameters: { query: "string" },
    localOnly: false,
    requiresApproval: true,
    enabledByDefault: false,
    riskLevel: "MEDIUM"
  }
];
