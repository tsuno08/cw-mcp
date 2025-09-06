import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerSummarize(server: McpServer) {
  server.registerTool(
    "summarize",
    {
      title: "Summarize Text",
      description: "Summarizes the provided text using the client's LLM.",
      inputSchema: {
        text: z.string().describe("Text to summarize"),
      },
    },
    async ({ text }) => {
      const response = await server.server.createMessage({
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please summarize the following text concisely:\n\n${text}`,
            },
          },
        ],
        maxTokens: 500,
      });

      return {
        content: [
          {
            type: "text",
            text: response.content.type === "text" ? response.content.text : "Unable to generate summary.",
          },
        ],
      };
    },
  );
}
