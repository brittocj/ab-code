export interface AbCodeClientIdentity {
	name?: string;
	version?: string;
	platform?: string;
	platformVersion?: string;
}

interface AbCodeClientIdentityGlobal {
	_ab_codeClientIdentity?: AbCodeClientIdentity;
}

function identityHolder(): AbCodeClientIdentityGlobal {
	return globalThis as AbCodeClientIdentityGlobal;
}

export function setAbCodeClientIdentity(
	identity: AbCodeClientIdentity | undefined,
): void {
	identityHolder()._ab_codeClientIdentity = identity;
}

export function getAbCodeClientIdentity(): AbCodeClientIdentity | undefined {
	return identityHolder()._ab_codeClientIdentity;
}
