import * as fs from "node:fs";
import * as path from "node:path";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerTree(server: McpServer) {
  server.registerTool(
    "tree",
    {
      title: "Display Directory Tree",
      description: "Displays the file and directory structure in a tree format.",
      inputSchema: {
        directoryPath: z.string().describe("The absolute path to the directory to display."),
        maxDepth: z.number().optional().describe("The maximum depth to display."),
      },
    },
    async ({ directoryPath, maxDepth }) => {
      try {
        const tree = generateTree(directoryPath, 0, maxDepth ?? Infinity);
        return {
          content: [
            {
              type: "text",
              text: tree,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error generating tree: ${error}`,
            },
          ],
        };
      }
    },
  );
}

function generateTree(directoryPath: string, depth: number, maxDepth: number): string {
  if (depth > maxDepth) {
    return "";
  }

  let tree = "";
  const files = fs.readdirSync(directoryPath);

  for (let i = 0; i < files.length; i++) {
    const fileName = files[i];
    const filePath = path.join(directoryPath, fileName);
    const stats = fs.statSync(filePath);
    const isLast = i === files.length - 1;
    const prefix = "  ".repeat(depth) + (isLast ? "└── " : "├── ");

    tree += `${prefix}${fileName}\n`;

    if (stats.isDirectory()) {
      tree += generateTree(filePath, depth + 1, maxDepth);
    }
  }

  return tree;
}
