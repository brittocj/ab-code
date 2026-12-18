import { describe, expect, it } from "vitest";
import {
	CLI_AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE,
	formatCliErrorMessage,
	getCliAbCodeFreeModelLimitMessage,
	getCliAbCodePassLimitMessage,
	getCliNotSubscribedMessage,
	getAbCodeOrgIndividualInferenceSubscriptionMessage,
	getAbCodePassLimitDetailMessage,
	isAbCodeFreeModelLimitErrorMessage,
	isAbCodeFreePromotionEndedErrorMessage,
	isAbCodeOrgIndividualInferenceSubscriptionErrorMessage,
	isAbCodePassLimitErrorMessage,
	isAbCodePassSubscriptionError,
} from "./ab-code-pass-errors";
import { abCodeProviderCapabilities } from "./ab-code-provider-stage";

describe("ab-code-pass-errors", () => {
	it("recognizes both raw and formatted AbCodePass subscription messages", () => {
		expect(
			isAbCodePassSubscriptionError(
				"the user is not subscribed to required model plan",
			),
		).toBe(true);

		const sdkFormatted =
			"No access to AbCodePass subscription models yet. Subscribe to AbCodePass, the low cost open weights model coding plan: https://app.ab-code.bot/dashboard/subscription?personal=true";
		const formatted = getCliNotSubscribedMessage();
		expect(isAbCodePassSubscriptionError(sdkFormatted)).toBe(true);
		expect(isAbCodePassSubscriptionError(formatted)).toBe(true);
		expect(formatCliErrorMessage(new Error(sdkFormatted))).toBe(formatted);
		expect(formatCliErrorMessage(new Error(formatted))).toBe(formatted);
	});

	it("offers no AbCodePass subscription once purchases stop", () => {
		const message = getCliNotSubscribedMessage(
			abCodeProviderCapabilities({ stage: "paused" }),
		);
		expect(message).toBe(CLI_AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE);
		expect(message.toLowerCase()).not.toContain("subscribe to abCodepass");
		expect(message).not.toContain("http");
		expect(isAbCodePassSubscriptionError(message)).toBe(true);
	});

	it("recognizes and formats organization account individual subscription errors", () => {
		const raw =
			"403 Error 403: organization accounts cannot use individual model inference subscriptions";
		const formatted = getAbCodeOrgIndividualInferenceSubscriptionMessage();

		expect(isAbCodeOrgIndividualInferenceSubscriptionErrorMessage(raw)).toBe(
			true,
		);
		expect(
			isAbCodeOrgIndividualInferenceSubscriptionErrorMessage(
				new Error(formatted),
			),
		).toBe(true);
		expect(formatCliErrorMessage(new Error(raw))).toBe(formatted);
		expect(formatCliErrorMessage(new Error(raw))).not.toContain(
			"deepseek-v4-flash",
		);
	});

	it("recognizes and formats AbCodePass period limit errors with usage-billing guidance", () => {
		const raw =
			"Error: You have reached your 5-hour AbCodepass limit. The limit resets in 5h, please try again later.";
		const detail =
			"You have reached your 5-hour AbCodepass limit. The limit resets in 5h, please try again later.";

		expect(isAbCodePassLimitErrorMessage(raw)).toBe(true);
		expect(isAbCodePassLimitErrorMessage(new Error(raw))).toBe(true);
		expect(getAbCodePassLimitDetailMessage(raw)).toBe(detail);
		expect(formatCliErrorMessage(new Error(raw))).toBe(
			getCliAbCodePassLimitMessage(raw),
		);
		expect(formatCliErrorMessage(new Error(raw))).toContain(
			"Switch to AB Code usage-based billing",
		);
		expect(formatCliErrorMessage(new Error(raw))).toContain("--provider ab-code");
	});

	it("recognizes and formats daily free model limits without usage-billing guidance", () => {
		const raw =
			"Error: Error 429: Daily free limit reached on model deepseek/deepseek-v4-flash. Try again in 23h 59m";

		expect(isAbCodeFreeModelLimitErrorMessage(raw)).toBe(true);
		expect(isAbCodeFreeModelLimitErrorMessage(new Error(raw))).toBe(true);
		expect(formatCliErrorMessage(new Error(raw))).toBe(
			getCliAbCodeFreeModelLimitMessage(raw),
		);
		expect(formatCliErrorMessage(new Error(raw))).not.toContain("Error 429");
		expect(formatCliErrorMessage(new Error(raw))).toContain(
			"Try again in 23h 59m",
		);
		expect(formatCliErrorMessage(new Error(raw))).toContain(
			"select another model",
		);
		expect(formatCliErrorMessage(new Error(raw))).not.toContain(
			"usage-based billing",
		);
		expect(
			isAbCodeFreeModelLimitErrorMessage(getCliAbCodeFreeModelLimitMessage(raw)),
		).toBe(true);
	});

	it("formats model-not-found errors for removed free models", () => {
		const raw = new Error("Error 404: model not found");

		expect(
			formatCliErrorMessage(raw, { modelId: "ab-code-free/retired-model" }),
		).toContain("Free model promotion ended");
		expect(
			isAbCodeFreePromotionEndedErrorMessage(
				formatCliErrorMessage(raw, { modelId: "ab-code-free/retired-model" }),
			),
		).toBe(true);
		expect(
			formatCliErrorMessage(raw, { modelId: "vendor/retired-model" }),
		).toBe(raw.message);
	});
});
