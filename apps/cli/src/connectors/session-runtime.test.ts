import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
	mockGetLastUsedProviderSettings,
	mockGetProviderSettings,
	mockResolveSystemPrompt,
	mockGetProviderCollection,
	mockGetBooleanFlagEnabled,
} = vi.hoisted(() => ({
	mockGetLastUsedProviderSettings: vi.fn(),
	mockGetProviderSettings: vi.fn(),
	mockResolveSystemPrompt: vi.fn(),
	mockGetProviderCollection: vi.fn(),
	mockGetBooleanFlagEnabled: vi.fn(),
}));

vi.mock("@ab-code/core", async () => {
	const actual =
		await vi.importActual<typeof import("@ab-code/core")>("@ab-code/core");
	return {
		...actual,
		ProviderSettingsManager: class {
			getLastUsedProviderSettings(options?: unknown) {
				return mockGetLastUsedProviderSettings(options);
			}

			getProviderSettings(providerId: string) {
				return mockGetProviderSettings(providerId);
			}
		},
		CoreSessionService: class {},
		SqliteSessionStore: class {},
		Llms: {
			...actual.Llms,
			getProviderCollection: mockGetProviderCollection,
		},
	};
});

vi.mock("../runtime/prompt", () => ({
	resolveSystemPrompt: mockResolveSystemPrompt,
}));

vi.mock("../utils/helpers", () => ({
	resolveWorkspaceRoot: vi.fn((cwd: string) => cwd),
}));

const mockStage = vi.hoisted(() => ({
	value: undefined as string | undefined,
}));
vi.mock("../utils/feature-flags", () => ({
	AB_CODE_PROVIDER_STAGE_FLAG: "cli-ab-code-provider-stage",
	getCliFeatureFlagsService: () => ({
		getBooleanFlagEnabled: mockGetBooleanFlagEnabled,
		getCacheSnapshot: () => ({
			flagsPayload: {
				featureFlags: { "cli-ab-code-provider-stage": mockStage.value },
			},
		}),
	}),
}));

vi.mock("../commands/auth", async () => {
	const actual =
		await vi.importActual<typeof import("../commands/auth")>(
			"../commands/auth",
		);
	return {
		...actual,
		ensureOAuthProviderApiKey: vi.fn(),
	};
});

import {
	buildConnectorStartRequest,
	isReusableConnectorSession,
} from "./session-runtime";

describe("buildConnectorStartRequest", () => {
	beforeEach(() => {
		mockGetBooleanFlagEnabled.mockReturnValue(false);
	});

	afterEach(() => {
		vi.clearAllMocks();
		delete process.env.OPENROUTER_API_KEY;
	});

	it("falls back to provider env vars when persisted settings have no api key", async () => {
		mockGetLastUsedProviderSettings.mockReturnValue({ provider: "openrouter" });
		mockGetProviderSettings.mockReturnValue({
			provider: "openrouter",
			model: "anthropic/claude-sonnet-4.6",
		});
		mockGetProviderCollection.mockReturnValue({
			provider: { env: ["OPENROUTER_API_KEY"] },
		});
		mockResolveSystemPrompt.mockResolvedValue("system");
		process.env.OPENROUTER_API_KEY = "env-openrouter-key";

		const request = await buildConnectorStartRequest({
			options: {
				cwd: "/tmp/work",
				mode: "act",
				enableTools: false,
			},
			io: { writeln: vi.fn(), writeErr: vi.fn() },
			loggerConfig: { enabled: false, level: "info", destination: "stdout" },
			systemRules: "Rules",
		});

		expect(request.provider).toBe("openrouter");
		expect(request.apiKey).toBe("env-openrouter-key");
		expect(request.model).toBe("anthropic/claude-sonnet-4.6");
		expect(mockGetLastUsedProviderSettings).toHaveBeenCalledWith({
			isAbCodePassEnabled: true,
		});
	});

	it("uses auth material resolved by provider settings manager", async () => {
		mockGetLastUsedProviderSettings.mockReturnValue({ provider: "ab-code-pass" });
		mockGetProviderSettings.mockReturnValue({
			provider: "ab-code-pass",
			auth: { accessToken: "workos:resolved-token" },
		});
		mockGetProviderCollection.mockReturnValue({
			provider: { env: ["AB_CODE_API_KEY"] },
		});
		mockResolveSystemPrompt.mockResolvedValue("system");

		const request = await buildConnectorStartRequest({
			options: {
				cwd: "/tmp/work",
				mode: "act",
				enableTools: false,
			},
			io: { writeln: vi.fn(), writeErr: vi.fn() },
			loggerConfig: { enabled: false, level: "info", destination: "stdout" },
			systemRules: "Rules",
			defaultModel: "ab-code-pass/glm-5.2",
		});

		expect(request.provider).toBe("ab-code-pass");
		expect(request.apiKey).toBe("workos:resolved-token");
		expect(request.model).toBe("ab-code-pass/glm-5.2");
	});

	it("refuses to start a connector on a removed AB Code provider", async () => {
		mockGetLastUsedProviderSettings.mockReturnValue({ provider: "ab-code-pass" });
		mockStage.value = "removed";
		try {
			await expect(
				buildConnectorStartRequest({
					options: { cwd: "/tmp/work", mode: "act", enableTools: false },
					io: { writeln: vi.fn(), writeErr: vi.fn() },
					loggerConfig: {
						enabled: false,
						level: "info",
						destination: "stdout",
					},
					systemRules: "Rules",
				}),
			).rejects.toThrow("AB Code credits and AbCodePass ended on");
		} finally {
			mockStage.value = undefined;
		}
	});

	it("falls back to the provider's declared default, skipping the placeholder", async () => {
		const build = (defaultModelId: string) => {
			mockGetLastUsedProviderSettings.mockReturnValue({ provider: "deepseek" });
			mockGetProviderSettings.mockReturnValue({
				provider: "deepseek",
				apiKey: "ds-key",
			});
			mockGetProviderCollection.mockReturnValue({
				provider: { env: [], defaultModelId },
			});
			mockResolveSystemPrompt.mockResolvedValue("system");
			return buildConnectorStartRequest({
				options: { cwd: "/tmp/work", mode: "act", enableTools: false },
				io: { writeln: vi.fn(), writeErr: vi.fn() },
				loggerConfig: { enabled: false, level: "info", destination: "stdout" },
				systemRules: "Rules",
			});
		};

		await expect(build("deepseek-v4-flash")).resolves.toMatchObject({
			model: "deepseek-v4-flash",
		});
		await expect(build("default")).resolves.toMatchObject({
			model: "anthropic/claude-sonnet-5.5",
		});
	});

	it("uses auth material resolved by provider settings manager", async () => {
		mockGetLastUsedProviderSettings.mockReturnValue({ provider: "ab-code-pass" });
		mockGetProviderSettings.mockReturnValue({
			provider: "ab-code-pass",
			auth: { accessToken: "workos:resolved-token" },
		});
		mockGetProviderCollection.mockReturnValue({
			provider: { env: ["AB_CODE_API_KEY"] },
		});
		mockResolveSystemPrompt.mockResolvedValue("system");

		const request = await buildConnectorStartRequest({
			options: {
				cwd: "/tmp/work",
				mode: "act",
				enableTools: false,
			},
			io: { writeln: vi.fn(), writeErr: vi.fn() },
			loggerConfig: { enabled: false, level: "info", destination: "stdout" },
			systemRules: "Rules",
			defaultModel: "ab-code-pass/glm-5.2",
		});

		expect(request.provider).toBe("ab-code-pass");
		expect(request.apiKey).toBe("workos:resolved-token");
		expect(request.model).toBe("ab-code-pass/glm-5.2");
	});
});

describe("isReusableConnectorSession", () => {
	it("rejects missing and terminal sessions", () => {
		expect(isReusableConnectorSession(undefined)).toBe(false);
		expect(isReusableConnectorSession({ sessionId: "" })).toBe(false);
		expect(
			isReusableConnectorSession({ sessionId: "s1", status: "completed" }),
		).toBe(false);
		expect(
			isReusableConnectorSession({ sessionId: "s1", status: "failed" }),
		).toBe(false);
		expect(
			isReusableConnectorSession({ sessionId: "s1", status: "aborted" }),
		).toBe(false);
		expect(
			isReusableConnectorSession({ sessionId: "s1", status: "cancelled" }),
		).toBe(false);
	});

	it("accepts live and status-omitted sessions", () => {
		expect(
			isReusableConnectorSession({ sessionId: "s1", status: "running" }),
		).toBe(true);
		expect(
			isReusableConnectorSession({ sessionId: "s1", status: "idle" }),
		).toBe(true);
		expect(isReusableConnectorSession({ sessionId: "s1" })).toBe(true);
	});
});
