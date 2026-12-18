import { StringRequest } from "@shared/proto/ab-code/common"
import { UiServiceClient } from "@/services/grpc-client"

// AbCodePass subscription signup page in the dashboard (requires auth).
const AB_CODE_PASS_SUBSCRIBE_PATH = "/onboarding/individual-plan"
const AB_CODE_PASS_USAGE_PATH = "/dashboard/subscription"
export const DEFAULT_APP_BASE_URL = "https://app.ab-code.bot"

// Module-level so the pending intent survives OnboardingView unmounting: handleAuthCallback
// completes the welcome view (unmounting onboarding) before it pushes the auth-status update
// that sets abCodeUser, so this must outlive the component to fire the redirect.
let pendingAbCodePassSubscribe = false

export function setPendingAbCodePassSubscribe(pending: boolean): void {
	pendingAbCodePassSubscribe = pending
}

// Appends a dashboard path to the app base URL, preserving any path prefix in
// the base (new URL(path, base) would drop it for leading-slash paths).
function joinAppBaseUrl(appBaseUrl: string | undefined, path: string): string {
	const baseUrl = appBaseUrl || DEFAULT_APP_BASE_URL
	return `${baseUrl.replace(/\/+$/, "")}${path}`
}

// Opens the AbCodePass subscription page once a pending signup is authenticated (guarded so it fires once).
export function openAbCodePassSubscriptionIfPending(appBaseUrl: string | undefined): void {
	if (!pendingAbCodePassSubscribe) {
		return
	}
	pendingAbCodePassSubscribe = false
	UiServiceClient.openUrl(StringRequest.create({ value: joinAppBaseUrl(appBaseUrl, AB_CODE_PASS_SUBSCRIBE_PATH) })).catch((err) =>
		console.error("Failed to open AbCodePass subscription page:", err),
	)
}

export function buildAbCodePassSubscriptionPageUrl(appBaseUrl: string | undefined): string {
	// AbCodePass always bills the personal account, so force the personal
	// dashboard context for org-context users (matches EntitlementError and
	// the CLI's subscription links).
	return `${joinAppBaseUrl(appBaseUrl, AB_CODE_PASS_USAGE_PATH)}?personal=true`
}

// Signup/subscribe page for users who don't have a AbCodePass subscription yet.
export function buildAbCodePassSubscribeUrl(appBaseUrl: string | undefined): string {
	return joinAppBaseUrl(appBaseUrl, AB_CODE_PASS_SUBSCRIBE_PATH)
}
