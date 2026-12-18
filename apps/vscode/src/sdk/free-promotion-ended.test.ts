import { describe, expect, it } from "vitest"
import { AbCodeError, AbCodeErrorType } from "../services/error/AbCodeError"
import { reshapeErrorForWebview } from "./message-translator"

// Once a free promotion ends the ab-code-free/ model is removed from the catalog
// and the backend answers "model not found". These tests pin the host-side
// detection that turns that answer into the webview's promotion-ended card.
describe("reshapeErrorForWebview - free promotion ended", () => {
	it("stamps the promotion-ended code when a ab-code-free model answers model-not-found", () => {
		const payload = reshapeErrorForWebview({ message: "Error 404: Model not found" }, "ab-code", "ab-code-free/glm-5")

		const parsed = JSON.parse(payload)
		expect(parsed.code).toBe("ab_code_free_promotion_ended")
		expect(parsed.modelId).toBe("ab-code-free/glm-5")
		expect(parsed.providerId).toBe("ab-code")
		expect(parsed.details?.code).toBe("ab_code_free_promotion_ended")
	})

	it("keeps the selected provider id, so ab-code-pass selections stay attributed", () => {
		const payload = reshapeErrorForWebview({ message: "Model not found" }, "ab-code-pass", "ab-code-free/glm-5")

		expect(JSON.parse(payload).providerId).toBe("ab-code-pass")
	})

	it("round-trips into the webview's AbCodeFreePromotionEnded classification", () => {
		const payload = reshapeErrorForWebview({ message: "Error 404: Model not found" }, "ab-code", "ab-code-free/glm-5")

		const abCodeError = AbCodeError.parse(payload)
		expect(abCodeError && AbCodeError.getErrorType(abCodeError)).toBe(AbCodeErrorType.AbCodeFreePromotionEnded)
	})

	it("leaves model-not-found for a paid model on the generic guidance path", () => {
		const payload = reshapeErrorForWebview({ message: "Model not found" }, "ab-code", "deepseek/deepseek-v4-flash")

		expect(payload).toBe(
			"Model not found The model may be retired or unavailable on your account, or the model ID or base URL may be wrong. Check the model ID and base URL in API Configuration settings, or switch to a different model, then retry.",
		)
	})

	it("leaves model-not-found on the generic guidance path when the model id is unknown", () => {
		const payload = reshapeErrorForWebview({ message: "Model not found" }, "ab-code")

		expect(payload).toContain("Check the model ID and base URL")
	})

	it("does not touch unrelated errors from a ab-code-free model", () => {
		expect(reshapeErrorForWebview({ message: "socket hang up" }, "ab-code", "ab-code-free/glm-5")).toBe("socket hang up")
	})
})
