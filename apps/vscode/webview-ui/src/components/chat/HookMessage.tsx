import type { AbCodeMessage } from "@shared/ExtensionMessage";
import { EmptyRequest } from "@shared/proto/ab-code/common";
import { memo, useMemo, useState } from "react";
import { TaskServiceClient } from "@/services/grpc-client";
import { CHAT_ROW_EXPANDED_BG_COLOR } from "../common/CodeBlock";
import { HOOK_OUTPUT_STRING } from "./constants";

const normalColor = "var(--vscode-foreground)";
const errorColor = "var(--vscode-errorForeground)";
const successColor = "var(--vscode-charts-green)";
const completedColor = "var(--vscode-descriptionForeground)";

/**
 * Determines if a hook message should be expanded by default.
 *
 * Expansion logic:
 * - Historical messages (>5 seconds old): Always collapsed for better UX
 * - Fresh failed/cancelled hooks: Expanded to show error details
 * - Fresh successful hooks: Collapsed to minimize clutter
 * - Running hooks: Not applicable (handled separately)
 *
 * @param message The message containing timestamp information
 * @param metadata The hook metadata containing status
 * @returns true if the hook output should be expanded by default
 */
function shouldExpandHookByDefault(
	message: AbCodeMessage,
	metadata: HookMetadata,
): boolean {
	// Always collapse historical messages (>5 seconds old) for better UX
	const isHistorical = message.ts && Date.now() - message.ts > 5000;
	if (isHistorical) {
		return false;
	}

	// Expand fresh failed/cancelled hooks to show error details
	return metadata.status === "failed" || metadata.status === "cancelled";
}

interface HookMessageProps {
	message: AbCodeMessage;
	// CommandOutput component - we'll import and use it here
	CommandOutput: React.ComponentType<{
		output: string;
		isOutputFullyExpanded: boolean;
		onToggle: () => void;
		isContainerExpanded: boolean;
	}>;
}

interface HookMetadata {
	hookName: string;
	toolName?: string;
	status: string;
	exitCode?: number;
	hasJsonResponse?: boolean;
	pendingToolInfo?: {
		tool: string;
		path?: string;
		command?: string;
		content?: string;
		diff?: string;
		regex?: string;
		url?: string;
		mcpTool?: string;
		mcpServer?: string;
		resourceUri?: string;
	};
	error?: {
		type: "timeout" | "validation" | "execution" | "cancellation";
		message: string;
		details?: string;
		scriptPath?: string;
	};
}
