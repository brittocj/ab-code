import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	AB_CODE_ENVIRONMENT_ENV,
	AB_CODE_ENVIRONMENT_OVERRIDE_ENV,
	AB_CODE_ENVIRONMENTS,
	DEFAULT_AB_CODE_ENVIRONMENT,
	getAbCodeEnvironmentConfig,
	resolveAbCodeAppUrl,
	resolveAbCodeEnvironment,
} from "./ab-code-environment";

const ENV_KEYS = [
	AB_CODE_ENVIRONMENT_ENV,
	AB_CODE_ENVIRONMENT_OVERRIDE_ENV,
	"AB_CODE_API_BASE_URL",
] as const;

const originalEnvValues = Object.fromEntries(
	ENV_KEYS.map((key) => [key, process.env[key]]),
);

beforeEach(() => {
	vi.unstubAllGlobals();
	for (const key of ENV_KEYS) {
		delete process.env[key];
	}
});

afterEach(() => {
	vi.unstubAllGlobals();
	for (const key of ENV_KEYS) {
		const value = originalEnvValues[key];
		if (typeof value === "string") {
			process.env[key] = value;
		} else {
			delete process.env[key];
		}
	}
});

describe("resolveAbCodeEnvironment", () => {
	it("defaults to production when no env var is set", () => {
		expect(resolveAbCodeEnvironment()).toBe(DEFAULT_AB_CODE_ENVIRONMENT);
	});

	it("reads AB_CODE_ENVIRONMENT from process.env", () => {
		process.env[AB_CODE_ENVIRONMENT_ENV] = "staging";
		expect(resolveAbCodeEnvironment()).toBe("staging");

		process.env[AB_CODE_ENVIRONMENT_ENV] = "local";
		expect(resolveAbCodeEnvironment()).toBe("local");
	});

	it("prefers AB_CODE_ENVIRONMENT_OVERRIDE over AB_CODE_ENVIRONMENT", () => {
		process.env[AB_CODE_ENVIRONMENT_OVERRIDE_ENV] = "local";
		process.env[AB_CODE_ENVIRONMENT_ENV] = "staging";

		expect(resolveAbCodeEnvironment()).toBe("local");
	});

	it("normalizes case and surrounding whitespace", () => {
		process.env[AB_CODE_ENVIRONMENT_ENV] = "  STAGING  ";

		expect(resolveAbCodeEnvironment()).toBe("staging");
	});

	it("ignores unknown values and falls through to the next source", () => {
		process.env[AB_CODE_ENVIRONMENT_OVERRIDE_ENV] = "qa";
		process.env[AB_CODE_ENVIRONMENT_ENV] = "staging";
		expect(resolveAbCodeEnvironment()).toBe("staging");

		delete process.env[AB_CODE_ENVIRONMENT_OVERRIDE_ENV];
		process.env[AB_CODE_ENVIRONMENT_ENV] = "qa";
		expect(resolveAbCodeEnvironment()).toBe(DEFAULT_AB_CODE_ENVIRONMENT);
	});

	it("defaults to production when process is unavailable", () => {
		vi.stubGlobal("process", undefined);

		expect(resolveAbCodeEnvironment()).toBe(DEFAULT_AB_CODE_ENVIRONMENT);
	});
});

describe("getAbCodeEnvironmentConfig", () => {
	it("returns the config for an explicit environment", () => {
		expect(getAbCodeEnvironmentConfig("staging")).toBe(
			AB_CODE_ENVIRONMENTS.staging,
		);
		expect(getAbCodeEnvironmentConfig("local")).toBe(AB_CODE_ENVIRONMENTS.local);
		expect(getAbCodeEnvironmentConfig("production")).toBe(
			AB_CODE_ENVIRONMENTS.production,
		);
	});

	it("falls back to production by default", () => {
		expect(getAbCodeEnvironmentConfig()).toBe(AB_CODE_ENVIRONMENTS.production);
	});

	it("uses the resolved process.env environment when no explicit environment is provided", () => {
		process.env[AB_CODE_ENVIRONMENT_ENV] = "staging";

		expect(getAbCodeEnvironmentConfig()).toBe(AB_CODE_ENVIRONMENTS.staging);
	});

	it("applies AB_CODE_API_BASE_URL without mutating the catalog config", () => {
		process.env.AB_CODE_API_BASE_URL = "http://127.0.0.1:3000";

		expect(getAbCodeEnvironmentConfig("local")).toEqual({
			...AB_CODE_ENVIRONMENTS.local,
			apiBaseUrl: "http://127.0.0.1:3000",
			mcpBaseUrl: "http://127.0.0.1:3000/v1/mcp",
		});
		expect(AB_CODE_ENVIRONMENTS.local.apiBaseUrl).toBe("http://localhost:7777");
	});

	it("defaults to production when process is unavailable", () => {
		vi.stubGlobal("process", undefined);

		expect(getAbCodeEnvironmentConfig()).toBe(AB_CODE_ENVIRONMENTS.production);
	});
});

describe("resolveAbCodeAppUrl", () => {
	const app = "https://app.abCode.bot";

	it("resolves a path and its query string on the app", () => {
		expect(resolveAbCodeAppUrl("/dashboard/account?tab=privacy", app)).toBe(
			"https://app.abCode.bot/dashboard/account?tab=privacy",
		);
	});

	it("returns undefined for a missing path or app URL", () => {
		expect(resolveAbCodeAppUrl(undefined, app)).toBeUndefined();
		expect(resolveAbCodeAppUrl("", app)).toBeUndefined();
		expect(resolveAbCodeAppUrl("/dashboard", undefined)).toBeUndefined();
		expect(resolveAbCodeAppUrl("/dashboard", "not a url")).toBeUndefined();
	});

	it.each([
		"https://evil.example/dashboard",
		"//evil.example/dashboard",
		"javascript:alert(1)",
		"http://app.abCode.bot/dashboard",
	])("rejects %s, which leaves the app's origin", (path) => {
		expect(resolveAbCodeAppUrl(path, app)).toBeUndefined();
	});
});

describe("AB_CODE_ENVIRONMENTS catalog", () => {
	it("exposes an environment field that matches its key", () => {
		for (const [key, config] of Object.entries(AB_CODE_ENVIRONMENTS)) {
			expect(config.environment).toBe(key);
		}
	});

	it("populates appBaseUrl, apiBaseUrl, and mcpBaseUrl for every environment", () => {
		for (const config of Object.values(AB_CODE_ENVIRONMENTS)) {
			expect(config.appBaseUrl).toMatch(/^https?:\/\//);
			expect(config.apiBaseUrl).toMatch(/^https?:\/\//);
			expect(config.mcpBaseUrl).toMatch(/^https?:\/\//);
		}
	});
});
