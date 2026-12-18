import { BannerActionType, type BannerCardData } from "@shared/ab-code/banner"
import { describe, expect, it } from "vitest"
import { pushesAbCodeProvider } from "../WelcomeSection"

const banner = (overrides: Partial<BannerCardData> = {}): BannerCardData => ({
	id: "b",
	title: "t",
	description: "d",
	...overrides,
})

describe("pushesAbCodeProvider", () => {
	it("keeps banners that only target signed-in users", () => {
		expect(pushesAbCodeProvider(banner({ isAbCodeUserOnly: true }))).toBe(false)
	})

	it("keeps banners that open settings for another provider", () => {
		expect(
			pushesAbCodeProvider(banner({ actions: [{ title: "x", action: BannerActionType.ShowApiSettings, arg: "openai" }] })),
		).toBe(false)
	})

	it.each([
		{ action: BannerActionType.ShowAccount },
		{ action: BannerActionType.SetModel, arg: "anthropic/claude" },
		{ action: BannerActionType.ShowApiSettings, arg: "ab-code" },
		{ action: BannerActionType.ShowApiSettings, arg: "ab-code-pass" },
	])("hides banners that push AB Code ($action $arg)", (action) => {
		expect(pushesAbCodeProvider(banner({ actions: [{ title: "x", ...action }] }))).toBe(true)
	})
})
