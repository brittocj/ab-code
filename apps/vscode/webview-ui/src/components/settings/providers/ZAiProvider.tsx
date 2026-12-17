import { openAiModelInfoSafeDefaults } from "@shared/api";
import type { Mode } from "@shared/storage/types";
import { VSCodeDropdown, VSCodeOption } from "@vscode/webview-ui-toolkit/react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useProviderModelSelection } from "@/hooks/useProviderModelSelection";
import { useStaticProviderSelection } from "@/hooks/useStaticProviderSelection";
import { ApiKeyField } from "../common/ApiKeyField";
import { ModelInfoView } from "../common/ModelInfoView";
import { DropdownContainer, ModelSelector } from "../common/ModelSelector";
import ReasoningEffortSelector from "../ReasoningEffortSelector";
import { reasoningEffortPatch } from "../utils/reasoningEffort";
import { useProviderApiKeyField } from "../utils/useProviderApiKeyField";

const PROVIDER_ID = "zai";

// VSCodeDropdown's onChange supplies `Event | React.FormEvent<HTMLElement>`,
// so accept the same union here. We only read `target.value`, which is present
// on both, so no narrowing of the event itself is required.
function getEventValue(event: Event | React.FormEvent<HTMLElement>): string {
	const target = event.target;
	if (target && "value" in target && typeof target.value === "string") {
		return target.value;
	}
	return "";
}

/**
 * Props for the ZAiProvider component
 */
interface ZAiProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
