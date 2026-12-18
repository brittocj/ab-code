import { renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { useApiConfigurationHandlers } from "@/components/settings/utils/useApiConfigurationHandlers"
import { useAbCodeAuth } from "@/context/AbCodeAuthContext"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useAbCodePassPromo } from "../useAbCodePassPromo"

vi.mock("@/context/ExtensionStateContext", () => ({
	useExtensionState: vi.fn(),
}))

vi.mock("@/context/AbCodeAuthContext", () => ({
	useAbCodeAuth: vi.fn(),
}))

vi.mock("@/components/settings/utils/useApiConfigurationHandlers", () => ({
	useApiConfigurationHandlers: vi.fn(),
}))

vi.mock("@/services/grpc-client", () => ({
	UiServiceClient: {
		openUrl: vi.fn(() => Promise.resolve({})),
	},
}))

const mockNavigateToSettings = vi.fn()
const mockHandleModeFieldChange = vi.fn(() => Promise.resolve())

const mockExtensionState = (overrides: Record<string, unknown> = {}) => {
	vi.mocked(useExtensionState).mockReturnValue({
		apiConfiguration: { planModeApiProvider: "anthropic", actModeApiProvider: "anthropic" },
		environment: "production",
		navigateToSettings: mockNavigateToSettings,
		remoteConfigSettings: undefined,
		mode: "act",
		planActSeparateModelsSetting: false,
		...overrides,
	} as any)
}

describe("useAbCodePassPromo", () => {
	beforeEach(() => {
		vi.clearAllMocks()
		vi.mocked(useAbCodeAuth).mockReturnValue({ abCodeUser: null } as any)
		vi.mocked(useApiConfigurationHandlers).mockReturnValue({
			handleModeFieldChange: mockHandleModeFieldChange,
		} as any)
		mockExtensionState()
	})

	it("is enabled when no remote config restricts providers", () => {
		const { result } = renderHook(() => useAbCodePassPromo())
		expect(result.current.isAbCodePassEnabled).toBe(true)
	})

	it.each(["paused", "warning", "removed"] as const)("is disabled in the %s stage", (stage) => {
		mockExtensionState({ abCodeProviderStage: { stage } })
		const { result } = renderHook(() => useAbCodePassPromo())
		expect(result.current.isAbCodePassEnabled).toBe(false)
	})

	it("is disabled in self-hosted mode", () => {
		mockExtensionState({ environment: "selfHosted" })
		const { result } = renderHook(() => useAbCodePassPromo())
		expect(result.current.isAbCodePassEnabled).toBe(false)
	})

	it("is disabled when the environment is unknown", () => {
		mockExtensionState({ environment: undefined })
		const { result } = renderHook(() => useAbCodePassPromo())
		expect(result.current.isAbCodePassEnabled).toBe(false)
	})

	it("is disabled when the org remote config excludes ab-code-pass", () => {
		mockExtensionState({ remoteConfigSettings: { remoteConfiguredProviders: ["anthropic", "openrouter"] } })
		const { result } = renderHook(() => useAbCodePassPromo())
		expect(result.current.isAbCodePassEnabled).toBe(false)
	})

	it("stays enabled when the org remote config includes ab-code-pass", () => {
		mockExtensionState({ remoteConfigSettings: { remoteConfiguredProviders: ["anthropic", "ab-code-pass"] } })
		const { result } = renderHook(() => useAbCodePassPromo())
		expect(result.current.isAbCodePassEnabled).toBe(true)
	})

	it("detects when either mode already uses the AbCodePass provider", () => {
		mockExtensionState({
			apiConfiguration: { planModeApiProvider: "ab-code-pass", actModeApiProvider: "anthropic" },
		})
		const { result } = renderHook(() => useAbCodePassPromo())
		expect(result.current.isUsingAbCodePass).toBe(true)
	})

	it("only reflects the current mode's provider when plan/act use separate models", () => {
		mockExtensionState({
			apiConfiguration: { planModeApiProvider: "ab-code-pass", actModeApiProvider: "anthropic" },
			planActSeparateModelsSetting: true,
			mode: "act",
		})
		const { result: actResult } = renderHook(() => useAbCodePassPromo())
		expect(actResult.current.isUsingAbCodePass).toBe(false)

		mockExtensionState({
			apiConfiguration: { planModeApiProvider: "ab-code-pass", actModeApiProvider: "anthropic" },
			planActSeparateModelsSetting: true,
			mode: "plan",
		})
		const { result: planResult } = renderHook(() => useAbCodePassPromo())
		expect(planResult.current.isUsingAbCodePass).toBe(true)
	})

	it("switches provider mode-aware and navigates to API settings on success", async () => {
		const { result } = renderHook(() => useAbCodePassPromo())
		await result.current.switchToAbCodePassProvider()
		// handleModeFieldChange only touches the current mode when plan/act use
		// separate models, so the other mode's provider is never overwritten.
		expect(mockHandleModeFieldChange).toHaveBeenCalledWith(
			{ plan: "planModeApiProvider", act: "actModeApiProvider" },
			"ab-code-pass",
			"act",
		)
		expect(mockNavigateToSettings).toHaveBeenCalledWith("api-config")
	})

	it("passes the current plan mode to the provider update", async () => {
		mockExtensionState({ mode: "plan" })
		const { result } = renderHook(() => useAbCodePassPromo())
		await result.current.switchToAbCodePassProvider()
		expect(mockHandleModeFieldChange).toHaveBeenCalledWith(
			{ plan: "planModeApiProvider", act: "actModeApiProvider" },
			"ab-code-pass",
			"plan",
		)
	})

	it("does not navigate to settings when the provider update fails", async () => {
		mockHandleModeFieldChange.mockRejectedValueOnce(new Error("update failed"))
		const { result } = renderHook(() => useAbCodePassPromo())
		await result.current.switchToAbCodePassProvider()
		expect(mockNavigateToSettings).not.toHaveBeenCalled()
	})

	it("reports selection success and failure via the returned promise", async () => {
		const { result } = renderHook(() => useAbCodePassPromo())
		await expect(result.current.selectAbCodePassProvider()).resolves.toBe(true)
		mockHandleModeFieldChange.mockRejectedValueOnce(new Error("update failed"))
		await expect(result.current.selectAbCodePassProvider()).resolves.toBe(false)
	})
})
