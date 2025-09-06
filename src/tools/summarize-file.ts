import * as fs from "node:fs";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerSummarizeFile(server: McpServer) {
  server.registerTool(
    "summarize-file",
    {
      title: "Summarize File",
      description: "Summarizes the content of a specified file.",
      inputSchema: {
        filePath: z.string().describe("The absolute path to the file to summarize."),
      },
    },
    async ({ filePath }) => {
      try {
        const text = fs.readFileSync(filePath, "utf-8");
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
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error reading file: ${error}`,
            },
          ],
        };
      }
    },
  );
}
