import { AB_CODE_RECOMMENDED_MODELS_FALLBACK } from "@shared/ab-code/recommended-models";
import { openAiModelInfoSafeDefaults } from "@shared/api";
import { EmptyRequest, StringRequest } from "@shared/proto/ab-code/common";
import {
	type AbCodeRecommendedModel,
	AbCodeRecommendedModelsResponse,
} from "@shared/proto/ab-code/models";
import { fromProtobufModelInfo } from "@shared/proto-conversions/models/typeConversion";
import type { Mode } from "@shared/storage/types";
import { isClaudeOpusAdaptiveThinkingModel } from "@shared/utils/reasoning-support";
import { VSCodeTextField } from "@vscode/webview-ui-toolkit/react";
import Fuse from "fuse.js";
import type React from "react";
import {
	type KeyboardEvent,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import styled from "styled-components";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useDynamicProviderSelection } from "@/hooks/useDynamicProviderSelection";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useProviderModels } from "@/hooks/useProviderModels";
import {
	ModelsServiceClient,
	StateServiceClient,
} from "@/services/grpc-client";
import { highlight } from "../history/HistoryView";
import { ModelInfoView } from "./common/ModelInfoView";
import FeaturedModelCard from "./FeaturedModelCard";
import ReasoningEffortSelector from "./ReasoningEffortSelector";
import {
	filterOpenRouterModelIds,
	getModeSpecificFields,
} from "./utils/providerUtils";
import { reasoningEffortPatch } from "./utils/reasoningEffort";
import { useApiConfigurationHandlers } from "./utils/useApiConfigurationHandlers";

// Star icon for favorites
const StarIcon = ({
	isFavorite,
	onClick,
}: {
	isFavorite: boolean;
	onClick: (e: React.MouseEvent) => void;
}) => {
	return (
		<button
			onClick={onClick}
			style={{
				background: "none",
				border: "none",
				padding: 0,
				cursor: "pointer",
				color: isFavorite
					? "var(--vscode-terminal-ansiBlue)"
					: "var(--vscode-descriptionForeground)",
				marginLeft: "8px",
				fontSize: "16px",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				userSelect: "none",
				WebkitUserSelect: "none",
			}}
			type="button"
		>
			{isFavorite ? "★" : "☆"}
		</button>
	);
};

interface AbCodeModelPickerProps {
	isPopup?: boolean;
	currentMode: Mode;
	showProviderRouting?: boolean;
	initialTab?: "recommended" | "free";
	/**
	 * Picks the model new cloud tasks run on instead of the Plan/Act model, from
	 * the cloud catalogs: Usage-Billing, AbCodePass (personal accounts only) and AbCodeFree.
	 */
	cloudSelection?: {
		modelId: string;
		onChange: (modelId: string) => void;
		includeAbCodePass: boolean;
		/** Shown above the AbCodePass models, e.g. a subscribe prompt. */
		abCodePassNotice?: React.ReactNode;
	};
}

interface FeaturedModelCardEntry {
	id: string;
	name?: string;
	description: string;
	label: string;
}

type FeaturedTabId = "recommended" | "free" | "abCodePass" | "abCodeCloud";

const AB_CODE_RECOMMENDED_MODELS_RETRY_DELAY_MS = 5000;

function normalizeModelId(modelId: string): string {
	return modelId.trim().toLowerCase();
}

function toFeaturedModelCardEntry(
	model: Pick<AbCodeRecommendedModel, "id" | "name" | "description" | "tags">,
	fallbackLabel: string,
	fallbackDescription = fallbackLabel === "FREE"
		? "Free model"
		: "Recommended model",
): FeaturedModelCardEntry | null {
	if (!model.id) {
		return null;
	}

	const firstTag = model.tags?.[0];
	const normalizedLabel =
		typeof firstTag === "string" && firstTag.length > 0
			? firstTag.toUpperCase()
			: undefined;

	return {
		id: model.id,
		name: model.name,
		description: model.description || fallbackDescription,
		label: normalizedLabel || fallbackLabel,
	};
}
