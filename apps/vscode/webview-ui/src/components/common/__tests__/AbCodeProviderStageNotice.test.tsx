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
