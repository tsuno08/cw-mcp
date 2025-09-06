import { completable } from "@modelcontextprotocol/sdk/server/completable.js";
import { type McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerEcho(server: McpServer) {
  // 1. Resource with Metadata and Completions
  server.registerResource(
    "echo",
    new ResourceTemplate("echo://{message}", {
      list: undefined,
      complete: {
        message: (value) => {
          const suggestions = ["Hello World", "How are you?", "This is a test"];
          return suggestions.filter((s) => s.toLowerCase().startsWith(value.toLowerCase()));
        },
      },
    }),
    {
      title: "Echo Resource",
      description: "Echoes back messages as resources. Provides completion for the message.",
    },
    async (uri, { message }) => ({
      contents: [
        {
          uri: uri.href,
          text: `Resource echo: ${message}`,
        },
      ],
    }),
  );

  // 2. Tool
  server.registerTool(
    "echo",
    {
      title: "Echo Tool",
      description: "Echoes back the provided message",
      inputSchema: { message: z.string() },
    },
    async ({ message }) => ({
      content: [{ type: "text", text: `Tool echo: ${message}` }],
    }),
  );

  // 3. Prompt with Metadata and Completions
  server.registerPrompt(
    "echo",
    {
      title: "Echo Prompt",
      description: "Creates a prompt to process a message. Provides completion for the message.",
      argsSchema: {
        message: completable(z.string(), (value) => {
          const suggestions = ["Analyze this code", "Summarize this text", "Translate to Japanese"];
          return suggestions.filter((s) => s.toLowerCase().startsWith(value.toLowerCase()));
        }),
      },
    },
    ({ message }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Please process this message: ${message}`,
          },
        },
      ],
    }),
  );
}
