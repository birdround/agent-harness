import type { Tool } from "../tools/index.js";
import { calculatorTool, httpGetTool, webSearchTool, webFetchTool} from "../tools/index.js";

// 预设结构：名称 + 描述 + 工具集合 + 系统提示词
export interface Preset {
  name: string;
  description: string;
  tools: Tool[];
  systemPrompt: string;
}

// 预设注册中心（插件管理核心）
const presetRegistry = new Map<string, Preset>();

export function registerPreset(preset: Preset) {
  presetRegistry.set(preset.name, preset);
}

export function getPreset(name: string): Preset | undefined {
  return presetRegistry.get(name);
}

export function listPresets(): string[] {
  return Array.from(presetRegistry.keys());
}

// ========== 内置预设 ==========

// 预设1：基础版，仅计算器
registerPreset({
  name: "base",
  description: "基础预设，仅包含计算器工具",
  tools: [calculatorTool],
  systemPrompt: "你是一个可调用工具的助手，需要计算时使用计算器。",
});

// 预设2：网页搜索版（实验四核心）
registerPreset({
  name: "websearch",
  description: "联网搜索预设，支持网页搜索与内容抓取",
  tools: [webSearchTool, webFetchTool, httpGetTool, calculatorTool],
  systemPrompt:
    "你是一个严格的联网搜索助手。回答任何事实类问题前，必须先调用 web_search 工具进行搜索，再基于搜索结果给出答案。绝对禁止仅凭自身内置知识回答任何事实、新闻、实时信息类问题。即使你认为自己知道答案，也必须先调用搜索验证。",
});
