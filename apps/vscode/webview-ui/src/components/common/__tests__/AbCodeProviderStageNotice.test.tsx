import {
	type AbCodeProviderStage,
	abCodeProviderStageNotice,
} from "@shared/ab-code-provider-stage";
import type { ApiConfiguration } from "@shared/api";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { StateServiceClient } from "@/services/grpc-client";
import { clearSessionBannerDismissalsForTesting } from "@/utils/sessionBannerDismissals";
import AbCodeProviderStageNotice from "../AbCodeProviderStageNotice";

vi.mock("@/context/ExtensionStateContext", () => ({
	useExtensionState: vi.fn(),
}));
vi.mock("@/services/grpc-client", () => ({
	StateServiceClient: { dismissBanner: vi.fn(() => Promise.resolve({})) },
}));

const announcement = {
	title: "AB Code credits end on January 1, 2099",
	message: "Custom copy from PostHog.",
	supportUrl: "https://example.com/announcement",
};
const navigateToSettings = vi.fn();

function configure(
	apiConfiguration?: Partial<ApiConfiguration>,
	abCodeProviderStage: AbCodeProviderStage | null = {
		stage: "warning",
		announcement,
	},
	dismissedBanners: Array<{ bannerId: string; dismissedAt: number }> = [],
) {
	vi.mocked(useExtensionState).mockReturnValue({
		apiConfiguration,
		abCodeProviderStage: abCodeProviderStage ?? undefined,
		dismissedBanners,
		navigateToSettings,
	} as unknown as ReturnType<typeof useExtensionState>);
}

beforeEach(() => {
	vi.clearAllMocks();
	clearSessionBannerDismissalsForTesting();
});

describe("AbCodeProviderStageNotice", () => {
	it.each([
		["the flag is off", null],
		["sign-ups are paused", { stage: "paused" } as const],
	])("shows nothing when %s", (_, stage) => {
		configure({ actModeApiProvider: "ab-code" }, stage);
		const { container } = render(<AbCodeProviderStageNotice />);
		expect(container).toBeEmptyDOMElement();
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it.each([
		["plan", "ab-code"],
		["act", "ab-code-pass"],
	] as const)("shows PostHog copy when %s mode uses %s", (mode, provider) => {
		configure({
			planModeApiProvider: "anthropic",
			actModeApiProvider: "anthropic",
			[`${mode}ModeApiProvider`]: provider,
		});
		render(<AbCodeProviderStageNotice />);
		expect(screen.getByRole("dialog")).toHaveAccessibleName(announcement.title);
		expect(screen.getByRole("dialog")).toHaveTextContent(announcement.message);
		expect(
			screen.getByRole("link", { name: "Read the announcement" }),
		).toHaveAttribute("href", announcement.supportUrl);
	});

	it.each([
		"warning",
		"removed",
	] as const)("uses the shared %s copy and always links the announcement and refunds", (stage) => {
		configure({ actModeApiProvider: "ab-code" }, { stage });
		render(<AbCodeProviderStageNotice />);
		const notice = abCodeProviderStageNotice({ stage }, "tasks")!;
		expect(screen.getByRole("dialog")).toHaveAccessibleName(notice.title);
		const warning = stage === "warning";
		expect(screen.getByRole("dialog")).toHaveTextContent(
			warning
				? "Your local tasks will stay available."
				: "Your tasks and settings are not affected.",
		);
		// The warning text links the announcement inline; removed keeps the separate link.
		const announcement = warning
			? notice.announcementUrl
			: "Read the announcement";
		expect(screen.getByRole("link", { name: announcement })).toHaveAttribute(
			"href",
			notice.announcementUrl,
		);
		expect(
			screen.queryAllByRole("link", { name: "Read the announcement" }),
		).toHaveLength(warning ? 0 : 1);
		expect(screen.getByRole("dialog")).toHaveTextContent(
			`See our AbCodePass refund policy here: ${notice.refundsUrl}`,
		);
		expect(
			screen.getByRole("link", { name: notice.refundsUrl }),
		).toHaveAttribute("href", notice.refundsUrl);
	});

	it("colours the warning title amber, with no amber border, and leaves the removed stage neutral", () => {
		configure({ actModeApiProvider: "ab-code" }, { stage: "warning" });
		const { unmount } = render(<AbCodeProviderStageNotice />);
		expect(screen.getByRole("dialog").className).not.toMatch(/warning/);
		expect(screen.getByRole("heading").className).toMatch(/warning/);
		expect(
			screen.queryByRole("button", { name: "Got it" }),
		).not.toBeInTheDocument();
		unmount();

		configure({ actModeApiProvider: "ab-code" }, { stage: "removed" });
		render(<AbCodeProviderStageNotice />);
		expect(screen.getByRole("dialog").className).not.toMatch(/warning|error/);
	});

	it("does not notify users who are not on a AB Code provider", () => {
		configure({
			planModeApiProvider: "anthropic",
			actModeApiProvider: "openai",
		});
		const { container } = render(<AbCodeProviderStageNotice />);
		expect(container).toBeEmptyDOMElement();
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("opens provider settings and saves the dismissal", () => {
		configure(
			{ planModeApiProvider: "ab-code", actModeApiProvider: "ab-code-pass" },
			{ stage: "warning" },
		);
		render(<AbCodeProviderStageNotice />);
		fireEvent.click(
			screen.getByRole("button", { name: "Choose another provider" }),
		);
		expect(navigateToSettings).toHaveBeenCalledWith("api-config");
		expect(StateServiceClient.dismissBanner).toHaveBeenCalledWith({
			value: "ab-code-provider-notice-warning",
		});
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it.each([
		["the close button", "Close"],
	])("turns into a banner after %s", (_, button) => {
		configure({ actModeApiProvider: "ab-code" }, { stage: "warning" });
		render(<AbCodeProviderStageNotice />);
		fireEvent.click(screen.getByRole("button", { name: button }));
		expect(navigateToSettings).not.toHaveBeenCalled();
		expect(StateServiceClient.dismissBanner).toHaveBeenCalledWith({
			value: "ab-code-provider-notice-warning",
		});
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		// The whole banner is one link to the announcement.
		expect(
			screen.getByRole("link", { name: "AbCodePass ends on Jan 15, 2027" }),
		).toHaveAttribute(
			"href",
			abCodeProviderStageNotice({ stage: "warning" }, "tasks")!.announcementUrl,
		);
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});

	it("shows only the banner once the stage was dismissed, even after a restart", () => {
		configure({ actModeApiProvider: "ab-code" }, { stage: "warning" }, [
			{ bannerId: "ab-code-provider-notice-warning", dismissedAt: 1 },
		]);
		render(<AbCodeProviderStageNotice />);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(screen.getByRole("link")).toHaveClass(
			"bg-editor-warning-foreground/10",
		);
	});

	it("shows the popup again when the stage moves from warning to removed", () => {
		const dismissed = [
			{ bannerId: "ab-code-provider-notice-warning", dismissedAt: 1 },
		];
		configure(
			{ actModeApiProvider: "ab-code" },
			{ stage: "removed" },
			dismissed,
		);
		render(<AbCodeProviderStageNotice />);
		expect(screen.getByRole("dialog")).toHaveAccessibleName(
			abCodeProviderStageNotice({ stage: "removed" }, "tasks")!.title,
		);
	});

	it("shows no banner to users who moved to another provider", () => {
		configure({ actModeApiProvider: "anthropic" }, { stage: "warning" }, [
			{ bannerId: "ab-code-provider-notice-warning", dismissedAt: 1 },
		]);
		const { container } = render(<AbCodeProviderStageNotice />);
		expect(container).toBeEmptyDOMElement();
	});
});
