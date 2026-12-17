import { EmptyRequest } from "@shared/proto/ab-code/common";
import type { McpServers } from "@shared/proto/ab-code/mcp";
import { convertProtoMcpServersToMcpServers } from "@shared/proto-conversions/mcp/mcp-server-conversion";
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useClickAway, useWindowSize } from "react-use";
import PopupModalContainer from "@/components/common/PopupModalContainer";
import ServersToggleList from "@/components/mcp/configuration/tabs/installed/ServersToggleList";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { McpServiceClient } from "@/services/grpc-client";
