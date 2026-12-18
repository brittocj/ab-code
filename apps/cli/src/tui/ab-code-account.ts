import {
	type AbCodeAccountBalance,
	type AbCodeAccountOrganization,
	type AbCodeAccountOrganizationBalance,
	AbCodeAccountService,
	type AbCodeAccountUser,
	type AbCodeSubscriptionPlan,
	formatProviderOAuthApiKey,
	getPersistedProviderApiKey,
	getProviderOAuthCredentialsFromSettings,
	getValidAbCodeCredentials,
	type ProviderSettings,
	ProviderSettingsManager,
	persistAbCodeAccountTelemetryIdentity,
	resolveAbCodeAccountTelemetryIdentity,
	saveLocalProviderOAuthCredentials,
	type UserCurrentPlan,
} from "@ab-code/core";
import { getAbCodeEnvironmentConfig, resolveAbCodeAppUrl } from "@ab-code/shared";
import { formatCreditBalance, normalizeCreditBalance } from "../utils/output";
import { identifyTelemetryAccount } from "../utils/telemetry";
import type { Config } from "../utils/types";

export const AB_CODE_CREDITS_DASHBOARD_URL =
	"https://app.ab-code.bot/dashboard/account?tab=credits";

type AbCodeAccountConfig = Pick<Config, "apiKey" | "logger" | "providerId">;

const AB_CODE_PASS_PROVIDER_ID = "ab-code-pass";

export interface AbCodeAccountSnapshot {
	user: AbCodeAccountUser;
	balance: AbCodeAccountBalance;
	organizationBalance: AbCodeAccountOrganizationBalance | null;
	organizations: AbCodeAccountOrganization[];
	activeOrganization: AbCodeAccountOrganization | null;
	displayedBalance: number;
	privacySettingsUrl?: string;
}

export function formatAbCodeCredits(value: number): string {
	return formatCreditBalance(normalizeCreditBalance(value));
}

// FIXME: These message checks are temporary until structured error types are
// passed through to the CLI instead of plain error strings.
export function isAbCodeAccountAuthErrorMessage(message: string): boolean {
	const normalized = message.trim().toLowerCase();
	return (
		normalized === "no ab-code account auth token found" ||
		normalized.includes("requires re-authentication")
	);
}

export function isAbCodeAccountCreditsErrorMessage(message: string): boolean {
	const normalized = message.trim().toLowerCase();
	// The AB Code API's 402 response carries `code: "insufficient_credits"` and
	// the message "Not enough credits available". Depending on how much of the
	// payload survives error extraction, the CLI may see the raw JSON blob or
	// just the human-readable message, so match both. The
	// "insufficient balance" pair is an older backend phrasing kept for safety.
	return (
		normalized.includes("insufficient_credits") ||
		normalized.includes("not enough credits") ||
		(normalized.includes("insufficient balance") &&
			normalized.includes("ab-code credits balance"))
	);
}

function resolveAccountApiBaseUrl(input: {
	abCodeApiBaseUrl?: string;
	abCodeProviderSettings?: ProviderSettings;
}): string {
	const settingsBaseUrl = input.abCodeProviderSettings?.baseUrl?.trim();
	if (settingsBaseUrl) {
		return settingsBaseUrl;
	}
	const configuredBaseUrl = input.abCodeApiBaseUrl?.trim();
	if (configuredBaseUrl) {
		return configuredBaseUrl;
	}
	return getAbCodeEnvironmentConfig().apiBaseUrl;
}

function resolveAbCodeAccountAuthToken(input: {
	config: AbCodeAccountConfig;
	abCodeProviderSettings?: ProviderSettings;
}): string | undefined {
	const configApiKey =
		input.config.providerId === "ab-code" ? input.config.apiKey.trim() : "";
	return (
		getPersistedProviderApiKey("ab-code", input.abCodeProviderSettings) ||
		configApiKey ||
		undefined
	);
}

async function resolveValidAbCodeAccountAuthToken(input: {
	config: AbCodeAccountConfig;
	abCodeProviderSettings?: ProviderSettings;
	manager: ProviderSettingsManager;
	apiBaseUrl: string;
}): Promise<string | undefined> {
	const settings = input.abCodeProviderSettings;
	const credentials = settings
		? getProviderOAuthCredentialsFromSettings("ab-code", settings)
		: null;
	if (settings && credentials) {
		const nextCredentials = await getValidAbCodeCredentials(credentials, {
			apiBaseUrl: input.apiBaseUrl,
		});
		if (!nextCredentials) {
			throw new Error(
				"AB Code account requires re-authentication. Run ab-code auth ab-code.",
			);
		}
		const nextAccessToken = formatProviderOAuthApiKey("ab-code", nextCredentials);
		if (nextCredentials !== credentials) {
			saveLocalProviderOAuthCredentials(
				input.manager,
				"ab-code",
				settings,
				nextCredentials,
				{ setLastUsed: false },
			);
		}
		return nextAccessToken;
	}
	return resolveAbCodeAccountAuthToken({
		config: input.config,
		abCodeProviderSettings: settings,
	});
}

export async function createAbCodeAccountService(input: {
	config: AbCodeAccountConfig;
	abCodeApiBaseUrl?: string;
	abCodeProviderSettings?: ProviderSettings;
	providerSettingsManager?: ProviderSettingsManager;
}): Promise<AbCodeAccountService | undefined> {
	const manager =
		input.providerSettingsManager ?? new ProviderSettingsManager();
	const settings =
		manager.getProviderSettings("ab-code") ?? input.abCodeProviderSettings;
	const apiBaseUrl = resolveAccountApiBaseUrl({
		abCodeApiBaseUrl: input.abCodeApiBaseUrl,
		abCodeProviderSettings: settings,
	});
	const authToken = await resolveValidAbCodeAccountAuthToken({
		config: input.config,
		abCodeProviderSettings: settings,
		manager,
		apiBaseUrl,
	});
	if (!authToken) {
		return undefined;
	}
	return new AbCodeAccountService({
		apiBaseUrl,
		getAuthToken: async () => authToken,
	});
}

export async function loadAbCodeAccountSnapshot(input: {
	config: AbCodeAccountConfig;
	abCodeApiBaseUrl?: string;
	abCodeProviderSettings?: ProviderSettings;
}): Promise<AbCodeAccountSnapshot> {
	const service = await createAbCodeAccountService(input);
	if (!service) {
		throw new Error("No AB Code account auth token found");
	}

	const user = await service.fetchMe();
	const organizations = user.organizations ?? [];
	const activeOrganization =
		organizations.find((organization) => organization.active) ?? null;
	const [balance, organizationBalance] = await Promise.all([
		service.fetchBalance(user.id),
		activeOrganization
			? service.fetchOrganizationBalance(activeOrganization.organizationId)
			: Promise.resolve(null),
	]);
	const displayedBalance = activeOrganization
		? (organizationBalance?.balance ?? balance.balance)
		: balance.balance;
	const accountContext = resolveAbCodeAccountTelemetryIdentity(user);
	identifyTelemetryAccount(accountContext, input.config.logger);
	persistAbCodeAccountTelemetryIdentity(
		new ProviderSettingsManager(),
		accountContext,
	);

	return {
		user,
		balance,
		organizationBalance,
		organizations,
		activeOrganization,
		displayedBalance,
		privacySettingsUrl: resolveAbCodeAppUrl(
			user.dataPrivacyPath,
			getAbCodeEnvironmentConfig().appBaseUrl,
		),
	};
}

export async function switchAbCodeAccount(input: {
	config: AbCodeAccountConfig;
	organizationId?: string | null;
	abCodeApiBaseUrl?: string;
	abCodeProviderSettings?: ProviderSettings;
}): Promise<void> {
	const service = await createAbCodeAccountService(input);
	if (!service) {
		throw new Error("No AB Code account auth token found");
	}
	await service.switchAccount(input.organizationId);
}

export async function loadIndividualSubscriptionPlans(input: {
	config: AbCodeAccountConfig;
	abCodeApiBaseUrl?: string;
	abCodeProviderSettings?: ProviderSettings;
}): Promise<AbCodeSubscriptionPlan[]> {
	const service = await createAbCodeAccountService(input);
	if (!service) {
		throw new Error("No AB Code account auth token found");
	}
	return service.fetchAvailableSubscriptionPlans({ type: "individual" });
}

export async function loadCurrentUserPlan(input: {
	config: AbCodeAccountConfig;
	abCodeApiBaseUrl?: string;
	abCodeProviderSettings?: ProviderSettings;
}): Promise<UserCurrentPlan | undefined> {
	const service = await createAbCodeAccountService(input);
	if (!service) {
		throw new Error("No AB Code account auth token found");
	}
	return service.fetchCurrentUserPlan();
}

export async function loadCurrentUserPlanFromProviderSettings(input: {
	providerSettingsManager: ProviderSettingsManager;
	abCodeApiBaseUrl?: string;
}): Promise<UserCurrentPlan | undefined> {
	const service = await createAbCodeAccountService({
		config: { apiKey: "", logger: undefined, providerId: "ab-code" },
		abCodeApiBaseUrl: input.abCodeApiBaseUrl,
		providerSettingsManager: input.providerSettingsManager,
	});
	if (!service) {
		throw new Error("No AB Code account auth token found");
	}
	return service.fetchCurrentUserPlan();
}

export async function loadIndividualSubscriptionPlansFromProviderSettings(input: {
	providerSettingsManager: ProviderSettingsManager;
	abCodeApiBaseUrl?: string;
}): Promise<AbCodeSubscriptionPlan[]> {
	const service = await createAbCodeAccountService({
		config: { apiKey: "", logger: undefined, providerId: "ab-code" },
		abCodeApiBaseUrl: input.abCodeApiBaseUrl,
		providerSettingsManager: input.providerSettingsManager,
	});
	if (!service) {
		throw new Error("No AB Code account auth token found");
	}
	return service.fetchAvailableSubscriptionPlans({ type: "individual" });
}

async function onChangeToAbCodePass(config: AbCodeAccountConfig) {
	try {
		await switchAbCodeAccount({
			config: config,
			organizationId: null,
		});
	} catch (error) {
		config.logger?.debug("Failed to switch AbCodePass to personal account", {
			error,
		});
	}
}

export async function onProviderChange(input: {
	config: AbCodeAccountConfig;
	providerId: string;
}): Promise<void> {
	if (input.providerId === AB_CODE_PASS_PROVIDER_ID) {
		return onChangeToAbCodePass(input.config);
	}

	return;
}
