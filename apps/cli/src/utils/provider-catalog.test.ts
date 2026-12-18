import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
	listLocalProviders: vi.fn(async () => ({
		providers: [{ id: "ab-code" }, { id: "ab-code-pass" }, { id: "anthropic" }],
		settingsPath: "",
	})),
	stage: undefined as string | undefined,
}));

vi.mock("./feature-flags", () => ({
	AB_CODE_PROVIDER_STAGE_FLAG: "cli-ab-code-provider-stage",
	getCliFeatureFlagsService: () => ({
		getCacheSnapshot: () => ({
			flagsPayload: {
				featureFlags: { "cli-ab-code-provider-stage": mocks.stage },
			},
		}),
	}),
}));

vi.mock("@ab-code/core", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@ab-code/core")>();
	return {
		...actual,
		listLocalProviders: mocks.listLocalProviders,
	};
});

describe("listLocalProviders", () => {
	it("enables AbCodePass when listing the SDK provider list", async () => {
		const { listLocalProviders } = await import("./provider-catalog");
		const manager = {} as never;

		await listLocalProviders(manager);

		expect(mocks.listLocalProviders).toHaveBeenCalledWith(manager, {
			isAbCodePassEnabled: true,
		});
	});

	it("hides AB Code providers only once they are removed", async () => {
		const { listLocalProviders } = await import("./provider-catalog");
		const ids = async () =>
			(await listLocalProviders({} as never)).providers.map((p) => p.id);

		mocks.stage = "warning";
		expect(await ids()).toEqual(["ab-code", "ab-code-pass", "anthropic"]);
		mocks.stage = "removed";
		expect(await ids()).toEqual(["anthropic"]);
	});
});
