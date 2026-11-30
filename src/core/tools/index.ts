import type OpenAI from "openai";

export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
  run: (args: any) => Promise<string> | string;
}

export function toLlmTools(tools: Tool[]): OpenAI.Chat.ChatCompletionTool[] {
  return tools.map((t) => ({
    type: "function",
    function: {
      name: t.name,
      description: t.description,
      parameters: t.parameters,
    },
  }));
}

// 计算器工具
export const calculatorTool: Tool = {
  name: "calculator",
  description: "计算数学表达式，仅支持数字与 + - * / ( )。",
  parameters: {
    type: "object",
    properties: {
      expression: { type: "string", description: "要计算的表达式" },
    },
    required: ["expression"],
  },
  run: ({ expression }) => {
    const safe = String(expression).replace(/[^0-9+\-*/().\s]/g, "");
    return String(Function(`"use strict"; return (${safe})`)());
  },
};

// 网页抓取工具
export const httpGetTool: Tool = {
  name: "http_get",
  description: "抓取指定 URL 的网页文本内容，用于信息提取。",
  parameters: {
    type: "object",
    properties: {
      url: { type: "string", description: "完整的 http/https 链接" },
    },
    required: ["url"],
  },
  run: async ({ url }) => {
    const resp = await fetch(String(url), { redirect: "follow" });
    const text = await resp.text();
    return `[status ${resp.status}, ${text.length} 字符]\n` + text.slice(0, 2000);
  },
};

// 网页搜索工具（新增）
export { webSearchTool } from "./web-search.js";
// 网页抓取工具（正文提取增强版）
export { webFetchTool } from "./web-fetch.js";

