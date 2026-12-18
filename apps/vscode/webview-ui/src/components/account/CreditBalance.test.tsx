import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CreditBalance } from "./CreditBalance"

const extensionState = vi.hoisted(() => ({ abCodeProviderStage: undefined as { stage: string } | undefined }))
vi.mock("@/context/ExtensionStateContext", () => ({ useExtensionState: () => extensionState }))

describe("CreditBalance", () => {
	it("offers Add Credits only before a AB Code provider stage, then says purchases ended", () => {
		const props = {
			balance: 5,
			creditUrl: new URL("https://app.ab-code.bot/credits"),
			fetchCreditBalance: vi.fn(),
			isLoading: false,
			lastFetchTime: 0,
		}
		const { rerender } = render(<CreditBalance {...props} />)
		expect(screen.getByText("Add Credits")).toBeInTheDocument()
		expect(screen.queryByText("Credit purchases have ended.")).not.toBeInTheDocument()

		extensionState.abCodeProviderStage = { stage: "paused" }
		rerender(<CreditBalance {...props} />)
		expect(screen.queryByText("Add Credits")).not.toBeInTheDocument()
		expect(screen.getByText("Credit purchases have ended.")).toBeInTheDocument()
		expect(screen.getByText("CURRENT BALANCE")).toBeInTheDocument()
	})
})
