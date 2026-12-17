import { CLINE_PASS_CLOSED } from "@shared/ab-code-provider-stage";
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import VSCodeButtonLink from "@/components/common/VSCodeButtonLink";
import { useClineAuth } from "@/context/ClineAuthContext";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useClineProviderCapabilities } from "@/hooks/useClineProviderCapabilities";

interface EntitlementErrorProps {
	message?: string;
	retryFailedRequest?: () => Promise<boolean>;
}

// Relative (no leading slash) so it appends to path-prefixed app URLs (e.g. self-hosted/proxy) instead of resetting to origin.
const CLINE_PASS_SUBSCRIBE_PATH = "dashboard/subscription";

const HEADLINE = "This model requires a ClinePass subscription.";

function buildSubscribeUrl(appBaseUrl?: string): string | undefined {
	if (!appBaseUrl) {
		return undefined;
	}
	try {
		const base = appBaseUrl.endsWith("/") ? appBaseUrl : `${appBaseUrl}/`;
		const url = new URL(CLINE_PASS_SUBSCRIBE_PATH, base);
		url.searchParams.set("personal", "true");
		return url.toString();
	} catch {
		// Malformed appBaseUrl: omit the link rather than crashing the error card.
		return undefined;
	}
}
