import type { SapAiCoreModelDeployment } from "@shared/proto/index.ab-code";
import { VSCodeDropdown, VSCodeOption } from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import { memo, useEffect, useMemo } from "react";
import { useProviderModels } from "@/hooks/useProviderModels";
import { DropdownContainer } from "./common/ModelSelector";

const SAP_AI_CORE_MODEL_PICKER_Z_INDEX = 1_000;

interface SapAiCoreModelPickerProps {
	sapAiCoreModelDeployments: SapAiCoreModelDeployment[];
	selectedModelId: string;
	selectedDeploymentId?: string;
	onModelChange: (modelId: string, deploymentId: string) => void;
	placeholder?: string;
	useOrchestrationMode?: boolean;
}

interface CategorizedModel {
	id: string;
	isDeployed: boolean;
	section: "deployed" | "supported";
}

function isSapAiCoreFoundationChatModel(modelId: string): boolean {
	const normalizedModelId = modelId.trim().toLowerCase();
	const unsupportedModelKinds = ["base", "codex", "instruct", "realtime"];
	return (
		/^gpt-?\d/.test(normalizedModelId) &&
		!unsupportedModelKinds.some((kind) => normalizedModelId.includes(kind))
	);
}
