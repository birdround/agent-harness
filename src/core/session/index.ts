import type OpenAI from "openai";

export class Session {
  messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

  constructor(systemPrompt: string) {
    this.messages.push({ role: "system", content: systemPrompt });
  }

  add(msg: OpenAI.Chat.ChatCompletionMessageParam) {
    this.messages.push(msg);
  }
}
