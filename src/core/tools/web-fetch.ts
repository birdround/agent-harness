import type { Tool } from "./index.js";
import * as cheerio from "cheerio";

/**
 * 提取网页正文：自动移除导航、广告、页脚等冗余内容，返回纯净文本
 */
function extractMainContent(html: string): string {
  const $ = cheerio.load(html);

  // 移除无意义的干扰标签
  $("script, style, nav, footer, header, aside, iframe, noscript, svg").remove();

  // 优先从常见正文容器提取
  const mainSelectors = [
    "article",
    "main",
    ".article-content",
    ".post-content",
    "#content",
    ".content",
  ];

  let mainText = "";
  for (const selector of mainSelectors) {
    const el = $(selector);
    if (el.length > 0 && el.text().trim().length > 200) {
      mainText = el.text();
      break;
    }
  }

  // 未匹配到正文容器则取 body 全文
  if (!mainText) {
    mainText = $("body").text();
  }

  // 清理多余空行和空格
  return mainText
    .replace(/\n\s*\n\s*\n/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

export const webFetchTool: Tool = {
  name: "web_fetch",
  description:
    "抓取指定URL的网页内容，自动提取正文并去除HTML标签、广告、导航等冗余信息，返回纯净文本。用于深入了解搜索结果中某条链接的详细内容。",
  parameters: {
    type: "object",
    properties: {
      url: {
        type: "string",
        description: "要抓取的网页完整URL",
      },
      maxLength: {
        type: "number",
        description: "返回文本的最大长度，默认2000字符",
      },
    },
    required: ["url"],
  },
  run: async ({ url, maxLength = 2000 }) => {
    try {
      const resp = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
        redirect: "follow",
      });

      if (!resp.ok) {
        return `抓取失败：HTTP ${resp.status} ${resp.statusText}`;
      }

      const html = await resp.text();
      const $ = cheerio.load(html);
      const title = $("title").text() || "无标题";
      const content = extractMainContent(html);
      const truncated = content.slice(0, maxLength);

      return `网页标题：${title}\n正文摘要：\n${truncated}\n${
        content.length > maxLength
          ? `\n（内容已截断，原文共${content.length}字符）`
          : ""
      }`;
    } catch (err) {
      return `网页抓取失败：${(err as Error).message}`;
    }
  },
};
