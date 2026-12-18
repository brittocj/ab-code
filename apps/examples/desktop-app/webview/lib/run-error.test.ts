import { describe, expect, it } from "vitest";
import {
	AB_CODE_PROVIDER_REMOVED_MESSAGE,
	abCodeProviderRemovedMessage,
} from "./ab-code-provider-stage";
import {
	AB_CODE_CREDIT_PURCHASES_ENDED_HINT,
	AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE,
	formatRunError,
	needsAnotherProvider,
	withoutAbCodePassOffer,
} from "./run-error";

describe("formatRunError", () => {
	it.each([
		"API key expired",
		"The run failed because the API key expired",
		"The run failed: Unauthorized",
	])("adds guidance exactly once for %s", (detail) => {
		const auth = { providerId: "openrouter" };
		const formatted = formatRunError(detail, "openrouter", auth);
		expect(formatted).toContain("Settings → Providers");
		expect(formatted.match(/The run failed/g)).toHaveLength(1);
		expect(formatRunError(formatted, "openrouter", auth)).toBe(formatted);
	});
	it("does not suggest changing credentials for a token limit", () => {
		expect(
			formatRunError("The run failed: maximum context tokens exceeded"),
		).not.toContain("Settings");
	});
});

it.each([
	"session expired",
	"not logged in",
	"Please /login",
	"Please authenticate",
])("preserves CLI guidance for %s", (detail) => {
	const auth = { providerId: "claude-code", localCli: { command: "claude" } };
	const text = formatRunError(detail, "claude-code", auth);
	expect(text).toContain("`claude` CLI");
	expect(text).not.toContain("Settings");
	expect(formatRunError(text, "claude-code", auth)).toBe(text);
});

it("uses neutral guidance when restored errors have no auth metadata", () => {
	const text = formatRunError("session expired", "claude-code");
	expect(text).toContain("your provider's authentication method");
	expect(text).not.toContain("Settings");
	expect(formatRunError(text, "claude-code")).toBe(text);
});

describe("AbCodePass offer once purchases stop", () => {
	const sdkError =
		"No access to AbCodePass subscription models yet. Subscribe to AbCodePass, the low cost open weights model coding plan: https://app.ab-code.bot/dashboard/subscription?personal=true";
	it("keeps the subscribe text while purchases are open", () => {
		expect(formatRunError(sdkError, "ab-code-pass")).toContain("Subscribe");
	});
	it("replaces it with no link once purchases stop", () => {
		const text = formatRunError(sdkError, "ab-code-pass", undefined, false);
		expect(text).toBe(
			"AbCodePass is no longer accepting new subscribers. Choose another provider to continue.",
		);
		expect(text).toBe(AB_CODE_PASS_SUBSCRIBERS_ONLY_MESSAGE);
		expect(withoutAbCodePassOffer(sdkError, false)).toBe(text);
		expect(needsAnotherProvider(text)).toBe(true);
	});
	it("leaves other errors unchanged", () => {
		expect(withoutAbCodePassOffer("Unauthorized", false)).toBe("Unauthorized");
	});
});

describe("AB Code provider stage errors", () => {
	it("shows the removed block as guidance, without the failure prefix", () => {
		expect(AB_CODE_PROVIDER_REMOVED_MESSAGE).toBe(
			"AB Code credits and AbCodePass ended on January 15, 2027. Choose another provider to continue. Your conversations and settings are not affected.",
		);
		for (const detail of [
			AB_CODE_PROVIDER_REMOVED_MESSAGE,
			`The run failed: ${AB_CODE_PROVIDER_REMOVED_MESSAGE}`,
		]) {
			expect(formatRunError(detail, "ab-code")).toBe(
				AB_CODE_PROVIDER_REMOVED_MESSAGE,
			);
		}
		expect(needsAnotherProvider(AB_CODE_PROVIDER_REMOVED_MESSAGE)).toBe(true);
	});

	it("leads the removed block with the PostHog title", () => {
		const message = abCodeProviderRemovedMessage({
			stage: "removed",
			announcement: {
				title: "AB Code credits and AbCodePass ended on May 1, 2027",
			},
		});
		expect(message).toBe(
			"AB Code credits and AbCodePass ended on May 1, 2027. Choose another provider to continue. Your conversations and settings are not affected.",
		);
		expect(formatRunError(`The run failed: ${message}`, "ab-code")).toBe(message);
		expect(needsAnotherProvider(message)).toBe(true);
	});

	it("explains out-of-credits failures once purchases stop", () => {
		const detail = "Not enough credits available";
		expect(formatRunError(detail, "ab-code")).toBe(
			"The run failed: Not enough credits available",
		);
		const text = formatRunError(detail, "ab-code", undefined, false);
		expect(text).toBe(
			"The run failed: Not enough credits available. Credit purchases have ended. Choose another provider to continue.",
		);
		expect(text.endsWith(AB_CODE_CREDIT_PURCHASES_ENDED_HINT)).toBe(true);
		expect(formatRunError(text, "ab-code", undefined, false)).toBe(text);
		expect(needsAnotherProvider(text)).toBe(true);
		// Other providers' credit errors are theirs to fix.
		expect(formatRunError(detail, "openrouter", undefined, false)).toBe(
			"The run failed: Not enough credits available",
		);
		expect(needsAnotherProvider("The run failed: Unauthorized")).toBe(false);
	});
});
