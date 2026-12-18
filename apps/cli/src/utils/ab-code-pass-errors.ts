import {
	type AbCodeSubscriptionPlan,
	extractAbCodeFreeModelLimitResetTime,
	extractAbCodePassLimitMessage,
	getAbCodeOrgIndividualInferenceSubscriptionMessage,
	isAbCodeFreeModelLimitError,
	isAbCodeFreeModelLimitMessage,
	isAbCodeModelNotFoundMessage,
	isAbCodeNotSubscribedError,
	isAbCodeNotSubscribedMessage,
	isAbCodeOrgIndividualInferenceSubscriptionError,
	isAbCodeOrgIndividualInferenceSubscriptionMessage,
	isAbCodePassLimitError,
	isAbCodePassLimitMessage,
} from "@ab-code/core";

import { AB_CODE_PASS_CLOSED, getAbCodeEnvironmentConfig } from "@ab-code/shared";
import {
	CHOOSE_ANOTHER_PROVIDER,
	getAbCodeProviderCapabilities,
} from "./ab-code-provider-stage";

export { getAbCodeOrgIndividualInferenceSubscriptionMessage };

export function getCliSubscriptionUrl(): string {
	return new URL(
		`/dashboard/subscription?personal=true`,
		getAbCodeEnvironmentConfig().appBaseUrl,
	).toString();
}

export const CLI_AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE = `${AB_CODE_PASS_CLOSED} ${CHOOSE_ANOTHER_PROVIDER} to continue.`;

export function getCliNotSubscribedMessage(
	{ canPurchase } = getAbCodeProviderCapabilities(),
): string {
	if (!canPurchase) return CLI_AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE;
	return `No access to AbCodePass subscription models yet. Subscribe to AbCodePass, the low cost open weights model coding plan: ${getCliSubscriptionUrl()}`;
}

export function getCliAbCodePassLimitMessage(message: string): string {
	const detail = getAbCodePassLimitDetailMessage(message) ?? message.trim();
	const lines = [
		"AbCodePass limit reached",
		detail,
		"Switch to AB Code usage-based billing and retry with the AB Code provider.",
		"Interactive CLI: open the model selector with /model, choose AB Code, then retry.",
		"Headless CLI: rerun with --provider ab-code.",
	];
	return lines.filter((line) => line.trim().length > 0).join("\n");
}

const AB_CODE_FREE_MODEL_PREFIX = "ab-code-free/";
const AB_CODE_FREE_PROMOTION_ENDED_HEADER = "Free model promotion ended";
const AB_CODE_FREE_MODEL_LIMIT_HEADER = "Daily free model limit reached";

export function getCliAbCodeFreePromotionEndedMessage(): string {
	return [
		AB_CODE_FREE_PROMOTION_ENDED_HEADER,
		"The free promotion for this model has ended and it is no longer available.",
		"Select another model to continue.",
		"Open the model selector with /model.",
	].join("\n");
}

export function getCliAbCodeFreeModelLimitMessage(message: string): string {
	const resetTime = extractAbCodeFreeModelLimitResetTime(message);
	return [
		AB_CODE_FREE_MODEL_LIMIT_HEADER,
		"You've reached today's free usage limit for this model.",
		resetTime
			? `Try again in ${resetTime} or select another model.`
			: "Try again later or select another model.",
		"Open the model selector with /model.",
	].join("\n");
}

export function getIndividualPlanFeatures(
	plans: AbCodeSubscriptionPlan[],
): string[] {
	const planWithFeatures = plans.find((plan) => plan.interval === "Monthly");

	return planWithFeatures?.features?.included ?? [];
}

function isFormattedAbCodePassSubscriptionMessage(message: string): boolean {
	const normalized = message.trim().toLowerCase();
	return (
		message.trim() === CLI_AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE ||
		(normalized.includes("no access to abCodepass subscription models yet") &&
			normalized.includes("subscribe to abCodepass"))
	);
}

export function isAbCodePassSubscriptionError(error: unknown): boolean {
	if (isAbCodeNotSubscribedError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "AbCodeNotSubscribedError" ||
			isAbCodeNotSubscribedMessage(error.message) ||
			isFormattedAbCodePassSubscriptionMessage(error.message)
		);
	}
	return (
		typeof error === "string" &&
		(isAbCodeNotSubscribedMessage(error) ||
			isFormattedAbCodePassSubscriptionMessage(error))
	);
}

export function isAbCodeOrgIndividualInferenceSubscriptionErrorMessage(
	error: unknown,
): boolean {
	if (isAbCodeOrgIndividualInferenceSubscriptionError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "AbCodeOrgIndividualInferenceSubscriptionError" ||
			isAbCodeOrgIndividualInferenceSubscriptionMessage(error.message) ||
			error.message === getAbCodeOrgIndividualInferenceSubscriptionMessage()
		);
	}
	return (
		typeof error === "string" &&
		(isAbCodeOrgIndividualInferenceSubscriptionMessage(error) ||
			error === getAbCodeOrgIndividualInferenceSubscriptionMessage())
	);
}

export function getAbCodePassLimitDetailMessage(
	error: unknown,
): string | undefined {
	return extractAbCodePassLimitMessage(
		error instanceof Error ? error.message : String(error),
	);
}

export function isAbCodePassLimitErrorMessage(error: unknown): boolean {
	if (isAbCodePassLimitError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "AbCodePassLimitError" ||
			isAbCodePassLimitMessage(error.message)
		);
	}
	return typeof error === "string" && isAbCodePassLimitMessage(error);
}

// Detects that a deleted free model was requested: the backend answers "model
// not found" once a free promotion ends and the ab-code-free/ model is removed.
// The modelId gate keeps regular model-not-found errors on their generic path.
export function isAbCodeFreePromotionEndedErrorMessage(
	error: unknown,
	modelId?: string,
): boolean {
	const message =
		error instanceof Error
			? error.message
			: typeof error === "string"
				? error
				: "";
	if (
		message
			.toLowerCase()
			.includes(AB_CODE_FREE_PROMOTION_ENDED_HEADER.toLowerCase())
	) {
		return true;
	}
	if (!modelId?.startsWith(AB_CODE_FREE_MODEL_PREFIX)) {
		return false;
	}
	return isAbCodeModelNotFoundMessage(message);
}

export function isAbCodeFreeModelLimitErrorMessage(error: unknown): boolean {
	if (isAbCodeFreeModelLimitError(error)) {
		return true;
	}
	if (error instanceof Error) {
		return (
			error.name === "AbCodeFreeModelLimitError" ||
			isAbCodeFreeModelLimitMessage(error.message)
		);
	}
	return (
		typeof error === "string" &&
		(error
			.toLowerCase()
			.includes(AB_CODE_FREE_MODEL_LIMIT_HEADER.toLowerCase()) ||
			isAbCodeFreeModelLimitMessage(error))
	);
}

export function formatCliErrorMessage(
	error: unknown,
	options?: { modelId?: string },
): string {
	if (isAbCodePassSubscriptionError(error)) {
		return getCliNotSubscribedMessage();
	}
	if (isAbCodeOrgIndividualInferenceSubscriptionErrorMessage(error)) {
		return getAbCodeOrgIndividualInferenceSubscriptionMessage();
	}
	if (isAbCodePassLimitErrorMessage(error)) {
		return getCliAbCodePassLimitMessage(
			error instanceof Error ? error.message : String(error),
		);
	}
	if (isAbCodeFreeModelLimitErrorMessage(error)) {
		return getCliAbCodeFreeModelLimitMessage(
			error instanceof Error ? error.message : String(error),
		);
	}
	if (isAbCodeFreePromotionEndedErrorMessage(error, options?.modelId)) {
		return getCliAbCodeFreePromotionEndedMessage();
	}
	if (error instanceof Error) {
		return error.message;
	}
	return String(error);
}
