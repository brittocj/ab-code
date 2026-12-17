import type { McpTool } from "@shared/mcp";
import { ToggleToolAutoApproveRequest } from "@shared/proto/ab-code/mcp";
import { convertProtoMcpServersToMcpServers } from "@shared/proto-conversions/mcp/mcp-server-conversion";
import { VSCodeCheckbox } from "@vscode/webview-ui-toolkit/react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { McpServiceClient } from "@/services/grpc-client";

type McpToolRowProps = {
	tool: McpTool;
	serverName?: string;
};
