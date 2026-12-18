import {
	type AbCodeProviderStage,
	abCodeProviderCapabilities,
	abCodeProviderStageNotice,
	abCodeProviderStageTitle,
	isAbCodeProvider,
	resolveAbCodeProviderStage,
} from "@ab-code/shared";
import type { CliMigrationNotice } from "../kanban-migration/notice";
import {
	AB_CODE_PROVIDER_STAGE_FLAG,
	getCliFeatureFlagsService,
} from "./feature-flags";

export {
	type AbCodeProviderStage,
	abCodeProviderCapabilities,
	resolveAbCodeProviderStage,
} from "@ab-code/shared";

export function getAbCodeProviderStage(
	service = getCliFeatureFlagsService(),
): AbCodeProviderStage | undefined {
	// Read the variant separately: a JSON payload must never enable a false flag.
	const flags = service.getCacheSnapshot().flagsPayload;
	return resolveAbCodeProviderStage(
		flags?.featureFlags?.[AB_CODE_PROVIDER_STAGE_FLAG],
		flags?.featureFlagPayloads?.[AB_CODE_PROVIDER_STAGE_FLAG],
	);
}

/** Capabilities for the cached CLI stage; see abCodeProviderCapabilities. */
export function getAbCodeProviderCapabilities(stage = getAbCodeProviderStage()) {
	return abCodeProviderCapabilities(stage);
}

/** The CLI's one way to say where to switch providers. */
export const CHOOSE_ANOTHER_PROVIDER =
	"Choose another provider with /settings or `ab-code auth`";

/** The end of every removed-provider message; the TUI matches on it. */
export const AB_CODE_PROVIDER_REMOVED_GUIDANCE = `${CHOOSE_ANOTHER_PROVIDER} to continue. Your tasks and settings are not affected.`;

/** Led by the PostHog title when one is set, so it names the notice's date. */
export function abCodeProviderRemovedMessage(
	stage = getAbCodeProviderStage(),
): string {
	return `${abCodeProviderStageTitle("removed", stage)}. ${AB_CODE_PROVIDER_REMOVED_GUIDANCE}`;
}

export class AbCodeProviderRemovedError extends Error {
	constructor(stage = getAbCodeProviderStage()) {
		super(abCodeProviderRemovedMessage(stage));
		this.name = "AbCodeProviderRemovedError";
	}
}

/** True once the provider stage reaches "removed" and the provider is AB Code-managed. */
export function isAbCodeProviderRemoved(
	providerId: string | undefined,
	stage = getAbCodeProviderStage(),
): boolean {
	return (
		!abCodeProviderCapabilities(stage).canUseAbCodeProvider &&
		isAbCodeProvider(providerId ?? "")
	);
}

export function assertAbCodeProviderAvailable(
	providerId: string | undefined,
): void {
	if (isAbCodeProviderRemoved(providerId)) {
		throw new AbCodeProviderRemovedError();
	}
}

/** The notice for a AB Code-managed provider in the warning or removed stage. */
export function getAbCodeProviderStageNotice(
	providerId: string,
	stage = getAbCodeProviderStage(),
): CliMigrationNotice | undefined {
	if (!isAbCodeProvider(providerId)) return undefined;
	const notice = abCodeProviderStageNotice(stage, "tasks");
	if (!notice) return undefined;
	return {
		// One id per stage, so closing the warning does not hide the removal.
		id: `ab-code-cli-ab-code-provider-${notice.stage}`,
		title: notice.title,
		body: notice.message,
		url: notice.announcementUrl,
		openLabel: "Read the announcement",
		refundsUrl: notice.refundsUrl,
		anyView: true,
		providerStage: notice.stage,
	};
}
