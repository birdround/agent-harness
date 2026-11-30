import "dotenv/config";
import { Llm } from "./core/llm/index.js";
import { Agent } from "./core/agent/index.js";
import { calculatorTool, httpGetTool } from "./core/tools/index.js";

async function main() {
  const llm = new Llm({
    apiKey: process.env.DEEPSEEK_API_KEY ?? "",
    baseURL: process.env.DEEPSEEK_BASE_URL,
    model: process.env.DEEPSEEK_MODEL,
  });

  const agent = new Agent({
    llm,
    tools: [calculatorTool, httpGetTool],
  });

  const question =
    process.argv.slice(2).join(" ") ||
    "帮我算一下 123*456 等于多少，然后用一句话告诉我 example.com 这个网站大概是干嘛的。";

  console.log("用户问：", question);
  console.log("------------------");
  const answer = await agent.ask(question);
  console.log("------------------");
  console.log("最终回答：\n" + answer);
}

main().catch((e) => {
  console.error("运行失败：", e);
  process.exit(1);
});
