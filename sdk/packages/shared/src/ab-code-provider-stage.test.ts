import { describe, expect, it } from "vitest";
import {
	AB_CODE_PROVIDER_ANNOUNCEMENT_URL,
	AB_CODE_PROVIDER_REFUNDS_URL,
	abCodeProviderCapabilities,
	abCodeProviderStageNotice,
	abCodeProviderStageTitle,
	resolveAbCodeProviderStage,
} from "./ab-code-provider-stage";

const payload = {
	title: " Title ",
	message: " Message ",
	supportUrl: "https://example.com/support",
};

describe("resolveAbCodeProviderStage", () => {
	it.each([
		false,
		undefined,
		null,
		"",
	])("returns no stage when the flag is off (%s)", (variant) => {
		expect(resolveAbCodeProviderStage(variant, payload)).toBeUndefined();
	});

	it.each([
		["paused", "paused"],
		["warning", "warning"],
		["removed", "removed"],
		[true, "paused"],
		["unknown", "paused"],
	])("maps variant %s to %s", (variant, stage) => {
		expect(resolveAbCodeProviderStage(variant)).toEqual({ stage });
	});

	it("accepts a JSON payload and trims the copy", () => {
		expect(
			resolveAbCodeProviderStage("warning", JSON.stringify(payload)),
		).toEqual({
			stage: "warning",
			announcement: {
				title: "Title",
				message: "Message",
				supportUrl: "https://example.com/support",
			},
		});
	});

	it.each([
		[{ ...payload, title: " " }, "title"],
		[{ ...payload, message: 3 }, "message"],
		[{ ...payload, supportUrl: "http://example.com" }, "supportUrl"],
		[{ ...payload, supportUrl: "https://user:pass@example.com" }, "supportUrl"],
		[{ ...payload, supportUrl: "javascript:alert(1)" }, "supportUrl"],
	] as const)("drops only the invalid field %#", (invalid, field) => {
		const announcement = resolveAbCodeProviderStage(
			"warning",
			invalid,
		)?.announcement;
		expect(announcement).not.toHaveProperty(field);
		expect(Object.keys(announcement ?? {})).toHaveLength(2);
	});

	it("keeps the stage with a malformed payload", () => {
		expect(resolveAbCodeProviderStage("removed", "not json")).toEqual({
			stage: "removed",
		});
	});
});

describe("abCodeProviderCapabilities", () => {
	it("opens everything without a stage and closes more at each stage", () => {
		expect(abCodeProviderCapabilities(undefined)).toEqual({
			canSignUp: true,
			canPurchase: true,
			canStartCloud: true,
			showNotice: false,
			canUseAbCodeProvider: true,
			canUseConnectors: true,
		});
		expect(abCodeProviderCapabilities({ stage: "paused" })).toMatchObject({
			canSignUp: false,
			showNotice: false,
			canUseAbCodeProvider: true,
		});
		expect(abCodeProviderCapabilities({ stage: "warning" })).toMatchObject({
			showNotice: true,
			canUseAbCodeProvider: true,
		});
		expect(abCodeProviderCapabilities({ stage: "removed" })).toMatchObject({
			showNotice: true,
			canUseAbCodeProvider: false,
			canUseConnectors: false,
		});
	});
});

describe("abCodeProviderStageNotice", () => {
	it.each([
		undefined,
		{ stage: "paused" } as const,
	])("has no notice for %s", (state) => {
		expect(abCodeProviderStageNotice(state, "tasks")).toBeUndefined();
	});

	it("uses the built-in copy and links", () => {
		const warning = abCodeProviderStageNotice({ stage: "warning" }, "tasks");
		expect(warning).toMatchObject({
			stage: "warning",
			title: abCodeProviderStageTitle("warning"),
			announcementUrl: AB_CODE_PROVIDER_ANNOUNCEMENT_URL,
			refundsUrl: AB_CODE_PROVIDER_REFUNDS_URL,
		});
		expect(warning?.message).toContain(
			`read full announcement and timeline here: ${AB_CODE_PROVIDER_ANNOUNCEMENT_URL}\n\n`,
		);
		expect(warning?.message).toContain("Your local tasks will stay available.");
		expect(
			abCodeProviderStageNotice({ stage: "warning" }, "conversations")?.message,
		).toContain("Your local conversations and projects will stay available.");
		const removed = abCodeProviderStageNotice(
			{ stage: "removed" },
			"conversations",
		);
		expect(removed?.title).toContain("ended on");
		expect(removed?.message).toContain("Your conversations and settings");
	});

	it("names the payload title in removed-stage messages", () => {
		const state = resolveAbCodeProviderStage("removed", {
			title: "AB Code ended on May 1.",
		});
		expect(abCodeProviderStageTitle("removed", state)).toBe(
			"AB Code ended on May 1",
		);
		// A title for another stage does not leak in.
		expect(abCodeProviderStageTitle("warning", state)).toBe(
			abCodeProviderStageTitle("warning"),
		);
	});

	it("lets the payload override the title, message and announcement link", () => {
		expect(
			abCodeProviderStageNotice(
				resolveAbCodeProviderStage("warning", payload),
				"tasks",
			),
		).toMatchObject({
			title: "Title",
			message: "Message",
			announcementUrl: "https://example.com/support",
			refundsUrl: AB_CODE_PROVIDER_REFUNDS_URL,
		});
	});
});
