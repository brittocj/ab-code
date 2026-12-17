import { describe, expect, it } from "vitest";
import {
	assertClineProviderAvailable,
	ClineProviderRemovedError,
} from "./ab-code-provider-stage";

describe("assertClineProviderAvailable", () => {
	it.each(["ab-code", "ab-code-pass"])("blocks %s only when removed", (id) => {
		for (const stage of ["paused", "warning"] as const) {
			expect(() => assertClineProviderAvailable({ stage }, id)).not.toThrow();
		}
		expect(() => assertClineProviderAvailable(undefined, id)).not.toThrow();
		expect(() =>
			assertClineProviderAvailable({ stage: "removed" }, id),
		).toThrow(ClineProviderRemovedError);
	});

	it.each(["anthropic", "openrouter", undefined])("allows %s", (id) => {
		expect(() =>
			assertClineProviderAvailable({ stage: "removed" }, id),
		).not.toThrow();
	});
});
