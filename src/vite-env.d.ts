/// <reference types="vite/client" />
interface Window {
  roadmind?: {
    getConfig: () => Promise<ModelConfig>;
    saveConfig: (v: ModelConfig) => Promise<ModelConfig>;
    getHistory: () => Promise<ChatSession[]>;
    saveHistory: (v: ChatSession[]) => Promise<ChatSession[]>;
    getLiveData: () => Promise<LiveData>;
    saveLiveData: (v: LiveData) => Promise<LiveData>;
    testConnection: (
      v: ModelConfig,
    ) => Promise<{ ok: boolean; message: string }>;
    listModels: (v: ModelConfig) => Promise<string[]>;
    chatStream: (
      v: { config: ModelConfig; messages: { role: string; content: string }[] },
      onChunk: (chunk: string) => void,
    ) => Promise<string>;
    cancel: () => void;
    setZoomFactor: (factor: number) => void;
    windowAction: (a: string) => void;
  };
}
interface ModelConfig {
  mode: "demo" | "ollama" | "openai";
  endpoint: string;
  model: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
  timeoutMs: number;
  systemPrompt: string;
  stream: boolean;
}
interface ChatSession {
  id: string;
  skill: string;
  title: string;
  messages: {
    role: "user" | "assistant";
    content: string;
    sources?: string[];
  }[];
  updatedAt: string;
  dataMode?: "demo" | "local";
}
interface LiveData {
  documentCount: number;
  coverage: number;
  activeEmployees: number;
  accuracy: number;
  trainingCompletion: number;
  savedHours: number;
  qaCount: number;
  departments: { name: string; users: number; rate: number }[];
  dailyTrend: { n: string; q: number; u: number }[];
  updatedAt: string;
}
