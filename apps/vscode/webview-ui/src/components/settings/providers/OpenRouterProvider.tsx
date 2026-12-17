import { EmptyRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import { VSCodeButton, VSCodeLink } from "@vscode/webview-ui-toolkit/react";
import { useEffect, useState } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { AccountServiceClient } from "@/services/grpc-client";
import { useOpenRouterKeyInfo } from "../../ui/hooks/useOpenRouterKeyInfo";
import { DebouncedTextField } from "../common/DebouncedTextField";
import OpenRouterModelPicker from "../OpenRouterModelPicker";
import { formatPrice } from "../utils/pricingUtils";
import { useProviderApiKeyField } from "../utils/useProviderApiKeyField";

/**
 * Component to display OpenRouter balance information
 */
const OpenRouterBalanceDisplay = ({ apiKey }: { apiKey: string }) => {
	const { data: keyInfo, isLoading, error } = useOpenRouterKeyInfo(apiKey);

	if (isLoading) {
		return (
			<span
				style={{
					fontSize: "12px",
					color: "var(--vscode-descriptionForeground)",
				}}
			>
				Loading...
			</span>
		);
	}

	if (error || !keyInfo || keyInfo.limit === null) {
		// Don't show anything if there's an error, no info, or no limit set
		return null;
	}

	// Calculate remaining balance
	const remainingBalance = keyInfo.limit - keyInfo.usage;
	const formattedBalance = formatPrice(remainingBalance);

	return (
		<VSCodeLink
			href="https://openrouter.ai/settings/keys"
			style={{
				fontSize: "12px",
				color: "var(--vscode-foreground)",
				textDecoration: "none",
				fontWeight: 500,
				paddingLeft: 4,
				cursor: "pointer",
			}}
			title={`Remaining balance: ${formattedBalance}\nLimit: ${formatPrice(keyInfo.limit)}\nUsage: ${formatPrice(keyInfo.usage)}`}
		>
			Balance: {formattedBalance}
		</VSCodeLink>
	);
};

/**
 * Props for the OpenRouterProvider component
 */
interface OpenRouterProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
