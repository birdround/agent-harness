# agent-harness

基于 DeepSeek 的多后端联网搜索 Agent，提供终端 TUI 交互界面。

## 功能特性
- ✅ **web-search 联网搜索**：支持 Tavily、DuckDuckGo 多搜索后端，可动态切换
- ✅ **web-fetch 网页抓取**：自动提取正文、去除 HTML 标签与冗余内容
- ✅ **Agent 执行循环**：多轮工具调用、自动推理、步数限制
- ✅ **TUI 终端交互界面**：气泡化消息、加载动画、工具耗时统计、状态展示
- ✅ **插件化预设系统**：可插拔式工具与预设配置
- ✅ **计算器工具**：支持基础数值计算

## 技术栈
- TypeScript + Node.js
- Ink + @inkjs/ui（终端 UI）
- Tavily / DuckDuckGo（多搜索后端）
- Cheerio（网页正文提取）
- DeepSeek API（大模型推理）

## 目录结构
