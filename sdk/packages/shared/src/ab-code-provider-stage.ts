const STAGES = ["paused", "warning", "removed"] as const;

export interface AbCodeProviderStage {
	stage: (typeof STAGES)[number];
	/** Notice copy from the PostHog variant payload. Missing fields use built-in defaults. */
	announcement?: {
		title?: string;
		message?: string;
		supportUrl?: string;
	};
}

/** variant: the PostHog flag value. Any truthy unknown variant pauses sign-ups only. */
export function resolveAbCodeProviderStage(
	variant: unknown,
	payload?: unknown,
): AbCodeProviderStage | undefined {
	if (!variant) return undefined;
	const state: AbCodeProviderStage = {
		stage: STAGES.find((value) => value === variant) ?? "paused",
	};
	let data: unknown = payload;
	try {
		data = typeof payload === "string" ? JSON.parse(payload) : payload;
	} catch {
		return state;
	}
	if (!data || typeof data !== "object") return state;
	// Validate each field alone so one bad field does not hide the others.
	const { title, message, supportUrl } = data as Record<string, unknown>;
	const announcement: NonNullable<AbCodeProviderStage["announcement"]> = {};
	if (typeof title === "string" && title.trim()) {
		announcement.title = title.trim();
	}
	if (typeof message === "string" && message.trim()) {
		announcement.message = message.trim();
	}
	if (typeof supportUrl === "string" && URL.canParse(supportUrl)) {
		const url = new URL(supportUrl);
		if (url.protocol === "https:" && !url.username && !url.password) {
			announcement.supportUrl = url.href;
		}
	}
	if (Object.keys(announcement).length) state.announcement = announcement;
	return state;
}

/**
 * What each AB Code provider stage allows. Call sites read these named
 * capabilities instead of comparing stage strings, so changing a stage only
 * touches this function. Shared by the CLI, the VS Code extension and the
 * desktop app; each keeps only its own flag name and copy.
 */
export function abCodeProviderCapabilities(
	state: AbCodeProviderStage | undefined,
) {
	const stage = state?.stage;
	return {
		/** New AB Code accounts, AbCodePass promos and AB Code-first onboarding. */
		canSignUp: !stage,
		/** Credit purchases and new organizations. */
		canPurchase: !stage,
		/** New Cloud tasks. */
		canStartCloud: !stage,
		/** The retirement notice for users on a AB Code provider. */
		showNotice: stage === "warning" || stage === "removed",
		/** AB Code providers in lists, onboarding sign-in and new or resumed tasks. */
		canUseAbCodeProvider: stage !== "removed",
		/** Desktop connectors. */
		canUseConnectors: stage !== "removed",
	};
}

/** The day AB Code credits and AbCodePass end, as users read it. */
export const AB_CODE_PROVIDER_END_DATE = "January 15, 2027";
export const AB_CODE_PROVIDER_ANNOUNCEMENT_URL = "https://www.brittocj.com/blog/ab-code/";

export const AB_CODE_PROVIDER_REFUNDS_URL =
	"https://www.brittocj.com/blog/ab-code/";

/** Shown where the Add / Buy Credits buttons were. */
export const AB_CODE_CREDIT_PURCHASES_ENDED = "Credit purchases have ended.";
export const AB_CODE_PASS_CLOSED =
	"AbCodePass is no longer accepting new subscribers.";

type NoticeStage = "warning" | "removed";

/**
 * "AB Code credits and AbCodePass end on …" (warning) or "… ended on …" (removed).
 * With `state`, the PostHog payload title wins when it is for this stage, so
 * every message names the same date as the notice.
 */
export function abCodeProviderStageTitle(
	stage: NoticeStage,
	state?: AbCodeProviderStage,
): string {
	const title = state?.stage === stage ? state.announcement?.title : undefined;
	// Drop end punctuation with a loop: a regex such as /[.!?]+$/ is slow on
	// long runs of "!" (CodeQL js/polynomial-redos).
	let end = title?.length ?? 0;
	while (end > 0 && ".!?".includes(title?.[end - 1] ?? "")) end--;
	return (
		title?.slice(0, end) ||
		`AB Code credits and AbCodePass ${stage === "removed" ? "ended" : "end"} on ${AB_CODE_PROVIDER_END_DATE}`
	);
}

export interface AbCodeProviderStageNotice {
	stage: NoticeStage;
	title: string;
	message: string;
	announcementUrl: string;
	refundsUrl: string;
}

/**
 * The retirement notice for the warning and removed stages, or undefined when
 * no notice applies. The PostHog payload overrides the title, the message and
 * the announcement link (`supportUrl`). `work` is the app's word for a user's
 * history.
 */
export function abCodeProviderStageNotice(
	state: AbCodeProviderStage | undefined,
	work: "tasks" | "conversations",
): AbCodeProviderStageNotice | undefined {
	if (!state || !abCodeProviderCapabilities(state).showNotice) return undefined;
	const stage: NoticeStage = state.stage === "removed" ? "removed" : "warning";
	const announcementUrl =
		state.announcement?.supportUrl ?? AB_CODE_PROVIDER_ANNOUNCEMENT_URL;
	const local = work === "conversations" ? "conversations and projects" : work;
	return {
		stage,
		title: state.announcement?.title ?? abCodeProviderStageTitle(stage),
		// The warning names the announcement URL inline; apps render it as a link.
		message:
			state.announcement?.message ??
			(stage === "removed"
				? `Choose another provider or a local model to continue. Your ${work} and settings are not affected. Thank you for building with us.`
				: `Thank you for supporting AB Code over the years. The AB Code team is onto a new journey; read full announcement and timeline here: ${announcementUrl}\n\nYou can keep using your AB Code account until ${AB_CODE_PROVIDER_END_DATE}. To continue afterward, choose another provider. Your local ${local} will stay available.`),
		announcementUrl,
		refundsUrl: AB_CODE_PROVIDER_REFUNDS_URL,
	};
}
