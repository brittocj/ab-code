import {
	CLINE_PROVIDER_ANNOUNCEMENT_URL,
	CLINE_PROVIDER_END_DATE,
	CLINE_PROVIDER_REFUNDS_URL,
} from "@ab-code/shared";
import { describe, expect, it } from "vitest";
import {
	CLINE_PROVIDER_REMOVED_GUIDANCE,
	ClineProviderRemovedError,
	clineProviderRemovedMessage,
	getClineProviderStageNotice,
	isClineProviderRemoved,
} from "./ab-code-provider-stage";

describe("isClineProviderRemoved", () => {
	it.each(["ab-code", "ab-code-pass"])("blocks only removed %s", (provider) => {
		expect(isClineProviderRemoved(provider, { stage: "warning" })).toBe(false);
		expect(isClineProviderRemoved(provider, { stage: "removed" })).toBe(true);
		expect(isClineProviderRemoved("anthropic", { stage: "removed" })).toBe(
			false,
		);
	});

	it("uses a typed error with the guidance", () => {
		const error = new ClineProviderRemovedError();
		expect(error).toBeInstanceOf(ClineProviderRemovedError);
		expect(error.message).toBe(
			`AB Code credits and ClinePass ended on ${CLINE_PROVIDER_END_DATE}. Choose another provider with /settings or \`ab-code auth\` to continue. Your tasks and settings are not affected.`,
		);
	});

	it("leads with the PostHog title when one is set", () => {
		const stage = {
			stage: "removed",
			announcement: {
				title: "AB Code credits and ClinePass ended on May 1, 2027",
			},
		} as const;
		expect(clineProviderRemovedMessage(stage)).toBe(
			`AB Code credits and ClinePass ended on May 1, 2027. ${CLINE_PROVIDER_REMOVED_GUIDANCE}`,
		);
		expect(new ClineProviderRemovedError(stage).message).toBe(
			clineProviderRemovedMessage(stage),
		);
	});
});

describe("getClineProviderStageNotice", () => {
	it("shows only for AB Code providers in the warning and removed stages", () => {
		expect(
			getClineProviderStageNotice("anthropic", { stage: "warning" }),
		).toBeUndefined();
		expect(
			getClineProviderStageNotice("ab-code", { stage: "paused" }),
		).toBeUndefined();
		expect(
			getClineProviderStageNotice("ab-code-pass", { stage: "removed" }),
		).toMatchObject({
			id: "ab-code-cli-ab-code-provider-removed",
			title: `AB Code credits and ClinePass ended on ${CLINE_PROVIDER_END_DATE}`,
			providerStage: "removed",
		});
	});

	it("uses the shared copy and links, with payload overrides", () => {
		expect(getClineProviderStageNotice("ab-code", { stage: "warning" })).toEqual({
			id: "ab-code-cli-ab-code-provider-warning",
			title: `AB Code credits and ClinePass end on ${CLINE_PROVIDER_END_DATE}`,
			body: expect.stringContaining(
				`here: ${CLINE_PROVIDER_ANNOUNCEMENT_URL}\n\nYou can keep using your AB Code account until ${CLINE_PROVIDER_END_DATE}.`,
			),
			url: CLINE_PROVIDER_ANNOUNCEMENT_URL,
			openLabel: "Read the announcement",
			refundsUrl: CLINE_PROVIDER_REFUNDS_URL,
			anyView: true,
			providerStage: "warning",
		});
		const notice = getClineProviderStageNotice("ab-code", {
			stage: "warning",
			announcement: {
				message: "Custom",
				supportUrl: "https://example.com/support",
			},
		});
		expect(notice).toMatchObject({
			title: `AB Code credits and ClinePass end on ${CLINE_PROVIDER_END_DATE}`,
			body: "Custom",
			url: "https://example.com/support",
			refundsUrl: CLINE_PROVIDER_REFUNDS_URL,
		});
	});
});
