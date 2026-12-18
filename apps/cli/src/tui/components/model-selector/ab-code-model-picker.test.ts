import { describe, expect, it } from "vitest";
import {
	buildFeaturedModelEntries,
	AB_CODE_PASS_FREE_SECTION_DESCRIPTION,
	freeTierDescriptionFor,
} from "./ab-code-model-entries";

const model = (id: string) => ({ id, name: id, description: "", tags: [] });

describe("ab-code model picker entries", () => {
	it("builds Recommended/Free sections for the ab-code provider", () => {
		const entries = buildFeaturedModelEntries("ab-code", {
			recommended: [model("anthropic/claude-sonnet-5")],
			free: [model("deepseek/deepseek-v4-flash")],
			abCodePass: [model("ab-code-pass/glm-5.1")],
		});

		expect(entries).toEqual([
			{
				kind: "model",
				model: model("anthropic/claude-sonnet-5"),
				tier: "recommended",
			},
			{
				kind: "model",
				model: model("deepseek/deepseek-v4-flash"),
				tier: "free",
			},
			{ kind: "browse" },
		]);
	});

	it("builds Subscribed/Free sections for the ab-code-pass provider", () => {
		const entries = buildFeaturedModelEntries("ab-code-pass", {
			recommended: [model("anthropic/claude-sonnet-5")],
			free: [model("deepseek/deepseek-v4-flash")],
			abCodePass: [model("ab-code-pass/glm-5.1"), model("ab-code-pass/kimi-k2.6")],
		});

		expect(entries).toEqual([
			{ kind: "model", model: model("ab-code-pass/glm-5.1"), tier: "subscribed" },
			{
				kind: "model",
				model: model("ab-code-pass/kimi-k2.6"),
				tier: "subscribed",
			},
			{
				kind: "model",
				model: model("deepseek/deepseek-v4-flash"),
				tier: "free",
			},
		]);
	});

	it("adds the browse-all escape when the abCodePass bucket is empty", () => {
		// The fetch fell back to the bundled list (no pass models); the sections
		// alone would leave a subscriber able to pick only free models.
		const entries = buildFeaturedModelEntries("ab-code-pass", {
			recommended: [],
			free: [model("deepseek/deepseek-v4-flash")],
			abCodePass: [],
		});

		expect(entries).toEqual([
			{
				kind: "model",
				model: model("deepseek/deepseek-v4-flash"),
				tier: "free",
			},
			{ kind: "browse" },
		]);
	});

	it("attaches the quota explainer only to the AbCodePass picker's free section", () => {
		const data = {
			recommended: [model("anthropic/claude-sonnet-5")],
			free: [model("deepseek/deepseek-v4-flash")],
			abCodePass: [model("ab-code-pass/glm-5.1")],
		};

		expect(
			freeTierDescriptionFor(buildFeaturedModelEntries("ab-code-pass", data)),
		).toBe(AB_CODE_PASS_FREE_SECTION_DESCRIPTION);
		expect(
			freeTierDescriptionFor(buildFeaturedModelEntries("ab-code", data)),
		).toBe(undefined);
	});
});
