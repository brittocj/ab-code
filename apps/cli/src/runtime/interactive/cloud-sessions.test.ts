import { describe, expect, it } from "vitest";
import { abCodeProviderCapabilities } from "../../utils/ab-code-provider-stage";
import { isCloudSessionsEnabled } from "./cloud-sessions";

describe("isCloudSessionsEnabled", () => {
	const optedIn = { AB_CODE_CLOUD_SESSIONS: "1" };

	it("follows the opt-in without a AB Code provider stage", () => {
		expect(
			isCloudSessionsEnabled(optedIn, abCodeProviderCapabilities(undefined)),
		).toBe(true);
		expect(
			isCloudSessionsEnabled({}, abCodeProviderCapabilities(undefined)),
		).toBe(false);
	});

	it.each([
		"paused",
		"warning",
		"removed",
	] as const)("stops new cloud sessions in the %s stage", (stage) => {
		expect(
			isCloudSessionsEnabled(optedIn, abCodeProviderCapabilities({ stage })),
		).toBe(false);
	});
});
