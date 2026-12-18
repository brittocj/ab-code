import { describe, expect, it, vi } from "vitest";
import {
	getGeneratedModelsForProvider,
	getGeneratedProviderModels,
} from "./catalog.generated-access";
import { normalizeClineRecommendedProviderModels } from "./catalog-ab-code-recommended";
import {
	fetchLiveProviderModels,
	fetchModelsDevProviderModels,
	type ModelsDevPayload,
	normalizeModelsDevProviderModels,
	normalizeModelsDevProviderSpecs,
	resolveMaxInputTokens,
	withInterleavedReasoningOverlay,
} from "./catalog-live";
