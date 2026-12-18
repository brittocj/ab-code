import { isLocalRuntime } from "@ab-code/shared/browser";
import { mentionRegex, mentionRegexGlobal } from "@shared/context-mentions";
import { StringRequest } from "@shared/proto/ab-code/common";
import {
	FileSearchRequest,
	FileSearchType,
	RelativePathsRequest,
} from "@shared/proto/ab-code/file";
import {
	PlanActMode,
	TogglePlanActModeRequest,
} from "@shared/proto/ab-code/state";
import type { SlashCommand } from "@shared/slashCommands";
import type { Mode } from "@shared/storage/types";
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react";
import { AtSignIcon, PlusIcon, TriangleAlertIcon } from "lucide-react";
import type React from "react";
import {
	forwardRef,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import DynamicTextArea from "react-textarea-autosize";
import styled from "styled-components";
import ContextMenu from "@/components/chat/ContextMenu";
import { CHAT_CONSTANTS } from "@/components/chat/chat-view/constants";
import SlashCommandMenu from "@/components/chat/SlashCommandMenu";
import Thumbnails from "@/components/common/Thumbnails";
import { getModeSpecificFields } from "@/components/settings/utils/providerUtils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { usePlatform } from "@/context/PlatformContext";
import { useNormalizedApiConfiguration } from "@/hooks/useNormalizedApiConfiguration";
import { cn } from "@/lib/utils";
import { FileServiceClient, StateServiceClient } from "@/services/grpc-client";
import {
	ContextMenuOptionType,
	getContextMenuOptionIndex,
	getContextMenuOptions,
	insertMention,
	insertMentionDirectly,
	removeMention,
	type SearchResult,
	shouldShowContextMenu,
} from "@/utils/context-mentions";
import { useMetaKeyDetection, useShortcut } from "@/utils/hooks";
import { isSafari } from "@/utils/platformUtils";
import {
	getMatchingSlashCommands,
	insertSlashCommand,
	removeSlashCommand,
	shouldShowSlashCommandsMenu,
	slashCommandDeleteRegex,
	slashCommandRegexGlobal,
	validateSlashCommand,
} from "@/utils/slash-commands";
import AbCodeRulesToggleModal from "../ab-code-rules/AbCodeRulesToggleModal.tsx";
import { getModeToggleDraftAction } from "./chat-textarea-mode-toggle";
import ServersToggleModal from "./ServersToggleModal";

const { MAX_IMAGES_AND_FILES_PER_MESSAGE } = CHAT_CONSTANTS;

const getImageDimensions = (
	dataUrl: string,
): Promise<{ width: number; height: number }> => {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			if (img.naturalWidth > 7500 || img.naturalHeight > 7500) {
				reject(
					new Error("Image dimensions exceed maximum allowed size of 7500px."),
				);
			} else {
				resolve({ width: img.naturalWidth, height: img.naturalHeight });
			}
		};
		img.onerror = (err) => {
			console.error("Failed to load image for dimension check:", err);
			reject(new Error("Failed to load image to check dimensions."));
		};
		img.src = dataUrl;
	});
};

// Set to "File" option by default
const DEFAULT_CONTEXT_MENU_OPTION = getContextMenuOptionIndex(
	ContextMenuOptionType.File,
);

interface ChatTextAreaProps {
	inputValue: string;
	activeQuote: string | null;
	setInputValue: (value: string) => void;
	sendingDisabled: boolean;
	placeholderText: string;
	selectedFiles: string[];
	selectedImages: string[];
	setSelectedImages: React.Dispatch<React.SetStateAction<string[]>>;
	setSelectedFiles: React.Dispatch<React.SetStateAction<string[]>>;
	onSend: () => void;
	onSelectFilesAndImages: () => void;
	shouldDisableFilesAndImages: boolean;
	onHeightChange?: (height: number) => void;
	onFocusChange?: (isFocused: boolean) => void;
}

interface GitCommit {
	type: ContextMenuOptionType.Git;
	value: string;
	label: string;
	description: string;
}
