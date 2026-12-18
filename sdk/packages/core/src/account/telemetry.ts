import type { ProviderSettingsManager } from "../services/storage/provider-settings-manager";
import type { AbCodeAccountUser } from "./types";

/** Account identity shared by telemetry and feature-flag integrations. */
export interface AbCodeAccountTelemetryIdentity {
	id: string;
	email?: string;
	provider: "abCode";
	organizationId?: string;
	organizationName?: string;
	memberId?: string;
}

/**
 * Resolve the authenticated user and active organization once so every client
 * applies the same cross-surface account dimensions.
 */
export function resolveAbCodeAccountTelemetryIdentity(
	user: AbCodeAccountUser,
): AbCodeAccountTelemetryIdentity {
	const activeOrganization = user.organizations?.find(
		(organization) => organization.active,
	);
	return {
		id: user.id,
		email: user.email,
		provider: "abCode",
		organizationId: activeOrganization?.organizationId,
		organizationName: activeOrganization?.name,
		memberId: activeOrganization?.memberId,
	};
}

/**
 * Persist the latest active organization alongside OAuth settings. Detached
 * runtime processes (notably the shared Hub) can then enrich task telemetry
 * without making their own account API request.
 */
export function persistAbCodeAccountTelemetryIdentity(
	manager: Pick<
		ProviderSettingsManager,
		"getProviderSettings" | "saveProviderSettings"
	>,
	identity: AbCodeAccountTelemetryIdentity,
): boolean {
	try {
		const persisted = manager.getProviderSettings("abCode");
		if (!persisted) return false;
		manager.saveProviderSettings(
			{
				...persisted,
				auth: {
					...persisted.auth,
					accountId: identity.id,
					organizationId: identity.organizationId,
					organizationName: identity.organizationName,
					memberId: identity.memberId,
				},
			},
			{ setLastUsed: false },
		);
		return true;
	} catch {
		// Account display and telemetry must continue if settings are read-only.
		return false;
	}
}
