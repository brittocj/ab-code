import {
	type SapAiCoreModelDeployment,
	SapAiCoreModelsRequest,
} from "@shared/proto/index.ab-code";
import type { Mode } from "@shared/storage/types";
import { VSCodeCheckbox, VSCodeLink } from "@vscode/webview-ui-toolkit/react";
import { useCallback, useEffect, useState } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useStaticProviderSelection } from "@/hooks/useStaticProviderSelection";
import { ModelsServiceClient } from "@/services/grpc-client";
import { DebouncedTextField } from "../common/DebouncedTextField";
import { ModelInfoView } from "../common/ModelInfoView";
import SapAiCoreModelPicker from "../SapAiCoreModelPicker";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";

/**
 * Props for the SapAiCoreProvider component
 */
interface SapAiCoreProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
