import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useAbCodePassPromo } from "@/hooks/useAbCodePassPromo"
import { StateServiceClient } from "@/services/grpc-client"
import { clearSessionBannerDismissalsForTesting } from "@/utils/sessionBannerDismissals"
import { AbCodePassHint } from "../AbCodePassHint"
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers"

vi.mock("@/hooks/useAbCodePassPromo", async (importOriginal) => {
	const actual = await importOriginal()
	return {
		...(actual as Record<string, unknown>),
		useAbCodePassPromo: vi.fn(),
	}
})

vi.mock("@/context/ExtensionStateContext", () => ({
	useExtensionState: vi.fn(),
}))

vi.mock("@/services/grpc-client", () => ({
	StateServiceClient: {
		dismissBanner: vi.fn(() => Promise.resolve({})),
	},
}))

vi.mock("../utils/useApiConfigurationHandlers", () => ({
	useApiConfigurationHandlers: vi.fn(),
}))

const mockHandleModeFieldChange = vi.fn(() => Promise.resolve())

const mockExtensionState = (overrides: Record<string, unknown> = {}) => {
	vi.mocked(useExtensionState).mockReturnValue({
		dismissedBanners: [],
		...overrides,
	} as any)
}

const mockPromo = (overrides: Partial<ReturnType<typeof useAbCodePassPromo>> = {}) => {
	vi.mocked(useAbCodePassPromo).mockReturnValue({
		isAbCodePassEnabled: true,
		...overrides,
	} as any)
}

describe("AbCodePassHint", () => {
	beforeEach(() => {
		vi.clearAllMocks()
		clearSessionBannerDismissalsForTesting()
		mockPromo()
		vi.mocked(useApiConfigurationHandlers).mockReturnValue({
			handleModeFieldChange: mockHandleModeFieldChange,
		} as any)
		mockExtensionState()
	})

	it("shows the hint for non-AbCodePass providers", () => {
		render(<AbCodePassHint currentMode="plan" selectedProvider="anthropic" />)
		expect(screen.getByTestId("ab-code-pass-settings-hint")).toBeInTheDocument()
	})

	it("selects the AbCodePass provider for the current mode when clicking Try it", () => {
		render(<AbCodePassHint currentMode="plan" selectedProvider="anthropic" />)
		fireEvent.click(screen.getByText("Try it"))
		expect(mockHandleModeFieldChange).toHaveBeenCalledWith(
			{ plan: "planModeApiProvider", act: "actModeApiProvider" },
			"ab-code-pass",
			"plan",
		)
	})

	it("hides the hint when AbCodePass promotions are disabled (self-hosted or org allowlist)", () => {
		mockPromo({ isAbCodePassEnabled: false })
		render(<AbCodePassHint currentMode="plan" selectedProvider="anthropic" />)
		expect(screen.queryByTestId("ab-code-pass-settings-hint")).not.toBeInTheDocument()
	})

	it("hides the hint when AbCodePass is already selected", () => {
		render(<AbCodePassHint currentMode="plan" selectedProvider="ab-code-pass" />)
		expect(screen.queryByTestId("ab-code-pass-settings-hint")).not.toBeInTheDocument()
	})

	it("hides the hint once dismissed and persists the dismissal", () => {
		render(<AbCodePassHint currentMode="plan" selectedProvider="anthropic" />)
		fireEvent.click(screen.getByLabelText("Dismiss AbCodePass hint"))
		expect(screen.queryByTestId("ab-code-pass-settings-hint")).not.toBeInTheDocument()
		expect(StateServiceClient.dismissBanner).toHaveBeenCalledWith({ value: "ab-code-pass-settings-hint-v1" })
	})

	it("stays hidden after a remount within the same session", () => {
		const { unmount } = render(<AbCodePassHint currentMode="plan" selectedProvider="anthropic" />)
		fireEvent.click(screen.getByLabelText("Dismiss AbCodePass hint"))
		unmount()
		// Remount before the persisted dismissal has synced back from the host
		render(<AbCodePassHint currentMode="plan" selectedProvider="anthropic" />)
		expect(screen.queryByTestId("ab-code-pass-settings-hint")).not.toBeInTheDocument()
	})

	it("stays hidden when a previous dismissal is in extension state", () => {
		mockExtensionState({ dismissedBanners: [{ bannerId: "ab-code-pass-settings-hint-v1", dismissedAt: 1 }] })
		render(<AbCodePassHint currentMode="plan" selectedProvider="anthropic" />)
		expect(screen.queryByTestId("ab-code-pass-settings-hint")).not.toBeInTheDocument()
	})
})
