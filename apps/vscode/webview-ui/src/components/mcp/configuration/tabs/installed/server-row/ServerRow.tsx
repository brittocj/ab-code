import { DEFAULT_MCP_TIMEOUT_SECONDS, type McpServer } from "@shared/mcp";
import { StringRequest } from "@shared/proto/ab-code/common";
import {
	type McpServers,
	ToggleMcpServerRequest,
	ToggleToolAutoApproveRequest,
	type UpdateMcpTimeoutRequest,
} from "@shared/proto/ab-code/mcp";
import { convertProtoMcpServersToMcpServers } from "@shared/proto-conversions/mcp/mcp-server-conversion";
import {
	VSCodeCheckbox,
	VSCodeDropdown,
	VSCodeOption,
	VSCodePanels,
	VSCodePanelTab,
	VSCodePanelView,
} from "@vscode/webview-ui-toolkit/react";
import { RefreshCcwIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { cn } from "@/lib/utils";
import { McpServiceClient } from "@/services/grpc-client";
import type { MarketplaceMcpMetadata } from "../ServersToggleList";
import McpPromptRow from "./McpPromptRow";
import McpResourceRow from "./McpResourceRow";
import McpToolRow, { SHOW_MCP_PER_TOOL_AUTO_APPROVE } from "./McpToolRow";
