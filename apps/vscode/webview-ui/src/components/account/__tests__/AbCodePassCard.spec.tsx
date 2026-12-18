import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { useAbCodePassPromo } from "@/hooks/useAbCodePassPromo"
import { AbCodePassCard, AbCodePassWelcomeCallout } from "../AbCodePassCard"

vi.mock("@/hooks/useAbCodePassPromo", async (importOriginal) => {
	const actual = await importOriginal()
	return {
		...(actual as Record<string, unknown>),
		useAbCodePassPromo: vi.fn(),
	}
})

const mockPromo = (overrides: Partial<ReturnType<typeof useAbCodePassPromo>> = {}) => {
	vi.mocked(useAbCodePassPromo).mockReturnValue({
		isAbCodePassEnabled: true,
		isUsingAbCodePass: false,
		subscribeUrl: "https://app.ab-code.bot/onboarding/individual-plan",
		manageSubscriptionUrl: "https://app.ab-code.bot/dashboard/subscription",
		openSubscribePage: vi.fn(),
		openManageSubscriptionPage: vi.fn(),
		selectAbCodePassProvider: vi.fn(),
		switchToAbCodePassProvider: vi.fn(),
		...overrides,
	})
}

describe("AbCodePassCard", () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it("renders nothing when AbCodePass promotions are disabled", () => {
		mockPromo({ isAbCodePassEnabled: false })
		render(<AbCodePassCard />)
		expect(screen.queryByTestId("ab-code-pass-card")).not.toBeInTheDocument()
	})

	it("promotes AbCodePass when the user is not on the AbCodePass provider", () => {
		mockPromo()
		render(<AbCodePassCard />)
		expect(screen.getByText("Get AbCodePass")).toBeInTheDocument()
		expect(screen.getByText("Use AbCodePass Provider")).toBeInTheDocument()
		expect(screen.queryByText("Manage Subscription")).not.toBeInTheDocument()
	})

	it("switches to the AbCodePass provider on click", () => {
		const switchToAbCodePassProvider = vi.fn().mockResolvedValue(undefined)
		mockPromo({ switchToAbCodePassProvider })
		render(<AbCodePassCard />)
		fireEvent.click(screen.getByText("Use AbCodePass Provider"))
		expect(switchToAbCodePassProvider).toHaveBeenCalledTimes(1)
	})

	it("links to subscription management when already using AbCodePass", () => {
		mockPromo({ isUsingAbCodePass: true })
		render(<AbCodePassCard />)
		expect(screen.getByText("Manage Subscription")).toBeInTheDocument()
		expect(screen.queryByText("Get AbCodePass")).not.toBeInTheDocument()
	})
})

describe("AbCodePassWelcomeCallout", () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it("renders nothing when AbCodePass promotions are disabled", () => {
		mockPromo({ isAbCodePassEnabled: false })
		render(<AbCodePassWelcomeCallout />)
		expect(screen.queryByTestId("ab-code-pass-welcome-callout")).not.toBeInTheDocument()
	})

	it("mentions AbCodePass when promotions are enabled", () => {
		mockPromo()
		render(<AbCodePassWelcomeCallout />)
		expect(screen.getByTestId("ab-code-pass-welcome-callout")).toHaveTextContent("AbCodePass")
	})
})
