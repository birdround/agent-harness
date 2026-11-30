import OpenAI from "openai";

export interface LlmConfig {
  apiKey: string;
  baseURL?: string;
  model?: string;
}

export class Llm {
  private client: OpenAI;
  readonly model: string;

  constructor(cfg: LlmConfig) {
    this.client = new OpenAI({
      apiKey: cfg.apiKey,
      baseURL: cfg.baseURL ?? "https://api.deepseek.com",
    });
    this.model = cfg.model ?? "deepseek-chat";
  }

  async chat(params: {
    messages: OpenAI.Chat.ChatCompletionMessageParam[];
    tools?: OpenAI.Chat.ChatCompletionTool[];
  }): Promise<OpenAI.Chat.ChatCompletionMessage> {
    const resp = await this.client.chat.completions.create({
      model: this.model,
      messages: params.messages,
      tools: params.tools,
    });
    return resp.choices[0].message;
  }
}
