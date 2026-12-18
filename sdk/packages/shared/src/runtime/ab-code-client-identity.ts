export interface AbCodeClientIdentity {
	name?: string;
	version?: string;
	platform?: string;
	platformVersion?: string;
}

interface AbCodeClientIdentityGlobal {
	__abCodeClientIdentity?: AbCodeClientIdentity;
}

function identityHolder(): AbCodeClientIdentityGlobal {
	return globalThis as AbCodeClientIdentityGlobal;
}

export function setAbCodeClientIdentity(
	identity: AbCodeClientIdentity | undefined,
): void {
	identityHolder().__abCodeClientIdentity = identity;
}

export function getAbCodeClientIdentity(): AbCodeClientIdentity | undefined {
	return identityHolder().__abCodeClientIdentity;
}
