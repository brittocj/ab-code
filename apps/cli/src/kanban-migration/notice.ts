import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { resolveAbCodeDataDir } from "@ab-code/shared/storage";
import { getCliSubscriptionUrl } from "../utils/ab-code-pass-errors";

export const AB_CODE_PASS_NOTICE_ID = "ab-code-cli-ab-code-pass-intro";
const DESKTOP_NOTICE_ID = "ab-code-cli-desktop-launch";
const FORCE_NOTICE_ENV = "AB_CODE_FORCE_AB_CODE_PASS_NOTICE";
// Historically named for the AbCodePass promo; disables every startup notice.
const DISABLE_NOTICE_ENV = "AB_CODE_DISABLE_AB_CODE_PASS_NOTICE";
const DESKTOP_APP_URL = "https://ab-code.bot/desktop";

export interface CliMigrationNotice {
	id: string;
	title: string;
	body: string;
	url?: string;
	openLabel: string;
	/** Show over chat too, not only on the home view. */
	anyView?: boolean;
	/**
	 * A AB Code provider stage notice: "Choose another provider" and "Got it"
	 * buttons, the links listed under the body, amber for warning.
	 */
	providerStage?: "warning" | "removed";
	/** Second link on a provider stage notice. */
	refundsUrl?: string;
	/** Already closed once: show only the banner, not the dialog. */
	dismissed?: boolean;
}

export interface CliMigrationNoticeOptions {
	activeProviderId?: string;
	hideAbCodePass?: boolean;
}

function getAbCodePassNotice(): CliMigrationNotice {
	return {
		id: AB_CODE_PASS_NOTICE_ID,
		title: "Try AbCodePass",
		body: "AbCodePass is a $9.99/month subscription plan to get access to the latest open-weight coding models with enough quota for day-to-day work, at a much lower cost than paying API costs directly.",
		url: getCliSubscriptionUrl(),
		openLabel: "Open AbCodePass",
	};
}

function getDesktopNotice(): CliMigrationNotice {
	return {
		id: DESKTOP_NOTICE_ID,
		title: "Introducing AB Code Desktop",
		body: [
			"A native app for working with open weights models. Use it with AbCodePass and our free models, or BYOK.",
			"- Import tasks from Claude Code and Codex",
			"- Run AB Code on a regular schedule",
			"- Use web search tool and voice input",
			"- Browse Marketplace for plugins, MCPs, and skills",
			"Available for macOS and Windows.",
		].join("\n"),
		url: DESKTOP_APP_URL,
		openLabel: "Get AB Code Desktop",
	};
}

interface CliNoticeState {
	shown: Record<string, boolean>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readJsonRecord(filePath: string): Record<string, unknown> | undefined {
	if (!existsSync(filePath)) {
		return undefined;
	}
	try {
		const parsed = JSON.parse(readFileSync(filePath, "utf8")) as unknown;
		return isRecord(parsed) ? parsed : undefined;
	} catch {
		return undefined;
	}
}

function readNoticeState(filePath: string): CliNoticeState {
	const parsed = readJsonRecord(filePath);
	const shown: Record<string, boolean> = {};
	if (!parsed) {
		return { shown };
	}
	const rawShown = parsed.shown;
	if (!isRecord(rawShown)) {
		return { shown };
	}
	for (const [key, value] of Object.entries(rawShown)) {
		if (typeof value === "boolean") {
			shown[key] = value;
		}
	}
	return { shown };
}

function isForceNoticeEnabled(env: NodeJS.ProcessEnv): boolean {
	return env[FORCE_NOTICE_ENV]?.trim() === "1";
}

export function shouldSuppressAbCodeCliMigrationNoticeForActiveProvider(
	activeProviderId: string | undefined,
	env: NodeJS.ProcessEnv = process.env,
): boolean {
	return (
		activeProviderId?.trim() === "ab-code-pass" && !isForceNoticeEnabled(env)
	);
}

export function resolveCliNoticeStatePath(
	dataDir = resolveAbCodeDataDir(),
): string {
	return join(dataDir, "settings", "cli-notices.json");
}

export function getAbCodeCliMigrationNotice(
	dataDir = resolveAbCodeDataDir(),
	env: NodeJS.ProcessEnv = process.env,
	options: CliMigrationNoticeOptions = {},
): CliMigrationNotice | undefined {
	const noticePath = resolveCliNoticeStatePath(dataDir);
	const noticeState = readNoticeState(noticePath);
	const forceNotice = isForceNoticeEnabled(env);
	const disableNotice = env[DISABLE_NOTICE_ENV]?.trim() === "1";
	if (disableNotice && !forceNotice) {
		return undefined;
	}
	// At most one notice per launch, oldest first, so a user who has already
	// dismissed the AbCodePass intro sees the desktop launch on their next start.
	if (
		!options.hideAbCodePass &&
		!shouldSuppressAbCodeCliMigrationNoticeForActiveProvider(
			options.activeProviderId,
			env,
		) &&
		(forceNotice || !noticeState.shown[AB_CODE_PASS_NOTICE_ID])
	) {
		return getAbCodePassNotice();
	}
	if (!noticeState.shown[DESKTOP_NOTICE_ID]) {
		return getDesktopNotice();
	}
	return undefined;
}

export function isAbCodeCliNoticeShown(
	noticeId: string,
	dataDir = resolveAbCodeDataDir(),
): boolean {
	return (
		readNoticeState(resolveCliNoticeStatePath(dataDir)).shown[noticeId] === true
	);
}

export function markAbCodeCliMigrationNoticeShown(
	dataDir = resolveAbCodeDataDir(),
	noticeId = AB_CODE_PASS_NOTICE_ID,
): void {
	const noticePath = resolveCliNoticeStatePath(dataDir);
	const noticeState = readNoticeState(noticePath);
	const nextState: CliNoticeState = {
		shown: {
			...noticeState.shown,
			[noticeId]: true,
		},
	};
	mkdirSync(dirname(noticePath), { recursive: true, mode: 0o700 });
	writeFileSync(noticePath, `${JSON.stringify(nextState, null, 2)}\n`, "utf8");
}
