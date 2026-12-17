import { CLINE_CREDIT_PURCHASES_ENDED } from "@shared/ab-code-provider-stage";
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import { useEffect, useMemo, useState } from "react";
import VSCodeButtonLink from "@/components/common/VSCodeButtonLink";
import { useClineAuth } from "@/context/ClineAuthContext";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useClineProviderCapabilities } from "@/hooks/useClineProviderCapabilities";
import { AccountServiceClient } from "@/services/grpc-client";

interface CreditLimitErrorProps {
	currentBalance: number;
	totalSpent?: number;
	totalPromotions?: number;
	message: string;
	buyCreditsUrl?: string;
	retryFailedRequest?: () => Promise<boolean>;
}
