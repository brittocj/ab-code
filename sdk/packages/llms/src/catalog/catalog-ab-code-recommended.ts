import { getAbCodeEnvironmentConfig } from "@ab-code/shared";
import { buildAbCodeClientHeaders } from "../providers/ab-code-client-headers";
import type { ModelInfo } from "./types";

export interface AbCodeRecommendedModelEntry {
	id: string;
	name?: string;
	description?: string;
	tags?: string[];
}

export interface AbCodeRecommendedModelsPayload {
	recommended?: AbCodeRecommendedModelEntry[];
	abCodePass?: AbCodeRecommendedModelEntry[];
	free?: AbCodeRecommendedModelEntry[];
	abCodeCloud?: AbCodeRecommendedModelEntry[];
}

type ModelCapabilities = Pick<
	ModelInfo,
	| "contextWindow"
	| "maxInputTokens"
	| "maxTokens"
	| "capabilities"
	| "reasoningOptions"
	| "pricing"
>;

const AB_CODE_PASS_PROVIDER_ID = "ab-code-pass";
const AB_CODE_PROVIDER_ID = "ab-code";

const AB_CODE_PASS_MODEL_DEFAULTS = {
	contextWindow: 128_000,
	maxInputTokens: 128_000,
	maxTokens: 8_192,
	capabilities: ["tools", "reasoning", "temperature"],
	pricing: {
		input: 0,
		output: 0,
		cacheRead: 0,
		cacheWrite: 0,
	},
} as const satisfies ModelCapabilities;

function findModelBySlug(
	entry: AbCodeRecommendedModelEntry,
	modelsByName: Record<string, ModelInfo>,
): ModelInfo | undefined {
	const modelSlug = entry.id.split("/").at(-1) ?? entry.id;

	return modelsByName[modelSlug];
}

// AB Code-Pass models have only the model name (and not the lab),
// so we need to look-up using glm-5.2 instead of ab-code-pass/glm-5.2
function buildModelsNameMap(
	openrouterModels: Record<string, ModelInfo>,
): Record<string, ModelInfo> {
	const nameMap: Record<string, ModelInfo> = {};

	for (const model of Object.values(openrouterModels)) {
		const modelSlugWithoutProvider = model.id.split("/").at(-1) ?? model.id;

		nameMap[modelSlugWithoutProvider] = model;
	}

	return nameMap;
}

/**
 * Builds the ab-code/ab-code-pass catalogs from the recommended-models payload,
 * borrowing each entry's capabilities from the models.dev catalog. OpenRouter
 * is the source of truth; Vercel AI Gateway is consulted only for entries
 * OpenRouter doesn't list at all, since AB Code's backend also routes
 * Vercel-only models (e.g. free promotions).
 */
export function normalizeAbCodeRecommendedProviderModels(
	payload: AbCodeRecommendedModelsPayload,
	providerModels: Record<string, Record<string, ModelInfo>>,
	options: { includeAbCodeCloudModels?: boolean } = {},
): Record<string, Record<string, ModelInfo>> {
	const abCodePass = payload.abCodePass ?? [];
	const models: Record<string, ModelInfo> = {};
	const abCodeModels: Record<string, ModelInfo> = {};
	const openRouterModels = providerModels.openrouter ?? {};
	const openRouterModelsByName = buildModelsNameMap(openRouterModels);
	const vercelModels = providerModels["vercel-ai-gateway"] ?? {};
	const vercelModelsByName = buildModelsNameMap(vercelModels);

	abCodePass.forEach((entry) => {
		const capabilities =
			findModelBySlug(entry, openRouterModelsByName) ??
			findModelBySlug(entry, vercelModelsByName) ??
			AB_CODE_PASS_MODEL_DEFAULTS;

		models[entry.id] = {
			// We should use the OR name, unless there is not one (like when using defaults)
			name: entry.name,
			...capabilities,
			pricing: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			id: entry.id,
			description: entry.description,
		};
	});

	const addAbCodeModel = (
		entry: AbCodeRecommendedModelEntry,
		includeInAbCodePass: boolean,
	) => {
		const capabilities =
			openRouterModels[entry.id] ??
			findModelBySlug(entry, openRouterModelsByName) ??
			vercelModels[entry.id] ??
			findModelBySlug(entry, vercelModelsByName) ??
			AB_CODE_PASS_MODEL_DEFAULTS;
		// The recommended-models endpoint only sends slug-like names (e.g.
		// "deepseek-v4-flash"), so prefer the OpenRouter catalog's display name
		// for every free entry. Without this, the free overlay overwrites the
		// nice OpenRouter names in the merged ab-code/ab-code-pass catalogs and the
		// pickers end up rendering raw model ids for the Free section.
		const entryName =
			capabilities.name?.trim() || entry.name?.trim() || entry.id;
		// The feed bucket determines free access, regardless of the ID namespace.
		// Keep this visible even when a client has no featured-tier metadata.
		const name =
			!includeInAbCodePass || /\(free\)$/i.test(entryName)
				? entryName
				: `${entryName} (free)`;

		const modelInfo = {
			...capabilities,
			name,
			id: entry.id,
			description: entry.description,
		};

		abCodeModels[entry.id] = {
			...modelInfo,
			pricing: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		};

		if (!includeInAbCodePass || models[entry.id]) {
			return;
		}

		models[entry.id] = {
			...modelInfo,
			pricing: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		};
	};

	(payload.free ?? []).forEach((entry) => {
		addAbCodeModel(entry, true);
	});
	if (options.includeAbCodeCloudModels) {
		(payload.abCodeCloud ?? []).forEach((entry) => {
			addAbCodeModel(entry, false);
		});
	}

	const result: Record<string, Record<string, ModelInfo>> = {};
	if (Object.keys(abCodeModels).length > 0) {
		result[AB_CODE_PROVIDER_ID] = abCodeModels;
	}
	if (abCodePass.length > 0) {
		result[AB_CODE_PASS_PROVIDER_ID] = models;
	}
	return result;
}

export async function fetchAbCodeRecommendedModelsPayload(
	fetcher: typeof fetch = fetch,
): Promise<AbCodeRecommendedModelsPayload> {
	const url = `${getAbCodeEnvironmentConfig().apiBaseUrl}/api/v1/ai/ab-code/recommended-models`;
	const response = await fetcher(url, { headers: buildAbCodeClientHeaders() });
	if (!response.ok) {
		throw new Error(
			`Failed to load AB Code recommended models from ${url}: HTTP ${response.status}`,
		);
	}

	return (await response.json()) as AbCodeRecommendedModelsPayload;
}

export async function fetchAbCodeRecommendedProviderModels(
	fetcher: typeof fetch = fetch,
	providerModels: Record<string, Record<string, ModelInfo>>,
): Promise<Record<string, Record<string, ModelInfo>>> {
	const payload = await fetchAbCodeRecommendedModelsPayload(fetcher);
	return normalizeAbCodeRecommendedProviderModels(payload, providerModels);
}
