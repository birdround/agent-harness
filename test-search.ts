import { webSearchTool } from "./src/core/tools/web-search.js";

async function main() {
  console.log("开始测试搜索...");
  const result = await webSearchTool.run({ query: "2025年诺贝尔物理学奖得主", maxResults: 3 });
  console.log("搜索结果：");
  console.log(result);
}

main().catch(console.error);
