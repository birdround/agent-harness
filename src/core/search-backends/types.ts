export interface SearchResultItem {
  title: string;
  url: string;
  content: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResultItem[];
  answer?: string;
}

/**
 * 统一搜索后端接口
 * 所有搜索源都必须实现此接口，保证上层工具无需关心具体后端
 */
export interface SearchBackend {
  /** 后端唯一名称 */
  readonly name: string;
  /** 执行搜索，返回统一格式结果 */
  search(query: string, maxResults?: number): Promise<SearchResponse>;
}
