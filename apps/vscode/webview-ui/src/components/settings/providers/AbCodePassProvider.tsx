import { AB_CODE_RECOMMENDED_MODELS_FALLBACK } from "@shared/ab-code/recommended-models";
import type { ModelInfo } from "@shared/api";
import { openAiModelInfoSafeDefaults } from "@shared/api";
import { EmptyRequest } from "@shared/proto/ab-code/common";
import {
	type AbCodeRecommendedModel,
	AbCodeRecommendedModelsResponse,
} from "@shared/proto/ab-code/models";
import type { Mode } from "@shared/storage/types";
import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { buildAbCodePassSubscriptionPageUrl } from "@/components/onboarding/abCodePassSubscribe";
import { useAbCodeAuth } from "@/context/AbCodeAuthContext";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useProviderModelSelection } from "@/hooks/useProviderModelSelection";
import { useProviderModels } from "@/hooks/useProviderModels";
import { ModelsServiceClient } from "@/services/grpc-client";
import { AbCodeAccountInfoCard } from "../AbCodeAccountInfoCard";
import { ModelInfoView } from "../common/ModelInfoView";
import FeaturedModelCard from "../FeaturedModelCard";
import ReasoningEffortSelector from "../ReasoningEffortSelector";
import { reasoningEffortPatch } from "../utils/reasoningEffort";
import {
	type ModelPickerSelection,
	ModelPickerWithManualEntry,
} from "./ModelPickerWithManualEntry";

interface AbCodePassProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}

const AB_CODE_PASS_PROVIDER_ID = "ab-code-pass";
const AB_CODE_PASS_MODEL_ID_PREFIX = "ab-code-pass/";
const FREE_TAB_DESCRIPTION =
	"Try with limited usage, separate from AbCodePass quota.";

interface FeaturedTabEntry {
	id: string;
	displayName: string;
	description: string;
	label: string;
}

function abCodePassFallbackModelInfo(modelId: string): ModelInfo {
	return {
		...openAiModelInfoSafeDefaults,
		name: modelId,
		inputPrice: 0,
		outputPrice: 0,
		cacheReadsPrice: 0,
		cacheWritesPrice: 0,
	};
}

// Names arrive display-ready from the recommended-models RPC (the extension
// host resolves them against the model catalog in fetchAbCodeRecommendedModels)

function toSubscribedEntry(
	model: Pick<AbCodeRecommendedModel, "id" | "name" | "description">,
): FeaturedTabEntry | null {
	if (!model.id) {
		return null;
	}
	// The whole list is included with the plan, so no per-card label chip
	return {
		id: model.id,
		displayName: model.name || model.id.replace(AB_CODE_PASS_MODEL_ID_PREFIX, ""),
		description: model.description || "",
		label: "",
	};
}

function toFreeEntry(
	model: Pick<AbCodeRecommendedModel, "id" | "name" | "description" | "tags">,
): FeaturedTabEntry | null {
	if (!model.id) {
		return null;
	}
	const firstTag = model.tags?.[0];
	return {
		id: model.id,
		displayName: model.name || model.id,
		description: model.description || "",
		label:
			typeof firstTag === "string" && firstTag.length > 0
				? firstTag.toUpperCase()
				: "FREE",
	};
}
