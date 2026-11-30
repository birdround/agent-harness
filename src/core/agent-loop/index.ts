import type { Llm } from "../llm/index.js";
import { Session } from "../session/index.js";
import { toLlmTools, type Tool } from "../tools/index.js";

export interface LoopOptions {
  llm: Llm;
  session: Session;
  tools: Tool[];
  maxSteps?: number;
  onToolCall?: (name: string, args: any, result: string, duration: number) => void;
}

export async function runAgentLoop(opts: LoopOptions): Promise<string> {
  const { llm, session, tools } = opts;
  const maxSteps = opts.maxSteps ?? 10;
  const toolMap = new Map(tools.map((t) => [t.name, t]));

  for (let step = 0; step < maxSteps; step++) {
    const aiMsg = await llm.chat({
      messages: session.messages,
      tools: toLlmTools(tools),
    });

    session.add(aiMsg);

    if (!aiMsg.tool_calls || aiMsg.tool_calls.length === 0) {
      return aiMsg.content ?? "(空回复)";
    }

    for (const call of aiMsg.tool_calls) {
      if (call.type !== "function") continue;

      const name = call.function.name;
      const args = JSON.parse(call.function.arguments || "{}");
      const tool = toolMap.get(name);
      let result: string;
      let duration = 0;

      try {
        if (!tool) throw new Error(`未知工具: ${name}`);
        const startTime = Date.now();
        result = await tool.run(args);
        duration = Date.now() - startTime;
      } catch (err) {
        result = `工具执行出错: ${(err as Error).message}`;
      }

      // 回调携带执行耗时，供界面显示
      opts.onToolCall?.(name, args, result, duration);

      session.add({
        role: "tool",
        tool_call_id: call.id,
        content: result,
      });
    }
  }

  throw new Error(`达到最大步数 ${maxSteps}，仍未完成`);
}

