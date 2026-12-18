import { getAbCodeClientIdentity, setAbCodeClientIdentity } from "@ab-code/shared";
import { afterEach, describe, expect, it } from "vitest";
import { buildAbCodeClientHeaders } from "./ab-code-client-headers";

afterEach(() => {
	setAbCodeClientIdentity(undefined);
});

describe("buildAbCodeClientHeaders", () => {
	it("falls back to the SDK client type when no identity is registered", () => {
		expect(getAbCodeClientIdentity()).toBeUndefined();
		expect(buildAbCodeClientHeaders()).toEqual({
			"HTTP-Referer": "https://ab-code.bot",
			"X-Title": "AB Code",
			"X-IS-MULTIROOT": "false",
			"User-Agent": "AB Code/unknown",
			"X-CLIENT-TYPE": "ab-code-sdk",
			"X-CLIENT-VERSION": "unknown",
			"X-PLATFORM": "ab-code-sdk",
			"X-PLATFORM-VERSION": "unknown",
		});
	});

	it("stamps the registered client identity", () => {
		setAbCodeClientIdentity({
			name: "VSCode Extension",
			version: "3.40.0",
			platform: "Visual Studio Code",
			platformVersion: "1.100.0",
		});

		expect(buildAbCodeClientHeaders()).toMatchObject({
			"User-Agent": "AB Code/3.40.0",
			"X-CLIENT-TYPE": "VSCode Extension",
			"X-CLIENT-VERSION": "3.40.0",
			"X-PLATFORM": "Visual Studio Code",
			"X-PLATFORM-VERSION": "1.100.0",
		});
	});

	it("ignores blank identity fields and honors an explicit override", () => {
		setAbCodeClientIdentity({ name: "  ", version: "9.9.9" });

		expect(buildAbCodeClientHeaders()).toMatchObject({
			"X-CLIENT-TYPE": "ab-code-sdk",
			"X-CLIENT-VERSION": "9.9.9",
			"X-PLATFORM": "ab-code-sdk",
			"X-PLATFORM-VERSION": "9.9.9",
		});
		expect(
			buildAbCodeClientHeaders({ name: "ab-code-cli", version: "1.2.3" }),
		).toMatchObject({
			"X-CLIENT-TYPE": "ab-code-cli",
			"X-CLIENT-VERSION": "1.2.3",
		});
	});
});
