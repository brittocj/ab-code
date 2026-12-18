import {
	AB_CODE_PROVIDER_ANNOUNCEMENT_URL,
	AB_CODE_PROVIDER_END_DATE,
	AB_CODE_PROVIDER_REFUNDS_URL,
} from "@ab-code/shared";
import { describe, expect, it } from "vitest";
import {
	AB_CODE_PROVIDER_REMOVED_GUIDANCE,
	AbCodeProviderRemovedError,
	abCodeProviderRemovedMessage,
	getAbCodeProviderStageNotice,
	isAbCodeProviderRemoved,
} from "./ab-code-provider-stage";

describe("isAbCodeProviderRemoved", () => {
	it.each(["ab-code", "ab-code-pass"])("blocks only removed %s", (provider) => {
		expect(isAbCodeProviderRemoved(provider, { stage: "warning" })).toBe(false);
		expect(isAbCodeProviderRemoved(provider, { stage: "removed" })).toBe(true);
		expect(isAbCodeProviderRemoved("anthropic", { stage: "removed" })).toBe(
			false,
		);
	});

	it("uses a typed error with the guidance", () => {
		const error = new AbCodeProviderRemovedError();
		expect(error).toBeInstanceOf(AbCodeProviderRemovedError);
		expect(error.message).toBe(
			`AB Code credits and AbCodePass ended on ${AB_CODE_PROVIDER_END_DATE}. Choose another provider with /settings or \`ab-code auth\` to continue. Your tasks and settings are not affected.`,
		);
	});

	it("leads with the PostHog title when one is set", () => {
		const stage = {
			stage: "removed",
			announcement: {
				title: "AB Code credits and AbCodePass ended on May 1, 2027",
			},
		} as const;
		expect(abCodeProviderRemovedMessage(stage)).toBe(
			`AB Code credits and AbCodePass ended on May 1, 2027. ${AB_CODE_PROVIDER_REMOVED_GUIDANCE}`,
		);
		expect(new AbCodeProviderRemovedError(stage).message).toBe(
			abCodeProviderRemovedMessage(stage),
		);
	});
});

describe("getAbCodeProviderStageNotice", () => {
	it("shows only for AB Code providers in the warning and removed stages", () => {
		expect(
			getAbCodeProviderStageNotice("anthropic", { stage: "warning" }),
		).toBeUndefined();
		expect(
			getAbCodeProviderStageNotice("ab-code", { stage: "paused" }),
		).toBeUndefined();
		expect(
			getAbCodeProviderStageNotice("ab-code-pass", { stage: "removed" }),
		).toMatchObject({
			id: "ab-code-cli-ab-code-provider-removed",
			title: `AB Code credits and AbCodePass ended on ${AB_CODE_PROVIDER_END_DATE}`,
			providerStage: "removed",
		});
	});

	it("uses the shared copy and links, with payload overrides", () => {
		expect(getAbCodeProviderStageNotice("ab-code", { stage: "warning" })).toEqual({
			id: "ab-code-cli-ab-code-provider-warning",
			title: `AB Code credits and AbCodePass end on ${AB_CODE_PROVIDER_END_DATE}`,
			body: expect.stringContaining(
				`here: ${AB_CODE_PROVIDER_ANNOUNCEMENT_URL}\n\nYou can keep using your AB Code account until ${AB_CODE_PROVIDER_END_DATE}.`,
			),
			url: AB_CODE_PROVIDER_ANNOUNCEMENT_URL,
			openLabel: "Read the announcement",
			refundsUrl: AB_CODE_PROVIDER_REFUNDS_URL,
			anyView: true,
			providerStage: "warning",
		});
		const notice = getAbCodeProviderStageNotice("ab-code", {
			stage: "warning",
			announcement: {
				message: "Custom",
				supportUrl: "https://example.com/support",
			},
		});
		expect(notice).toMatchObject({
			title: `AB Code credits and AbCodePass end on ${AB_CODE_PROVIDER_END_DATE}`,
			body: "Custom",
			url: "https://example.com/support",
			refundsUrl: AB_CODE_PROVIDER_REFUNDS_URL,
		});
	});
});
