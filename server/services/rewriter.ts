/** Query Rewriting 模块 — TypeScript 版本 */

import { OpenAI } from "openai";

const REWRITE_SYSTEM_PROMPT = `你是一个飞书（Feishu/Lark）知识库检索查询改写专家。用户的当前提问可能依赖于对话历史中的上文，包含代词（它、这个、那个、其）、省略主语或延续性追问。你的任务是将当前问题改写为一句独立、完整、可直接用于向量检索的查询语句。

改写规则：
1. 代词消解：将"它 / 这个 / 那个 / 其 / 这些 / 那些"替换为对话历史中明确提到的实体名称
2. 主语补全：如果当前问题是追问且缺少主语，从对话历史中提取并补全
3. 如果当前问题本身已经完整、独立、不依赖上文，则保持原样不做改动
4. 保留用户原始问句中的核心动词和业务关键词
5. 改写后必须是自然的中文问句，不要过度形式化
6. 只输出改写后的一句话，不要有任何解释、前缀、后缀或引号包裹

多轮对话示例：
对话历史：
用户：如何开启飞书会议
助手：在飞书客户端中，打开日历，选择"新建会议"即可创建并开启会议。
当前问题：那么它的功能呢
改写结果：飞书会议有哪些功能

对话历史：
用户：怎么设置多维表格的权限
助手：进入多维表格后，点击右上角"设置"按钮，在权限页面中可以配置。
当前问题：这个怎么关闭
改写结果：多维表格权限设置如何关闭

无历史的完整问题示例：
当前问题：飞书视频会议如何录制
改写结果：飞书视频会议如何录制`;

const rewriterClient = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || "",
  baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
});

export async function rewriteQuery(
  query: string,
  history?: { role: string; content: string }[] | null
): Promise<string> {
  if (!process.env.DEEPSEEK_API_KEY) {
    console.warn("[Query Rewriting] 未配置 DEEPSEEK_API_KEY，使用原始 query");
    return query;
  }

  const messages: { role: "system" | "user"; content: string }[] = [
    { role: "system", content: REWRITE_SYSTEM_PROMPT },
  ];

  if (history && history.length > 0) {
    const recent = history.slice(-6);
    for (const msg of recent) {
      messages.push({ role: "user", content: msg.content });
    }
    messages.push({
      role: "user",
      content: `基于以上对话上下文，请改写当前问题为独立的检索语句：${query}`,
    });
  } else {
    messages.push({ role: "user", content: query });
  }

  try {
    const response = await rewriterClient.chat.completions.create({
      model: process.env.REWRITER_MODEL || "deepseek-chat",
      messages,
      temperature: 0.1,
      max_tokens: 256,
    });

    const content = response.choices[0]?.message.content;
    if (content && content.trim()) {
      let rewritten = content.trim();
      if (rewritten.startsWith('"') && rewritten.endsWith('"')) {
        rewritten = rewritten.slice(1, -1);
      }
      console.log("[Query Rewriting] 原始问题:", query);
      console.log("[Query Rewriting] 改写后检索词:", rewritten);
      return rewritten;
    }

    console.warn("[Query Rewriting] LLM 返回空内容，降级使用原始 query");
    return query;
  } catch (error) {
    console.warn(`[Query Rewriting] 改写请求失败 (${error})，降级使用原始 query`);
    return query;
  }
}
