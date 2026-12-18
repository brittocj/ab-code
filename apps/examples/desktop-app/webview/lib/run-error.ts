import { isAbCodeNotSubscribedMessage } from "@ab-code/llms/browser";
import {
	AB_CODE_CREDIT_PURCHASES_ENDED,
	AB_CODE_PASS_CLOSED,
	type ProviderAuthInfo,
} from "@ab-code/shared/browser";
import {
	isCredentialFailure,
	resolveCredentialFailureHint,
} from "@/hooks/chat-session/helpers";
import {
	AB_CODE_PROVIDER_REMOVED_GUIDANCE,
	isAbCodeManagedProvider,
} from "@/lib/ab-code-provider-stage";

/** Error-role notice that is not a failure and is shown verbatim. */
export const HUB_INTERRUPTED_MESSAGE_KIND = "hub_interrupted";

export const AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE = `${AB_CODE_PASS_CLOSED} Choose another provider to continue.`;
export const AB_CODE_CREDIT_PURCHASES_ENDED_HINT = `${AB_CODE_CREDIT_PURCHASES_ENDED} Choose another provider to continue.`;

/** Errors only another provider fixes; the transcript adds an Open settings button. */
export function needsAnotherProvider(text: string): boolean {
	return (
		text.endsWith(AB_CODE_PROVIDER_REMOVED_GUIDANCE) ||
		text === AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE ||
		text.endsWith(AB_CODE_CREDIT_PURCHASES_ENDED_HINT)
	);
}

/** Swaps the SDK AbCodePass error, which links to the subscribe page, once purchases stop. */
export function withoutAbCodePassOffer(text: string, canPurchase: boolean) {
	return !canPurchase && isAbCodeNotSubscribedMessage(text)
		? AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE
		: text;
}

/** The same presentation for live failures and restored transcript errors. */
export function formatRunError(
	detail: string,
	providerId = "",
	providerAuth?: ProviderAuthInfo,
	canPurchase = true,
): string {
	// Guidance, not a failure: no "The run failed" prefix.
	const guidanceAt = detail.indexOf(AB_CODE_PROVIDER_REMOVED_GUIDANCE);
	if (guidanceAt >= 0) {
		// Drop prefixes such as "The run failed: ". The title (built-in or the
		// PostHog payload) leads the rest.
		return detail
			.slice(0, guidanceAt + AB_CODE_PROVIDER_REMOVED_GUIDANCE.length)
			.replace(/^(?:[\w ]+: )+/, "");
	}
	if (withoutAbCodePassOffer(detail, canPurchase) !== detail) {
		return AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE;
	}
	const description = detail.trim();
	const guidance = resolveCredentialFailureHint(providerId, providerAuth);
	const looksCredentialRelated =
		!description || isCredentialFailure(description);
	// The AB Code API's 402 says `insufficient_credits` / "Not enough credits available".
	const outOfCredits =
		!canPurchase &&
		isAbCodeManagedProvider(providerId) &&
		/insufficient_credits|not enough credits/i.test(description) &&
		!description.includes(AB_CODE_CREDIT_PURCHASES_ENDED_HINT);
	const failure = description
		? description.startsWith("The run failed")
			? description
			: `The run failed: ${description}`
		: "The run failed before a response was produced.";
	return [
		// End the API's sentence before the hint that follows it.
		outOfCredits && !/[.!?]$/.test(failure) ? `${failure}.` : failure,
		looksCredentialRelated && !description.includes(guidance) ? guidance : "",
		outOfCredits ? AB_CODE_CREDIT_PURCHASES_ENDED_HINT : "",
	]
		.filter(Boolean)
		.join(" ");
}
