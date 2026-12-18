import { isAbCodeAccountNotAuthenticatedResult } from "@/lib/ab-code-account-state";
import type {
	AbCodeGitHubRepository,
	AbCodeIntegration,
} from "@/lib/ab-code-integrations-types";
import { desktopClient, openExternalUrl } from "@/lib/desktop-client";

export * from "@/lib/ab-code-integrations-types";

export type AbCodeIntegrationsListResult =
	| { status: "ok"; integrations: AbCodeIntegration[] }
	| { status: "not-authenticated" };

export async function listAbCodeIntegrations(): Promise<AbCodeIntegrationsListResult> {
	const result = await desktopClient.invoke("ab_code_integrations", {
		operation: "list",
	});
	if (isAbCodeAccountNotAuthenticatedResult(result)) {
		return { status: "not-authenticated" };
	}
	return {
		status: "ok",
		integrations: Array.isArray(result) ? (result as AbCodeIntegration[]) : [],
	};
}

export async function listAbCodeGitHubRepositories(): Promise<
	AbCodeGitHubRepository[]
> {
	const result = await desktopClient.invoke("ab_code_integrations", {
		operation: "listGitHubRepositories",
	});
	return Array.isArray(result) ? (result as AbCodeGitHubRepository[]) : [];
}

export async function fetchGitHubInstallUrl(): Promise<string> {
	const result = await desktopClient.invoke("ab_code_integrations", {
		operation: "githubInstallUrl",
	});
	if (isAbCodeAccountNotAuthenticatedResult(result)) {
		throw new Error("sign in to your AB Code account first");
	}
	const url = (result as { url?: unknown } | null)?.url;
	if (typeof url !== "string" || !url.trim()) {
		throw new Error("no GitHub install URL was returned");
	}
	return url;
}

export async function openPersonalGitHubInstallUrl(
	fallbackUrl: string,
): Promise<void> {
	let url = fallbackUrl;
	try {
		url = await fetchGitHubInstallUrl();
	} catch {}
	await openExternalUrl(url);
}
