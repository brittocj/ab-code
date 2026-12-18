export const AB_CODE_ENVIRONMENT_ENV = "AB_CODE_ENVIRONMENT";
export const AB_CODE_ENVIRONMENT_OVERRIDE_ENV = "AB_CODE_ENVIRONMENT_OVERRIDE";

export type AbCodeEnvironment = "production" | "staging" | "local";

export interface AbCodeEnvironmentConfig {
	readonly environment: AbCodeEnvironment;
	readonly appBaseUrl: string;
	readonly apiBaseUrl: string;
	readonly mcpBaseUrl: string;
	readonly workOsClientId: string;
}

export const AB_CODE_ENVIRONMENTS: Readonly<
	Record<AbCodeEnvironment, AbCodeEnvironmentConfig>
> = {
	production: {
		environment: "production",
		appBaseUrl: "https://app.ab-code.bot",
		apiBaseUrl: "https://api.ab-code.bot",
		mcpBaseUrl: "https://api.ab-code.bot/v1/mcp",
		workOsClientId: "client_01K3A541FN8TA3EPPHTD2325AR",
	},
	staging: {
		environment: "staging",
		appBaseUrl: "https://staging-app.ab-code.bot",
		apiBaseUrl: "https://core-api.staging.int.ab-code.bot",
		mcpBaseUrl: "https://core-api.staging.int.ab-code.bot/v1/mcp",
		workOsClientId: "client_01K3A5415VF6QBQBG3XYCW91G6",
	},
	local: {
		environment: "local",
		appBaseUrl: "http://localhost:3000",
		apiBaseUrl: "http://localhost:7777",
		mcpBaseUrl: "http://localhost:7777/v1/mcp",
		workOsClientId: "client_01K6XQAY7JK6T5HXVSZW2S5VYK",
	},
};

export const DEFAULT_AB_CODE_ENVIRONMENT: AbCodeEnvironment = "production";

export interface ResolveAbCodeEnvironmentOptions {
	env?: Partial<NodeJS.ProcessEnv>;
}

function normalizeAbCodeEnvironment(
	value: string | undefined,
): AbCodeEnvironment | undefined {
	const normalized = value?.trim().toLowerCase();
	if (
		normalized === "production" ||
		normalized === "staging" ||
		normalized === "local"
	) {
		return normalized;
	}
	return undefined;
}

function readProcessEnv(): NodeJS.ProcessEnv {
	// `process` may be absent in browser-style runtimes (this module ships
	// from the browser entry of `@ab-code/shared`). Treat its absence as "no
	// env vars set" so callers always get a deterministic default.
	if (typeof process === "undefined" || !process?.env) {
		return {};
	}
	return process.env;
}

export function resolveAbCodeEnvironment(): AbCodeEnvironment {
	const env = readProcessEnv();
	return (
		normalizeAbCodeEnvironment(env[AB_CODE_ENVIRONMENT_OVERRIDE_ENV]) ??
		normalizeAbCodeEnvironment(env[AB_CODE_ENVIRONMENT_ENV]) ??
		DEFAULT_AB_CODE_ENVIRONMENT
	);
}

function getEnvConfig(env?: AbCodeEnvironment) {
	if (typeof env === "string") {
		return AB_CODE_ENVIRONMENTS[env];
	}
	return AB_CODE_ENVIRONMENTS[resolveAbCodeEnvironment()];
}

function applyConfigOverrides(
	config: AbCodeEnvironmentConfig,
	env: NodeJS.ProcessEnv,
): AbCodeEnvironmentConfig {
	if (env.AB_CODE_API_BASE_URL) {
		config = {
			...config,
			apiBaseUrl: env.AB_CODE_API_BASE_URL,
			mcpBaseUrl: `${env.AB_CODE_API_BASE_URL}/v1/mcp`,
		};
	}

	return config;
}

export function getAbCodeEnvironmentConfig(
	env?: AbCodeEnvironment,
): AbCodeEnvironmentConfig {
	const config = getEnvConfig(env);

	return applyConfigOverrides(config, readProcessEnv());
}

/**
 * Resolves a web app path, such as a server-provided
 * `AbCodeAccountUser.dataPrivacyPath`, against the AB Code web app. Returns
 * undefined when either input is missing or the result would leave the app's
 * origin, so a bad path never becomes a link to somewhere else.
 */
export function resolveAbCodeAppUrl(
	path: string | undefined,
	appBaseUrl: string | undefined,
): string | undefined {
	if (!path || !appBaseUrl) {
		return undefined;
	}
	try {
		const url = new URL(path, appBaseUrl);
		return url.origin === new URL(appBaseUrl).origin ? url.href : undefined;
	} catch {
		return undefined;
	}
}
