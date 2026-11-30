import type { Llm } from "../llm/index.js";
import { Session } from "../session/index.js";
import { runAgentLoop } from "../agent-loop/index.js";
import type { Tool } from "../tools/index.js";
import { getPreset, type Preset } from "../presets/index.js";

export interface AgentOptions {
  llm: Llm;
  tools?: Tool[];
  systemPrompt?: string;
  preset?: string;
}

export class Agent {
  private llm: Llm;
  private tools: Tool[] = [];
  private session!: Session;
  private currentPreset?: Preset;

  constructor(opts: AgentOptions) {
    this.llm = opts.llm;

    // 优先加载 preset：自动装配工具 + 系统提示词
    if (opts.preset) {
      const p = getPreset(opts.preset);
      if (!p) throw new Error(`未找到预设: ${opts.preset}`);
      this.currentPreset = p;
      this.tools = p.tools;
      this.session = new Session(p.systemPrompt);
      return;
    }

    // 兼容旧的手动配置方式
    this.tools = opts.tools ?? [];
    this.session = new Session(
      opts.systemPrompt ?? "你是一个可以调用工具完成任务的助手。"
    );
  }

  // 支持工具调用回调，供 TUI 实时显示
  async ask(
    userInput: string,
    onToolCall?: (name: string, args: any, result: string, duration: number) => void
  ): Promise<string> {
    this.session.add({ role: "user", content: userInput });
    return runAgentLoop({
      llm: this.llm,
      session: this.session,
      tools: this.tools,
      onToolCall,
    });
  }

  history() {
    return this.session.messages;
  }

  get presetName() {
    return this.currentPreset?.name;
  }
}
