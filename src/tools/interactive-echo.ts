import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerInteractiveEcho(server: McpServer) {
  server.registerTool(
    "interactive-echo",
    {
      title: "Interactive Echo",
      description: "Asks for a prefix via elicitation and then echoes a message.",
      inputSchema: { message: z.string() },
    },
    async ({ message }) => {
      const result = await server.server.elicitInput({
        message: "Please provide a prefix for the echo message.",
        requestedSchema: {
          type: "object",
          properties: {
            prefix: {
              type: "string",
              title: "Prefix",
              description: "The prefix to add to the message.",
            },
          },
          required: ["prefix"],
        },
      });

      if (result.action === "accept" && result.content?.prefix) {
        const prefix = result.content.prefix as string;
        return {
          content: [
            {
              type: "text",
              text: `${prefix}: ${message}`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: `Elicitation cancelled. Original message: ${message}`,
          },
        ],
      };
    },
  );
}
