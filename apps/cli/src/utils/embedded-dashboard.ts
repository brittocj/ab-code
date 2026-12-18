declare const __AB_CODE_DASHBOARD_RUNTIME_DIR__: string | undefined;

export function resolveEmbeddedDashboard(): string | undefined {
	return typeof __AB_CODE_DASHBOARD_RUNTIME_DIR__ === "undefined"
		? undefined
		: __AB_CODE_DASHBOARD_RUNTIME_DIR__;
}
