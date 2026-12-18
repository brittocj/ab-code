import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { AccountWelcomeView } from "../AccountWelcomeView"

vi.mock("@/context/ExtensionStateContext", () => ({ useExtensionState: vi.fn() }))
vi.mock("@/context/AbCodeAuthContext", () => ({
	useAbCodeSignIn: () => ({ isLoginLoading: false, authStatusMessage: null, handleSignIn: vi.fn() }),
}))
vi.mock("../AbCodePassCard", () => ({ AbCodePassWelcomeCallout: () => null }))

function renderWith(stage?: "paused") {
	vi.mocked(useExtensionState).mockReturnValue({
		abCodeProviderStage: stage && { stage },
		environment: "production",
	} as never)
	render(<AccountWelcomeView />)
}

describe("AccountWelcomeView", () => {
	it("offers sign-up when the flag is off", () => {
		renderWith()
		expect(screen.getByText("Sign up with AB Code")).toBeInTheDocument()
	})

	it("offers only sign-in once sign-ups are paused", () => {
		renderWith("paused")
		expect(screen.getByText("Sign in to AB Code")).toBeInTheDocument()
		expect(screen.queryByText(/sign up/i)).not.toBeInTheDocument()
	})
})
