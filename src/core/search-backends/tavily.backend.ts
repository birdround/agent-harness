import "dotenv/config";
import type { SearchBackend, SearchResponse } from "./types.js";

export class TavilyBackend implements SearchBackend {
  public readonly name = "tavily";

  async search(query: string, maxResults = 5): Promise<SearchResponse> {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) throw new Error("未配置 TAVILY_API_KEY");

    const resp = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: maxResults,
        search_depth: "basic",
        include_answer: true,
      }),
    });

    if (!resp.ok) {
      throw new Error(`Tavily搜索失败: ${resp.status} ${resp.statusText}`);
    }

    const data = await resp.json();
    return {
      query,
      answer: data.answer,
      results: data.results.map((item: any) => ({
        title: item.title,
        url: item.url,
        content: item.content,
      })),
    };
  }
}
