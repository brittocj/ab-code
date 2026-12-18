import { describe, expect, it } from "vitest";
import { isAbCodePassLimitMessage } from "../index.browser";
import {
	extractAbCodeFreeModelLimitResetTime,
	extractAbCodePassLimitMessage,
	isAbCodeFreeModelLimitMessage,
} from "./errors";

describe("isAbCodePassLimitMessage", () => {
	it("matches the AbCodePass weekly limit message", () => {
		const message =
			"You have reached your weekly AbCodepass limit. The limit resets in 7d, please try again later.";
		expect(isAbCodePassLimitMessage(message)).toBe(true);
	});

	it("matches the 5-hour AbCodePass limit message", () => {
		const message =
			"You have reached your 5-hour AbCodepass limit. The limit resets in 5h, please try again later.";
		expect(isAbCodePassLimitMessage(message)).toBe(true);
	});

	it("handles tab-heavy non-matches without regex backtracking", () => {
		expect(
			isAbCodePassLimitMessage(`You have reached your\t${"\t".repeat(10_000)}`),
		).toBe(false);
		expect(
			isAbCodePassLimitMessage(`You have reached your\t-${"\t".repeat(10_000)}`),
		).toBe(false);
		expect(
			isAbCodePassLimitMessage(
				`You have reached your\t-\tAbCodepass limit.The limit resets in\t${"\t".repeat(10_000)}`,
			),
		).toBe(false);
	});
});

describe("extractAbCodePassLimitMessage", () => {
	it("extracts the AbCodePass weekly limit message", () => {
		const message =
			"You have reached your weekly AbCodepass limit. The limit resets in 7d, please try again later.";

		const extracted = extractAbCodePassLimitMessage(`Error: ${message}`);
		expect(extracted).toBe(message);
	});

	it("extracts the 5-hour AbCodePass limit message", () => {
		const message =
			"You have reached your 5-hour AbCodepass limit. The limit resets in 5h, please try again later.";

		const extracted = extractAbCodePassLimitMessage(`Error: ${message}`);
		expect(extracted).toBe(message);
	});
});

describe("AB Code free model limit messages", () => {
	const message =
		"Daily free limit reached on model deepseek/deepseek-v4-flash. Try again in 23h 59m";

	it("detects the message in an HTTP error", () => {
		const error = `Error: Error 429: ${message}`;
		expect(isAbCodeFreeModelLimitMessage(error)).toBe(true);
		expect(extractAbCodeFreeModelLimitResetTime(error)).toBe("23h 59m");
	});

	it("does not match unrelated daily limits", () => {
		expect(
			isAbCodeFreeModelLimitMessage(
				"Your daily spend limit has been reached. Try again in 23h 59m",
			),
		).toBe(false);
	});
});
