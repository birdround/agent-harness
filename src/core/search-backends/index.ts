import "dotenv/config";
import type { SearchBackend } from "./types.js";
import { TavilyBackend } from "./tavily.backend.js";
import { DuckDuckGoBackend } from "./duckduckgo.backend.js";

/** 后端注册表，新增后端只需在此注册 */
const backends: Record<string, new () => SearchBackend> = {
  tavily: TavilyBackend,
  duckduckgo: DuckDuckGoBackend,
};

/**
 * 获取搜索后端实例
 * 优先级：传入参数 > 环境变量 SEARCH_BACKEND > 默认 tavily
 */
export function getSearchBackend(name?: string): SearchBackend {
  const backendName = name ?? process.env.SEARCH_BACKEND ?? "tavily";
  const BackendClass = backends[backendName];
  if (!BackendClass) {
    throw new Error(
      `不支持的搜索后端: ${backendName}，可用后端: ${Object.keys(backends).join(", ")}`
    );
  }
  return new BackendClass();
}

export * from "./types.js";
