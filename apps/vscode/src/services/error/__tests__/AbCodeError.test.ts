import { describe, it } from "bun:test"
import "should"
import { AbCodeError, AbCodeErrorType } from "../AbCodeError"

describe("AbCodeError", () => {
	describe("getErrorType", () => {
		it("should return QuotaExceeded when code is INFERENCE_CAP_ERROR", () => {
			const err = new AbCodeError({ message: "Inference cap reached", code: "INFERENCE_CAP_ERROR" })
			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.QuotaExceeded)
		})

		it("should return Entitlement for the SDK AbCodePass subscription message", () => {
			const err = new AbCodeError(
				"No access to AbCodePass subscription models yet. Subscribe to AbCodePass, the low cost open weights model coding plan:",
			)

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.Entitlement)
		})

		it("should return Entitlement for the SDK AbCodePass subscription message with a different app URL", () => {
			const err = new AbCodeError(
				"No access to AbCodePass subscription models yet. Subscribe to AbCodePass, the low cost open weights model coding plan:",
			)

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.Entitlement)
		})

		it("should return Entitlement for the raw required-plan message", () => {
			const err = new AbCodeError("403 Error 403: the user is not subscribed to required model plan")

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.Entitlement)
		})

		it("should classify the SDK org individual subscription message separately", () => {
			const err = new AbCodeError(
				"Organization accounts cannot use AbCodePass subscriptions. Go to /account -> change account to switch to your personal account for AbCodePass",
			)

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.OrgAbCodePassRestriction)
		})

		it("should classify the raw organization individual subscription message separately", () => {
			const err = new AbCodeError("403 Error 403: organization accounts cannot use individual model inference subscriptions")

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.OrgAbCodePassRestriction)
		})

		it("should classify AbCodePass period limit messages separately", () => {
			const err = new AbCodeError(
				"You have reached your weekly AbCodepass limit. The limit resets in 7d, please try again later.",
			)

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.AbCodePassLimit)
		})

		it("should classify nested AbCodePass period limit messages separately", () => {
			const err = new AbCodeError({
				message: "403 Error 403",
				error: {
					message: "You have reached your monthly AbCodePass limit. The limit resets in 12h, please try again later.",
				},
			})

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.AbCodePassLimit)
		})

		it("should classify daily AB Code free model limits separately", () => {
			const err = new AbCodeError(
				"Error: Error 429: Daily free limit reached on model deepseek/deepseek-v4-flash. Try again in 23h 59m",
			)

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.AbCodeFreeModelLimit)
		})

		it("should classify the host-stamped promotion-ended code as AbCodeFreePromotionEnded", () => {
			// reshapeErrorForWebview stamps this code when the active model is a
			// retired ab-code-free/ id (see message-translator).
			const err = new AbCodeError({
				message: "Model not found",
				code: "ab_code_free_promotion_ended",
			})

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.AbCodeFreePromotionEnded)
		})

		it("should classify model-not-found for a ab-code-free model as AbCodeFreePromotionEnded", () => {
			const err = new AbCodeError({ message: "Error 404: Model not found" }, "ab-code-free/glm-5")

			AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.AbCodeFreePromotionEnded)
		})

		it("should prefer AbCodeFreePromotionEnded over Auth for a 404 with a ab-code-free model", () => {
			// A 404 falls inside the generic 401-428 auth-status range; the
			// promotion-ended classification must win.
			const err = new AbCodeError({ message: "Error 404: Model not found", status: 404 }, "ab-code-free/glm-5")

			const result = AbCodeError.getErrorType(err)
			result!.should.equal(AbCodeErrorType.AbCodeFreePromotionEnded)
		})

		it("should keep model-not-found for a non-free model on the generic path", () => {
			const err = new AbCodeError({ message: "Error 404: Model not found", status: 404 }, "deepseek/deepseek-v4-flash")

			const result = AbCodeError.getErrorType(err)
			;(result !== AbCodeErrorType.AbCodeFreePromotionEnded).should.be.true()
		})

		it("should not classify unrelated ab-code-free errors as AbCodeFreePromotionEnded", () => {
			const err = new AbCodeError({ message: "Network error: socket hang up" }, "ab-code-free/glm-5")

			const result = AbCodeError.getErrorType(err)
			;(result !== AbCodeErrorType.AbCodeFreePromotionEnded).should.be.true()
		})

		describe("HTTP status", () => {
			// A BYOK provider answering with a bare status: the message carries
			// no auth / rate-limit wording, so the status alone decides.
			const withStatus = (status: number, message = `Request failed with status code ${status}`) =>
				new AbCodeError({ message, status }, "qwen3-coder", "openai-compatible")

			it("classifies 401 and 403 as Auth", () => {
				for (const status of [401, 403]) {
					AbCodeError.getErrorType(withStatus(status))!.should.equal(AbCodeErrorType.Auth)
				}
			})

			it("leaves 407 on the generic row: the proxy rejected credentials, not the provider", () => {
				;(AbCodeError.getErrorType(withStatus(407)) === undefined).should.be.true()
			})

			it("classifies 402 as Balance, not Auth", () => {
				AbCodeError.getErrorType(withStatus(402))!.should.equal(AbCodeErrorType.Balance)
			})

			it("classifies 404, 405 and 410 as NotFound, not Auth", () => {
				for (const status of [404, 405, 410]) {
					AbCodeError.getErrorType(withStatus(status))!.should.equal(AbCodeErrorType.NotFound)
				}
			})

			it("leaves 400, 413 and 422 unclassified so the generic row shows the real status", () => {
				for (const status of [400, 413, 422]) {
					;(AbCodeError.getErrorType(withStatus(status)) === undefined).should.be.true()
				}
			})

			it("still classifies 429 by its rate-limit wording", () => {
				AbCodeError.getErrorType(withStatus(429, "Error 429: Too many requests"))!.should.equal(AbCodeErrorType.RateLimit)
			})

			it("lets the HTTP status override axios' ERR_BAD_REQUEST code", () => {
				// axios stamps ERR_BAD_REQUEST on every 4xx; a 404 carrying it is
				// still a not-found answer.
				const err = new AbCodeError({
					message: "Request failed with status code 404",
					status: 404,
					code: "ERR_BAD_REQUEST",
				})

				AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.NotFound)
			})

			it("keeps ERR_BAD_REQUEST without a status as Auth", () => {
				const err = new AbCodeError({ message: "Request failed", code: "ERR_BAD_REQUEST" })

				AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.Auth)
			})

			it("keeps message-based auth detection for status-less errors", () => {
				AbCodeError.getErrorType(new AbCodeError("Invalid API key"))!.should.equal(AbCodeErrorType.Auth)
			})

			it("keeps message-based auth detection for statuses outside the dedicated sets", () => {
				// Gemini answers an invalid key with HTTP 400, not 401; only the
				// wording identifies it as a credential problem.
				const err = new AbCodeError(
					{ message: "API key not valid. Please pass a valid API key.", status: 400 },
					"gemini-2.5-pro",
					"gemini",
				)

				AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.Auth)
			})

			it("classifies a serialized 404 payload parsed by the webview as NotFound", () => {
				// llama-swap answers 404 for a model id it no longer serves.
				const payload = JSON.stringify({
					message: 'model "qwen3-coder" not found',
					status: 404,
					providerId: "openai-compatible",
				})

				const err = AbCodeError.parse(payload)!
				AbCodeError.getErrorType(err)!.should.equal(AbCodeErrorType.NotFound)
				err.isErrorType(AbCodeErrorType.Auth).should.be.false()
			})
		})
	})
})
