import { FALLBACK_AB_CODE_RECOMMENDED_MODELS, fetchAbCodeRecommendedModels } from "@ab-code/core"
import { AbCodeEnv } from "@/config"
import { fetch } from "@/shared/net"

interface AbCodeRecommendedModelData {
	id: string
	name: string
	description: string
	tags: string[]
}

export interface AbCodeRecommendedModelsData {
	recommended: AbCodeRecommendedModelData[]
	free: AbCodeRecommendedModelData[]
	abCodePass?: AbCodeRecommendedModelData[]
	abCodeCloud?: AbCodeRecommendedModelData[]
}

const RECOMMENDED_MODELS_CACHE_TTL_MS = 60 * 60 * 1000

let pendingRefresh: Promise<AbCodeRecommendedModelsData> | null = null
let inMemoryCache: { data: AbCodeRecommendedModelsData; timestamp: number } | null = null

export async function refreshAbCodeRecommendedModels(): Promise<AbCodeRecommendedModelsData> {
	if (inMemoryCache && Date.now() - inMemoryCache.timestamp <= RECOMMENDED_MODELS_CACHE_TTL_MS) {
		return inMemoryCache.data
	}

	if (pendingRefresh) {
		return pendingRefresh
	}

	pendingRefresh = (async () => {
		try {
			return await fetchAndCacheAbCodeRecommendedModels()
		} finally {
			pendingRefresh = null
		}
	})()

	return pendingRefresh
}

/** The last successfully fetched list, without fetching; undefined before the first success. */
export function getCachedAbCodeRecommendedModels(): AbCodeRecommendedModelsData | undefined {
	return inMemoryCache?.data
}

export function resetAbCodeRecommendedModelsCacheForTests(): void {
	pendingRefresh = null
	inMemoryCache = null
}

function isFallbackRecommendedModels(data: AbCodeRecommendedModelsData): boolean {
	return JSON.stringify(data) === JSON.stringify(FALLBACK_AB_CODE_RECOMMENDED_MODELS)
}

async function fetchAndCacheAbCodeRecommendedModels(): Promise<AbCodeRecommendedModelsData> {
	// Delegate the actual HTTP fetch + response normalization + offline fallback
	// to the SDK so the CLI/JetBrains and the extension share one implementation.
	// We pass the proxy-aware fetch (per .abCoderules/network.md) and the
	// extension's configured API base URL. On failure the SDK returns its own
	// fallback list.
	const result = await fetchAbCodeRecommendedModels({
		baseUrl: AbCodeEnv.config().apiBaseUrl,
		fetchImpl: fetch,
	})

	// Only pin a populated, non-fallback result in memory for the full TTL; a
	// transient failure (SDK returns a clone of its fallback) should be retried
	// next call.
	if ((result.recommended.length > 0 || result.free.length > 0) && !isFallbackRecommendedModels(result)) {
		inMemoryCache = { data: result, timestamp: Date.now() }
	}
	return result
}
