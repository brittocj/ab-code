import { EmptyRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react";
import { useEffect } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { AccountServiceClient } from "@/services/grpc-client";
import { DebouncedTextField } from "../common/DebouncedTextField";
import HicapModelPicker from "../HicapModelPicker";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";

/**
 * Props for the HicapProvider component
 */
interface HicapProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
