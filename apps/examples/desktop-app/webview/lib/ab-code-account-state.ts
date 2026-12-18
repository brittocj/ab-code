// Shared between the sidecar (which produces this result) and the webview
// (which consumes it), like the desktop transport types.

/**
 * Typed result the `ab_code_account` sidecar command returns when no AB Code
 * account credentials exist. Being signed out is an expected state, so it
 * travels as a structured response instead of a thrown error: it must not be
 * reported to error telemetry or rendered as a raw error string.
 */
export const AB_CODE_ACCOUNT_NOT_AUTHENTICATED_CODE =
	"ACCOUNT_NOT_AUTHENTICATED" as const;

export type AbCodeAccountNotAuthenticatedResult = {
	signedIn: false;
	code: typeof AB_CODE_ACCOUNT_NOT_AUTHENTICATED_CODE;
};

export const AB_CODE_ACCOUNT_NOT_AUTHENTICATED_RESULT: AbCodeAccountNotAuthenticatedResult =
	{
		signedIn: false,
		code: AB_CODE_ACCOUNT_NOT_AUTHENTICATED_CODE,
	};

export function isAbCodeAccountNotAuthenticatedResult(
	value: unknown,
): value is AbCodeAccountNotAuthenticatedResult {
	return (
		typeof value === "object" &&
		value !== null &&
		(value as AbCodeAccountNotAuthenticatedResult).code ===
			AB_CODE_ACCOUNT_NOT_AUTHENTICATED_CODE &&
		(value as AbCodeAccountNotAuthenticatedResult).signedIn === false
	);
}
