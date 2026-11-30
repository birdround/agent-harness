import { getSearchBackend, type SearchResponse } from "../search-backends/index.js";
import type { Tool } from "./index.js";

export const webSearchTool: Tool = {
  name: "web_search",
  description:
    "调用搜索引擎查询互联网实时信息、新闻、概念解释。当问题需要外部知识、最新信息或你不确定答案时使用。",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "要搜索的关键词或完整问题",
      },
      maxResults: {
        type: "number",
        description: "最多返回结果条数，默认5条",
      },
    },
    required: ["query"],
  },
  run: async ({ query, maxResults = 5 }) => {
    try {
      const backend = getSearchBackend();
      const data: SearchResponse = await backend.search(query, maxResults);
      const top = data.results.slice(0, maxResults);

      const formatted = top
        .map((item, i) => {
          return `[${i + 1}] ${item.title}\n链接: ${item.url}\n摘要: ${item.content}\n`;
        })
        .join("\n");

      return `搜索后端：${backend.name}\n搜索关键词：${query}\nAI摘要：${
        data.answer ?? "无"
      }\n共 ${top.length} 条结果：\n\n${formatted}`;
    } catch (err) {
      return `搜索失败：${(err as Error).message}`;
    }
  },
};

