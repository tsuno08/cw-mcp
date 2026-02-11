import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { NotificationSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { registerEcho } from "./tools/echo.js";
import { registerInteractiveEcho } from "./tools/interactive-echo.js";
import { registerSummarize } from "./tools/summarize.js";
import { registerSummarizeFile } from "./tools/summarize-file.js";
import { registerTree } from "./tools/tree.js";
import { registerCloudWatch } from "./tools/cloudwatch.js";

const server = new McpServer({
  name: "mcp-example-server",
  version: "1.0.0",
});

// Register all tools
registerEcho(server);
registerInteractiveEcho(server);
registerSummarize(server);
registerSummarizeFile(server);
registerTree(server);
registerCloudWatch(server);


const main = async () => {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Roots Implementation
  server.server.oninitialized = async () => {
    console.log("Server initialized, checking for roots capability...");
    const clientCapabilities = server.server.getClientCapabilities();
    if (clientCapabilities?.roots) {
      console.log("Client supports roots. Listing roots...");
      try {
        const roots = await server.server.listRoots();
        console.log("Initial roots:", roots.roots);

        // Handle root changes
        server.server.setNotificationHandler(
          NotificationSchema.extend({
            method: z.literal("notifications/roots/list_changed"),
          }),
          async () => {
            console.log("Roots list changed. Re-listing roots...");
            const updatedRoots = await server.server.listRoots();
            console.log("Updated roots:", updatedRoots.roots);
          },
        );
      } catch (error) {
        console.error("Error listing roots:", error);
      }
    } else {
      console.log("Client does not support roots.");
    }
  };
};

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});