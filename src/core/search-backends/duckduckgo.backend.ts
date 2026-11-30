import { search } from "duck-duck-scrape";
import type { SearchBackend, SearchResponse } from "./types.js";

export class DuckDuckGoBackend implements SearchBackend {
  public readonly name = "duckduckgo";

  async search(query: string, maxResults = 5): Promise<SearchResponse> {
    try {
      const res = await search(query, { safeSearch: -1 as any });
      const results = res.results.slice(0, maxResults).map((item) => ({
        title: item.title,
        url: item.url,
        content: item.description,
      }));

      return {
        query,
        results,
        answer: undefined,
      };
    } catch (err) {
      throw new Error(`DuckDuckGo搜索失败: ${(err as Error).message}`);
    }
  }
}
