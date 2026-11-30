import "dotenv/config";
import React, { useState, useEffect, useRef } from "react";
import { render, Box, Text } from "ink";
import { TextInput } from "@inkjs/ui";
import { Llm } from "./core/llm/index.js";
import { Agent } from "./core/agent/index.js";

interface ChatMessage {
  role: "user" | "assistant" | "tool" | "system";
  content: string;
  toolName?: string;
  duration?: number;
}

// ========== 文本格式化：处理表格、换行、加粗 ==========
function formatContent(text: string): string[] {
  // 1. 把 Markdown 表格转换成纯文本条目，规避对齐问题
  const lines = text.split("\n");
  const result: string[] = [];
  let inTable = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // 跳过分隔线（|---|---|）
    if (/^\|[-:| ]+\|$/.test(trimmed)) {
      continue;
    }

    // 处理表格行
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const cells = trimmed.slice(1, -1).split("|").map((s) => s.trim());
      if (!inTable) {
        result.push("");
        inTable = true;
      }
      // 表头和内容都转成「键: 值」的单行格式
      result.push("· " + cells.join(" ｜ "));
      continue;
    }

    inTable = false;

    // 处理普通列表
    if (/^[-*] /.test(trimmed)) {
      result.push("· " + trimmed.slice(2));
      continue;
    }

    // 处理有序列表
    if (/^\d+\. /.test(trimmed)) {
      result.push(trimmed);
      continue;
    }

    // 普通段落直接保留
    if (trimmed) {
      result.push(trimmed);
    } else if (result.length > 0 && result[result.length - 1] !== "") {
      result.push("");
    }
  }

  // 去掉首尾空行
  while (result[0] === "") result.shift();
  while (result[result.length - 1] === "") result.pop();
  return result;
}

// 加粗文本渲染
function renderBoldText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <Text key={i} bold color="white">
          {part.slice(2, -2)}
        </Text>
      );
    }
    return <Text key={i}>{part}</Text>;
  });
}

// 加载动画帧
const spinnerFrames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "system",
      content: "欢迎使用 agent-harness 联网搜索助手，输入问题回车发送，按 Ctrl+C 退出",
    },
  ]);
  const [processing, setProcessing] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const agentRef = useRef<Agent | null>(null);
  const modelName = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";

  // 加载动画
  useEffect(() => {
    if (!processing) return;
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % spinnerFrames.length);
    }, 80);
    return () => clearInterval(timer);
  }, [processing]);

  useEffect(() => {
    const llm = new Llm({
      apiKey: process.env.DEEPSEEK_API_KEY ?? "",
      baseURL: process.env.DEEPSEEK_BASE_URL,
      model: process.env.DEEPSEEK_MODEL,
    });
    agentRef.current = new Agent({ llm, preset: "websearch" });
  }, []);

  const handleSubmit = async (input: string) => {
    if (!input.trim() || processing || !agentRef.current) return;

    setMessages((prev) => [...prev, { role: "user", content: input }]);
    setProcessing(true);

    try {
      const answer = await agentRef.current.ask(
        input,
        (name, args, result, duration) => {
          setMessages((prev) => [
            ...prev,
            {
              role: "tool",
              toolName: name,
              content: JSON.stringify(args),
              duration,
            },
          ]);
        }
      );

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: answer },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "**错误**：" + (err as Error).message },
      ]);
    } finally {
      setProcessing(false);
    }
  };

  const userRoundCount = messages.filter((m) => m.role === "user").length;
  const statusText = processing
    ? "处理中 · 预设: websearch · 模型: " + modelName
    : "就绪 · 预设: websearch · 模型: " + modelName;

  return (
    <Box flexDirection="column" height="100%">
      {/* 标题栏 */}
      <Box
        paddingX={2}
        paddingY={1}
        borderStyle="round"
        borderColor="cyan"
        marginBottom={1}
      >
        <Box flexDirection="column">
          <Text bold color="cyan">
            ═══  agent-harness  ═══
          </Text>
          <Text dimColor>
            DeepSeek Web Search Agent · v1.1.0
          </Text>
        </Box>
      </Box>

      {/* 对话历史区 */}
      <Box flexDirection="column" flexGrow={1} paddingX={1} marginBottom={1}>
        {messages.map((msg, i) => (
          <Box key={i} marginY={1} flexDirection="column">
            {msg.role === "system" && (
              <Box justifyContent="center">
                <Text dimColor italic>
                  {msg.content}
                </Text>
              </Box>
            )}

            {msg.role === "user" && (
              <Box justifyContent="flex-end">
                <Box
                  paddingX={2}
                  paddingY={1}
                  borderStyle="round"
                  borderColor="blue"
                  width={60}
                >
                  <Text color="white" bold wrap="wrap">
                    {msg.content}
                  </Text>
                </Box>
              </Box>
            )}

            {msg.role === "tool" && (
              <Box
                paddingX={2}
                paddingY={1}
                borderStyle="round"
                borderColor="yellow"
                width={80}
              >
                <Text color="yellow" bold>
                  🔧 {msg.toolName} · {msg.duration}ms
                </Text>
                <Text dimColor wrap="wrap">{msg.content}</Text>
              </Box>
            )}

            {msg.role === "assistant" && (
              <Box
                paddingX={2}
                paddingY={1}
                borderStyle="round"
                borderColor="green"
                width={80}
              >
                <Text color="green" bold>● 助手回复</Text>
                <Box marginTop={1} flexDirection="column">
                  {formatContent(msg.content).map((line, idx) => (
                    <Text key={idx} wrap="wrap">
                      {renderBoldText(line)}
                    </Text>
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        ))}
      </Box>

      {/* 加载状态 */}
      {processing && (
        <Box paddingX={2} marginBottom={1}>
          <Text color="cyan">
            {spinnerFrames[frameIndex]} 思考中，正在调用工具...
          </Text>
        </Box>
      )}

      {/* 分隔线 */}
      <Box>
        <Text dimColor>
          ════════════════════════════════════════════════════════════
        </Text>
      </Box>

      {/* 输入框 */}
      <Box paddingX={1} paddingY={1}>
        <TextInput
          placeholder={processing ? "思考中，请稍候..." : "输入问题，回车发送"}
          onSubmit={handleSubmit}
          isDisabled={processing}
        />
      </Box>

      {/* 状态栏 */}
      <Box paddingX={2} paddingY={1} justifyContent="space-between">
        <Text dimColor>{statusText}</Text>
        <Text dimColor>轮次: {userRoundCount} · 工具: 3</Text>
      </Box>
    </Box>
  );
}

render(<App />);

