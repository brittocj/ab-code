import { getAbCodeEnvironmentConfig } from "@ab-code/shared";

export const AB_CODE_NOT_SUBSCRIBED_RESPONSE_MESSAGE =
	"the user is not subscribed to required model plan";
const AB_CODE_NOT_SUBSCRIBED_FORMATTED_MESSAGE_PREFIX =
	"no access to abCodepass subscription models yet. subscribe to abCodepass";
export const AB_CODE_ORG_INDIVIDUAL_INFERENCE_SUBSCRIPTION_RESPONSE_MESSAGE =
	"organization accounts cannot use individual model inference subscriptions";

const AB_CODE_PASS_LIMIT_PREFIX = "you have reached your";
const AB_CODE_PASS_LIMIT_MARKER = "abCodepass limit";
const AB_CODE_PASS_LIMIT_SUFFIX = "please try again later.";
const AB_CODE_FREE_MODEL_LIMIT_MARKER = "free limit reached on model";
const AB_CODE_FREE_MODEL_LIMIT_RETRY_MARKER = "try again in ";
const AB_CODE_MODEL_NOT_FOUND_MARKER = "model not found";

function findAbCodePassLimitMessageBounds(
	text: string,
): { start: number; end: number } | undefined {
	const normalized = text.toLowerCase();
	const start = normalized.indexOf(AB_CODE_PASS_LIMIT_PREFIX);
	if (start === -1) {
		return undefined;
	}

	const suffixStart = normalized.indexOf(AB_CODE_PASS_LIMIT_SUFFIX, start);
	if (suffixStart === -1) {
		return undefined;
	}

	const end = suffixStart + AB_CODE_PASS_LIMIT_SUFFIX.length;
	if (!normalized.slice(start, end).includes(AB_CODE_PASS_LIMIT_MARKER)) {
		return undefined;
	}

	return { start, end };
}

export function getAbCodePassSubscriptionUrl(): string {
	return `${new URL(
		"/dashboard/subscription?personal=true",
		getAbCodeEnvironmentConfig().appBaseUrl,
	).toString()}`;
}

export function getAbCodeNotSubscribedMessage(): string {
	return `No access to AbCodePass subscription models yet. Subscribe to AbCodePass, the low cost open weights model coding plan: ${getAbCodePassSubscriptionUrl()}`;
}

export class AbCodeNotSubscribedError extends Error {
	public readonly providerId?: string;

	constructor(providerId?: string) {
		super(getAbCodeNotSubscribedMessage());
		this.name = "AbCodeNotSubscribedError";
		this.providerId = providerId;
	}
}

export function getAbCodeOrgIndividualInferenceSubscriptionMessage(): string {
	return "Organization accounts cannot use AbCodePass subscriptions. Go to /account -> change account to switch to your personal account for AbCodePass";
}

export class AbCodeOrgIndividualInferenceSubscriptionError extends Error {
	public readonly providerId?: string;

	constructor(providerId?: string) {
		super(getAbCodeOrgIndividualInferenceSubscriptionMessage());
		this.name = "AbCodeOrgIndividualInferenceSubscriptionError";
		this.providerId = providerId;
	}
}

export class AbCodePassLimitError extends Error {
	public readonly providerId?: string;

	constructor(message: string, providerId?: string) {
		super(message);
		this.name = "AbCodePassLimitError";
		this.providerId = providerId;
	}
}

export class AbCodeFreeModelLimitError extends Error {
	public readonly providerId?: string;

	constructor(message: string, providerId?: string) {
		super(message);
		this.name = "AbCodeFreeModelLimitError";
		this.providerId = providerId;
	}
}

export function isAbCodeNotSubscribedError(
	error: unknown,
): error is AbCodeNotSubscribedError {
	return error instanceof AbCodeNotSubscribedError;
}

export function isAbCodeOrgIndividualInferenceSubscriptionError(
	error: unknown,
): error is AbCodeOrgIndividualInferenceSubscriptionError {
	return error instanceof AbCodeOrgIndividualInferenceSubscriptionError;
}

export function isAbCodePassLimitError(
	error: unknown,
): error is AbCodePassLimitError {
	return error instanceof AbCodePassLimitError;
}

export function isAbCodeFreeModelLimitError(
	error: unknown,
): error is AbCodeFreeModelLimitError {
	return error instanceof AbCodeFreeModelLimitError;
}

export function isAbCodeNotSubscribedMessage(text: string): boolean {
	const normalized = text.trim().toLowerCase();
	return (
		normalized.includes(AB_CODE_NOT_SUBSCRIBED_RESPONSE_MESSAGE) ||
		normalized.includes(AB_CODE_NOT_SUBSCRIBED_FORMATTED_MESSAGE_PREFIX)
	);
}

export function isAbCodeOrgIndividualInferenceSubscriptionMessage(
	text: string,
): boolean {
	return text
		.toLowerCase()
		.includes(AB_CODE_ORG_INDIVIDUAL_INFERENCE_SUBSCRIPTION_RESPONSE_MESSAGE);
}

export function isAbCodePassLimitMessage(text: string): boolean {
	return findAbCodePassLimitMessageBounds(text) !== undefined;
}

export function extractAbCodePassLimitMessage(text: string): string | undefined {
	const bounds = findAbCodePassLimitMessageBounds(text);
	return bounds ? text.slice(bounds.start, bounds.end) : undefined;
}

export function isAbCodeFreeModelLimitMessage(text: string): boolean {
	return text.toLowerCase().includes(AB_CODE_FREE_MODEL_LIMIT_MARKER);
}

export function isAbCodeModelNotFoundMessage(text: string): boolean {
	return text.toLowerCase().includes(AB_CODE_MODEL_NOT_FOUND_MARKER);
}

export function extractAbCodeFreeModelLimitResetTime(
	text: string,
): string | undefined {
	const message = text.toLowerCase();
	const resetStart = message.indexOf(AB_CODE_FREE_MODEL_LIMIT_RETRY_MARKER);
	if (resetStart === -1) {
		return undefined;
	}

	const resetTime = message
		.slice(resetStart + AB_CODE_FREE_MODEL_LIMIT_RETRY_MARKER.length)
		.trim();
	return resetTime || undefined;
}
