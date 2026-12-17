import { StringRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import { VSCodeTextField } from "@vscode/webview-ui-toolkit/react";
import Fuse from "fuse.js";
import type React from "react";
import {
	type KeyboardEvent,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useMount } from "react-use";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { StateServiceClient } from "@/services/grpc-client";
import { highlight } from "../history/HistoryView";
import { getModeSpecificFields } from "./utils/providerUtils";
import { useApiConfigurationHandlers } from "./utils/useApiConfigurationHandlers";

const HICAP_MODEL_PICKER_Z_INDEX = 1_000;

// Star icon for favorites
const StarIcon = ({
	isFavorite,
	onClick,
}: {
	isFavorite: boolean;
	onClick: (e: React.MouseEvent) => void;
}) => {
	return (
		<div
			className={`cursor-pointer ${isFavorite ? "text-[var(--vscode-terminal-ansiBlue)]" : "text-[var(--vscode-descriptionForeground)]"} ml-[8px] text-[16px] flex items-center justify-center select-none`}
			onClick={onClick}
		>
			{isFavorite ? "★" : "☆"}
		</div>
	);
};

interface HicapModelPickerProps {
	isPopup?: boolean;
	currentMode: Mode;
}
