import type { OnboardingModel, OnboardingModelGroup } from "@shared/ab-code/onboarding"
import { describe, expect, it } from "vitest"
import {
	AB_CODEPASS_GROUP,
	getAbCodeUIOnboardingGroups,
	getOnboardingGroupDisplayName,
	getRecommendedModelsData,
} from "../data-models"

function model(id: string, group: string): OnboardingModel {
	return {
		id,
		name: id,
		group,
		badge: "",
		score: 0,
		latency: 0,
		info: undefined,
	} as OnboardingModel
}

function groupOf(models: OnboardingModel[]): OnboardingModelGroup {
	return { models } as OnboardingModelGroup
}

describe("getAbCodeUIOnboardingGroups", () => {
	it("buckets AbCodePass models into the abCodePass group", () => {
		const result = getAbCodeUIOnboardingGroups(
			groupOf([
				model("ab-code-pass/glm-5.2", AB_CODEPASS_GROUP),
				model("free-model", "free"),
				model("anthropic/claude", "frontier"),
				model("z-ai/glm", "open source"),
			]),
		)

		expect(result.abCodePass).toHaveLength(1)
		expect(result.abCodePass[0].group).toBe(AB_CODEPASS_GROUP)
		expect(result.abCodePass[0].models.map((m) => m.id)).toEqual(["ab-code-pass/glm-5.2"])
		expect(result.free[0].models.map((m) => m.id)).toEqual(["free-model"])
		expect(result.power.flatMap((g) => g.models.map((m) => m.id))).toEqual(["anthropic/claude", "z-ai/glm"])
	})

	it("does not bucket ab-code-pass ids without a AbCodePass group label", () => {
		const result = getAbCodeUIOnboardingGroups(groupOf([model("ab-code-pass/glm-5.2", "frontier")]))

		expect(result.abCodePass).toEqual([])
	})

	it("returns an empty abCodePass group when no AbCodePass models are present", () => {
		const result = getAbCodeUIOnboardingGroups(groupOf([model("free-model", "free")]))
		expect(result.abCodePass).toEqual([])
	})
})

describe("getRecommendedModelsData", () => {
	it("includes AbCodePass-only responses without depending on feature-flag timing", () => {
		const result = getRecommendedModelsData({
			recommended: [],
			free: [],
			abCodePass: [{ id: "ab-code-pass/glm-5.2", name: "GLM 5.1", description: "", tags: [] }],
		})

		expect(result?.abCodePass.map((model) => model.id)).toEqual(["ab-code-pass/glm-5.2"])
	})

	it("keeps classic recommended/free responses and AbCodePass responses", () => {
		const result = getRecommendedModelsData({
			recommended: [{ id: "anthropic/claude", name: "Claude", description: "", tags: [] }],
			free: [{ id: "free-model", name: "Free", description: "", tags: [] }],
			abCodePass: [{ id: "ab-code-pass/glm-5.2", name: "GLM 5.1", description: "", tags: [] }],
		})

		expect(result?.recommended.map((model) => model.id)).toEqual(["anthropic/claude"])
		expect(result?.free.map((model) => model.id)).toEqual(["free-model"])
		expect(result?.abCodePass.map((model) => model.id)).toEqual(["ab-code-pass/glm-5.2"])
	})

	it("returns undefined when every recommended bucket is empty", () => {
		const result = getRecommendedModelsData({ recommended: [], free: [], abCodePass: [] })

		expect(result).toBeUndefined()
	})
})

describe("onboarding display labels", () => {
	it("renders the canonical AbCodePass group as a user-facing product name", () => {
		expect(getOnboardingGroupDisplayName(AB_CODEPASS_GROUP)).toBe("AbCodePass")
		expect(getOnboardingGroupDisplayName("frontier")).toBe("frontier")
	})
})
