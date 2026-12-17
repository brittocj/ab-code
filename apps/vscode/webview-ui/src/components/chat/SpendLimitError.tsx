import { VSCodeButton } from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import { useEffect, useState } from "react";
import { AccountServiceClient } from "@/services/grpc-client";

const COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
const COOLDOWN_KEY = "ab-code:spendLimitRequestCooldown";

type RequestButtonState = "idle" | "sending" | "sent";

function formatResetsAt(resetsAt?: string): string | null {
	if (!resetsAt) return null;
	try {
		const date = new Date(resetsAt);
		if (isNaN(date.getTime())) return null;
		return date.toLocaleDateString(undefined, {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	} catch {
		return null;
	}
}

interface SpendLimitErrorProps {
	/** Human-readable error message from the backend */
	message: string;
	/** Which period the limit applies to: "daily" | "monthly" */
	budgetPeriod?: string;
	/** The configured spend limit in USD */
	limitUsd?: number;
	/** How much the user has spent in USD this period */
	spentUsd?: number;
	/** ISO 8601 timestamp of when the limit resets (may be null for monthly) */
	resetsAt?: string;
}
