import { GeneratedMediaContent } from "@ab-code/ui";
import { COMMAND_OUTPUT_STRING } from "@shared/combineCommandSequences";
import {
	type AbCodeApiReqInfo,
	type AbCodeAskQuestion,
	type AbCodeAskUseMcpServer,
	type AbCodeMessage,
	type AbCodePlanModeResponse,
	type AbCodeSayTool,
	COMPLETION_RESULT_CHANGES_FLAG,
} from "@shared/ExtensionMessage";
import { BooleanRequest, StringRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import deepEqual from "fast-deep-equal";
import {
	BellIcon,
	ChevronDownIcon,
	ChevronRightIcon,
	CircleXIcon,
	FileCode2Icon,
	FilePlus2Icon,
	FoldVerticalIcon,
	ImageUpIcon,
	LightbulbIcon,
	Link2Icon,
	LoaderCircleIcon,
	PencilIcon,
	SearchIcon,
	SettingsIcon,
	SquareArrowOutUpRightIcon,
	SquareMinusIcon,
	TerminalIcon,
	TriangleAlertIcon,
} from "lucide-react";
import {
	type MouseEvent,
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useSize } from "react-use";
import { isOptionsAskActive } from "@/components/chat/chat-view/shared/buttonConfig";
import { canRestoreWorkspaceFromMessage } from "@/components/chat/chat-view/utils/messageUtils";
import { OptionsButtons } from "@/components/chat/OptionsButtons";
import { CloudProvisioningRow } from "@/components/cloud/CloudProvisioningRow";
import { WithCopyButton } from "@/components/common/CopyButton";
import Thumbnails from "@/components/common/Thumbnails";
import McpResponseDisplay from "@/components/mcp/chat-display/McpResponseDisplay";
import McpResourceRow from "@/components/mcp/configuration/tabs/installed/server-row/McpResourceRow";
import McpToolRow from "@/components/mcp/configuration/tabs/installed/server-row/McpToolRow";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { cn } from "@/lib/utils";
import { FileServiceClient, UiServiceClient } from "@/services/grpc-client";
import { findMatchingResourceOrTemplate } from "@/utils/mcp";
import CodeAccordian, { cleanPathPrefix } from "../common/CodeAccordian";
import { CommandOutputContent, CommandOutputRow } from "./CommandOutputRow";
import CompactionRow from "./CompactionRow";
import { CompletionOutputRow } from "./CompletionOutputRow";
import { DiffEditRow } from "./DiffEditRow";
import ErrorRow from "./ErrorRow";
import { FeatureTip } from "./FeatureTip";
import HookMessage from "./HookMessage";
import { MarkdownRow } from "./MarkdownRow";
import NewTaskPreview from "./NewTaskPreview";
import PlanCompletionOutputRow from "./PlanCompletionOutputRow";
import QuoteButton from "./QuoteButton";
import ReportBugPreview from "./ReportBugPreview";
import { RequestStartRow } from "./RequestStartRow";
import SearchResultsDisplay from "./SearchResultsDisplay";
import SubagentStatusRow from "./SubagentStatusRow";
import { ThinkingRow } from "./ThinkingRow";
import UserMessage from "./UserMessage";

const HEADER_CLASSNAMES = "flex items-center gap-2.5 mb-3";

interface ChatRowProps {
	message: AbCodeMessage;
	isExpanded: boolean;
	onToggleExpand: (
		ts: number,
		options?: { preserveAutoScroll?: boolean },
	) => void;
	lastModifiedMessage?: AbCodeMessage;
	isLast: boolean;
	onHeightChange: (isTaller: boolean) => void;
	onLastRowContentChange: () => void;
	inputValue?: string;
	sendMessageFromChatRow?: (
		text: string,
		images: string[],
		files: string[],
	) => void;
	onSetQuote: (text: string) => void;
	onCancelCommand?: () => void;
	mode?: Mode;
	reasoningContent?: string;
	responseStarted?: boolean;
	retryFailedRequest?: () => Promise<boolean>;
}

export interface QuoteButtonState {
	visible: boolean;
	top: number;
	left: number;
	selectedText: string;
}

interface ChatRowContentProps
	extends Omit<ChatRowProps, "onHeightChange" | "onLastRowContentChange"> {
	onLastRowContentChange?: () => void;
}
