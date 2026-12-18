import { type AbCodeProviderStage, abCodeProviderStageTitle } from "@ab-code/shared/browser"

export {
	AB_CODE_CREDIT_PURCHASES_ENDED,
	AB_CODE_PASS_CLOSED,
	type AbCodeProviderStage,
	abCodeProviderCapabilities,
	abCodeProviderStageNotice,
	abCodeProviderStageTitle,
	resolveAbCodeProviderStage,
} from "@ab-code/shared/browser"

/** The end of every removed-provider message. The webview matches it to add "Open settings". */
export const AB_CODE_PROVIDER_REMOVED_GUIDANCE = "Choose another provider to continue. Your tasks and settings are not affected."

/** The chat row for a task blocked after removal, led by the PostHog title when one is set. */
export function abCodeProviderRemovedMessage(stage?: AbCodeProviderStage): string {
	return `${abCodeProviderStageTitle("removed", stage)}. ${AB_CODE_PROVIDER_REMOVED_GUIDANCE}`
}

/** The message without a PostHog title. */
export const AB_CODE_PROVIDER_REMOVED_MESSAGE = abCodeProviderRemovedMessage()
