import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import * as LlmsModels from "@ab-code/llms";
import { AB_CODE_DEFAULT_MODEL_ID } from "@ab-code/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	FALLBACK_AB_CODE_RECOMMENDED_MODELS,
	getCachedAbCodeRecommendedModels,
	idSlug,
	resetAbCodeRecommendedModelsCacheForTests,
} from "../llms/ab-code-recommended-models";
import {
	clearLiveModelsCatalogCache,
	clearPrivateModelsCatalogCache,
} from "../llms/provider-defaults";
import { ProviderSettingsManager } from "../storage/provider-settings-manager";
import * as LocalProviderRegistry from "./local-provider-registry";
import {
	parseModelsFile,
	readModelsFile,
	registerCustomProvider,
	resolveModelsRegistryPath,
	toProviderModel,
} from "./local-provider-registry";
import {
	addLocalProvider,
	createConfiguredStreamingTranscriptionSession,
	deleteLocalProvider,
	getLocalProviderModels,
	getLocalTranscriptionModels,
	isDedicatedTranscriptionModel,
	listLocalProviders,
	markLocalProviderEnabled,
	normalizeOAuthProvider,
	refreshProviderModelsFromSource,
	resolveLocalAbCodeAuthToken,
	saveLocalProviderSettings,
	saveVoiceInputSettings,
	transcribeConfiguredVoiceInput,
	transcribeLocalAudio,
	updateLocalProvider,
} from "./local-provider-service";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTempManager(): {
	manager: ProviderSettingsManager;
	cleanup: () => void;
} {
	const dir = mkdtempSync(
		path.join(os.tmpdir(), "local-provider-service-test-"),
	);
	const manager = new ProviderSettingsManager({
		filePath: path.join(dir, "providers.json"),
	});
	return {
		manager,
		cleanup: () => rmSync(dir, { recursive: true, force: true }),
	};
}
