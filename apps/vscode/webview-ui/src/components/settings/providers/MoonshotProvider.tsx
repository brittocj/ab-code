import { UpdateApiConfigurationRequestNew } from "@shared/proto/index.ab-code";
import type { Mode } from "@shared/storage/types";
import { VSCodeDropdown, VSCodeOption } from "@vscode/webview-ui-toolkit/react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useStaticProviderSelection } from "@/hooks/useStaticProviderSelection";
import { ModelsServiceClient } from "@/services/grpc-client";
import { ApiKeyField } from "../common/ApiKeyField";
import { ModelInfoView } from "../common/ModelInfoView";
import { DropdownContainer, ModelSelector } from "../common/ModelSelector";
import ReasoningEffortSelector from "../ReasoningEffortSelector";
import { reasoningEffortPatch } from "../utils/reasoningEffort";

/**
 * Props for the MoonshotProvider component
 */
interface MoonshotProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
