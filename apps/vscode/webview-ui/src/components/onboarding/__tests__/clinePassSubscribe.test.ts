import { describe, expect, it, vi } from "vitest"

vi.mock("@/services/grpc-client", () => ({
	UiServiceClient: {
		openUrl: vi.fn(() => Promise.resolve({})),
	},
}))

import { buildAbCodePassSubscribeUrl, buildAbCodePassSubscriptionPageUrl } from "../abCodePassSubscribe"

describe("AbCodePass subscription URLs", () => {
	it("falls back to the default app base URL", () => {
		expect(buildAbCodePassSubscribeUrl(undefined)).toBe("https://app.ab-code.bot/onboarding/individual-plan")
		expect(buildAbCodePassSubscriptionPageUrl(undefined)).toBe("https://app.ab-code.bot/dashboard/subscription?personal=true")
	})

	it("preserves a path-prefixed app base URL", () => {
		expect(buildAbCodePassSubscribeUrl("https://proxy.example.com/ab-code")).toBe(
			"https://proxy.example.com/ab-code/onboarding/individual-plan",
		)
		expect(buildAbCodePassSubscriptionPageUrl("https://proxy.example.com/ab-code")).toBe(
			"https://proxy.example.com/ab-code/dashboard/subscription?personal=true",
		)
	})

	it("trims trailing slashes from the base URL", () => {
		expect(buildAbCodePassSubscribeUrl("https://app.ab-code.bot/")).toBe("https://app.ab-code.bot/onboarding/individual-plan")
	})
})
