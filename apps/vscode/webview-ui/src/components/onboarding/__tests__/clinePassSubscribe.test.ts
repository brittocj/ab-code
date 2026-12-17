import { describe, expect, it, vi } from "vitest"

vi.mock("@/services/grpc-client", () => ({
	UiServiceClient: {
		openUrl: vi.fn(() => Promise.resolve({})),
	},
}))

import { buildClinePassSubscribeUrl, buildClinePassSubscriptionPageUrl } from "../clinePassSubscribe"

describe("ClinePass subscription URLs", () => {
	it("falls back to the default app base URL", () => {
		expect(buildClinePassSubscribeUrl(undefined)).toBe("https://app.ab-code.bot/onboarding/individual-plan")
		expect(buildClinePassSubscriptionPageUrl(undefined)).toBe("https://app.ab-code.bot/dashboard/subscription?personal=true")
	})

	it("preserves a path-prefixed app base URL", () => {
		expect(buildClinePassSubscribeUrl("https://proxy.example.com/ab-code")).toBe(
			"https://proxy.example.com/ab-code/onboarding/individual-plan",
		)
		expect(buildClinePassSubscriptionPageUrl("https://proxy.example.com/ab-code")).toBe(
			"https://proxy.example.com/ab-code/dashboard/subscription?personal=true",
		)
	})

	it("trims trailing slashes from the base URL", () => {
		expect(buildClinePassSubscribeUrl("https://app.ab-code.bot/")).toBe("https://app.ab-code.bot/onboarding/individual-plan")
	})
})
