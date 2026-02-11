import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CloudWatchLogsClient, DescribeLogGroupsCommand, FilterLogEventsCommand } from "@aws-sdk/client-cloudwatch-logs";

export function registerCloudWatch(server: McpServer) {
  // AWSクライアント初期化 (credentialsはenvから)
  const client = new CloudWatchLogsClient({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    },
  });

  // ロググループリストツール
  server.tool(
    "list_log_groups",
    {
      logGroupNamePrefix: z.string().optional().describe("ロググループ名のプレフィックス"),
      limit: z.number().optional().describe("最大数"),
    },
    async ({ logGroupNamePrefix, limit }) => {
      try {
        const command = new DescribeLogGroupsCommand({
          logGroupNamePrefix,
          limit,
        });
        const response = await client.send(command);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.logGroups, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [
            {
              type: "text",
              text: `Error: ${errorMsg}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ログイベントフィルタツール
  server.tool(
    "filter_log_events",
    {
      logGroupName: z.string().describe("ロググループ名"),
      logStreamName: z.string().optional().describe("ログストリーム名"),
      startTime: z.number().optional().describe("開始時間 (Unix timestamp)"),
      endTime: z.number().optional().describe("終了時間 (Unix timestamp)"),
      filterPattern: z.string().optional().describe("フィルターパターン"),
      limit: z.number().optional().describe("最大イベント数"),
    },
    async ({ logGroupName, logStreamName, startTime, endTime, filterPattern, limit }) => {
      try {
        const command = new FilterLogEventsCommand({
          logGroupName,
          logStreamNames: logStreamName ? [logStreamName] : undefined,
          startTime,
          endTime,
          filterPattern,
          limit,
        });
        const response = await client.send(command);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.events, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [
            {
              type: "text",
              text: `Error: ${errorMsg}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // メトリクスリストツール (CloudWatchメトリクス用、別クライアント)
  server.tool(
    "list_metrics",
    {
      namespace: z.string().optional().describe("ネームスペース"),
      metricName: z.string().optional().describe("メトリクス名"),
    },
    async ({ namespace, metricName }) => {
      try {
        const { ListMetricsCommand, CloudWatchClient } = await import("@aws-sdk/client-cloudwatch");
        const cwClient = new CloudWatchClient({
          region: process.env.AWS_REGION || "us-east-1",
          credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
          },
        });
        const command = new ListMetricsCommand({
          Namespace: namespace,
          MetricName: metricName,
        });
        const response = await cwClient.send(command);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(response.Metrics, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [
            {
              type: "text",
              text: `Error: ${errorMsg}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}