import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import EntitlementError from "./EntitlementError"

const mockAuth: { abCodeUser: { appBaseUrl?: string } | null } = {
	abCodeUser: null,
}

const mockCapabilities = { canPurchase: true }

vi.mock("@/context/AbCodeAuthContext", () => ({
	useAbCodeAuth: () => mockAuth,
}))

const navigateToSettings = vi.hoisted(() => vi.fn())
vi.mock("@/context/ExtensionStateContext", () => ({
	useExtensionState: () => ({ navigateToSettings }),
}))

vi.mock("@/hooks/useAbCodeProviderCapabilities", () => ({
	useAbCodeProviderCapabilities: () => mockCapabilities,
}))

const getSubscribeHref = () => screen.getByRole("link", { name: /get abCodepass/i }).getAttribute("href")
const querySubscribeLink = () => screen.queryByRole("link", { name: /get abCodepass/i })

describe("EntitlementError", () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockAuth.abCodeUser = null
		mockCapabilities.canPurchase = true
	})

	it("offers no subscription once purchases stop", () => {
		mockCapabilities.canPurchase = false
		mockAuth.abCodeUser = { appBaseUrl: "https://app.ab-code.bot" }
		const detail = "No access to AbCodePass subscription models yet. Subscribe to AbCodePass: https://app.ab-code.bot/x"
		render(<EntitlementError message={detail} />)
		expect(querySubscribeLink()).toBeNull()
		expect(screen.queryByText(detail)).toBeNull()
		expect(screen.queryByText(/subscribe to abCodepass/i)).toBeNull()
		expect(
			screen.getByText("AbCodePass is no longer accepting new subscribers. Choose another provider to continue."),
		).toBeInTheDocument()
		fireEvent.click(screen.getByText("Open settings"))
		expect(navigateToSettings).toHaveBeenCalledWith("api-config")
		expect(screen.getByText("Retry Request")).toBeInTheDocument()
	})

	it("shows friendly copy with the backend detail as muted support text", () => {
		render(<EntitlementError message="Error 403: the user is not subscribed to required model plan" />)
		expect(screen.getByText("This model requires a AbCodePass subscription.")).toBeInTheDocument()
		expect(screen.getByText("Error 403: the user is not subscribed to required model plan")).toBeInTheDocument()
		expect(screen.queryByText("Open settings")).not.toBeInTheDocument()
	})

	it("omits the subscribe link when no usable app base URL is available", () => {
		render(<EntitlementError />)
		expect(querySubscribeLink()).toBeNull()

		mockAuth.abCodeUser = {}
		render(<EntitlementError />)
		expect(querySubscribeLink()).toBeNull()

		mockAuth.abCodeUser = { appBaseUrl: "not a valid url" }
		render(<EntitlementError />)
		expect(querySubscribeLink()).toBeNull()
	})

	it("builds the subscribe link from the authenticated user's app base URL", () => {
		mockAuth.abCodeUser = { appBaseUrl: "https://staging-app.ab-code.bot" }
		const { unmount } = render(<EntitlementError />)
		expect(getSubscribeHref()).toBe("https://staging-app.ab-code.bot/dashboard/subscription?personal=true")
		unmount()

		mockAuth.abCodeUser = {
			appBaseUrl: "https://proxy.enterprise.com/ab-code/app",
		}
		render(<EntitlementError />)
		expect(getSubscribeHref()).toBe("https://proxy.enterprise.com/ab-code/app/dashboard/subscription?personal=true")
	})

	it("uses the shared recovery handler when Retry Request is clicked", () => {
		const retryFailedRequest = vi.fn().mockResolvedValue(true)
		render(<EntitlementError retryFailedRequest={retryFailedRequest} />)
		// VSCodeButton has no ARIA role in jsdom; click by label text instead.
		fireEvent.click(screen.getByText("Retry Request"))
		expect(retryFailedRequest).toHaveBeenCalledTimes(1)
	})
})
