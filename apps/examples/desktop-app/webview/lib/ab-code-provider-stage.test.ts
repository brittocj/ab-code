import { describe, expect, it } from "vitest";
import {
	assertAbCodeProviderAvailable,
	AbCodeProviderRemovedError,
} from "./ab-code-provider-stage";

describe("assertAbCodeProviderAvailable", () => {
	it.each(["ab-code", "ab-code-pass"])("blocks %s only when removed", (id) => {
		for (const stage of ["paused", "warning"] as const) {
			expect(() => assertAbCodeProviderAvailable({ stage }, id)).not.toThrow();
		}
		expect(() => assertAbCodeProviderAvailable(undefined, id)).not.toThrow();
		expect(() =>
			assertAbCodeProviderAvailable({ stage: "removed" }, id),
		).toThrow(AbCodeProviderRemovedError);
	});

	it.each(["anthropic", "openrouter", undefined])("allows %s", (id) => {
		expect(() =>
			assertAbCodeProviderAvailable({ stage: "removed" }, id),
		).not.toThrow();
	});
});
