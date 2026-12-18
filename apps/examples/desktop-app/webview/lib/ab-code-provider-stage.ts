import {
	type AbCodeProviderStage,
	abCodeProviderCapabilities,
	abCodeProviderStageTitle,
} from "@ab-code/shared/browser";

export {
	type AbCodeProviderStage,
	abCodeProviderCapabilities,
	resolveAbCodeProviderStage,
} from "@ab-code/shared/browser";

export const AB_CODE_PROVIDER_STAGE_FLAG = "code-ab-code-provider-stage";

export function isAbCodeManagedProvider(provider: string | undefined): boolean {
	return provider === "ab-code" || provider === "ab-code-pass";
}

/** The end of every removed-provider message; the transcript matches on it. */
export const AB_CODE_PROVIDER_REMOVED_GUIDANCE =
	"Choose another provider to continue. Your conversations and settings are not affected.";

/** Led by the PostHog title when one is set, so it names the notice's date. */
export function abCodeProviderRemovedMessage(
	state?: AbCodeProviderStage,
): string {
	return `${abCodeProviderStageTitle("removed", state)}. ${AB_CODE_PROVIDER_REMOVED_GUIDANCE}`;
}

/** The message without a PostHog title. */
export const AB_CODE_PROVIDER_REMOVED_MESSAGE = abCodeProviderRemovedMessage();

export class AbCodeProviderRemovedError extends Error {
	constructor(state?: AbCodeProviderStage) {
		super(abCodeProviderRemovedMessage(state));
		this.name = "AbCodeProviderRemovedError";
	}
}

export function assertAbCodeProviderAvailable(
	state: AbCodeProviderStage | undefined,
	providerId: string | undefined,
): void {
	if (
		!abCodeProviderCapabilities(state).canUseAbCodeProvider &&
		isAbCodeManagedProvider(providerId)
	) {
		throw new AbCodeProviderRemovedError(state);
	}
}
