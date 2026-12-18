import { AB_CODE_PROVIDER_REMOVED_MESSAGE, abCodeProviderRemovedMessage } from "@shared/ab-code-provider-stage"
import type { AbCodeMessage } from "@shared/ExtensionMessage"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import ErrorRow from "./ErrorRow"

const mockSetUserOrganization = vi.hoisted(() => vi.fn())
const mockUpdateApiConfigurationProto = vi.hoisted(() => vi.fn())
const mockNavigateToSettingsModelPicker = vi.hoisted(() => vi.fn())
const mockNavigateToSettings = vi.hoisted(() => vi.fn())
const mockApiConfiguration = vi.hoisted(() => ({
	planModeApiProvider: "ab-code-pass",
	actModeApiProvider: "ab-code-pass",
	planModeAbCodePassModelId: "ab-code-pass/test-plan-model",
	actModeAbCodePassModelId: "ab-code-pass/test-act-model",
}))

// Mock the auth context
vi.mock("@/context/AbCodeAuthContext", () => ({
	useAbCodeAuth: () => ({
		abCodeUser: null,
		switchOrganization: mockSetUserOrganization,
		accountSwitch: null,
	}),
	useAbCodeSignIn: () => ({
		isLoginLoading: false,
	}),
	handleSignOut: vi.fn(),
}))

vi.mock("@/context/ExtensionStateContext", () => ({
	useExtensionState: () => ({
		apiConfiguration: mockApiConfiguration,
		mode: "act",
		providerModelsByProvider: {},
		startProviderModelsRequest: vi.fn(),
		applyProviderModelsResponse: vi.fn(),
		navigateToSettingsModelPicker: mockNavigateToSettingsModelPicker,
		navigateToSettings: mockNavigateToSettings,
	}),
}))

// Mock CreditLimitError component
vi.mock("@/components/chat/CreditLimitError", () => ({
	default: ({ message }: { message: string }) => <div data-testid="credit-limit-error">{message}</div>,
}))

// Mock EntitlementError component
vi.mock("@/components/chat/EntitlementError", () => ({
	default: ({ message }: { message: string }) => <div data-testid="entitlement-error">{message}</div>,
}))

vi.mock("@/services/grpc-client", () => ({
	AccountServiceClient: {
		setUserOrganization: mockSetUserOrganization,
	},
	ModelsServiceClient: {
		updateApiConfigurationProto: mockUpdateApiConfigurationProto,
		commitModelSelection: vi.fn().mockResolvedValue({}),
		resolveProviderModels: vi.fn().mockResolvedValue({ providerId: "ab-code", models: {} }),
	},
}))

// Mock AbCodeError
vi.mock("../../../../src/services/error/AbCodeError", () => ({
	AbCodeError: {
		parse: vi.fn(),
	},
	AbCodeErrorType: {
		Balance: "balance",
		RateLimit: "rateLimit",
		Auth: "auth",
		Entitlement: "entitlement",
		OrgAbCodePassRestriction: "orgAbCodePassRestriction",
		AbCodePassLimit: "abCodePassLimit",
		AbCodeFreeModelLimit: "abCodeFreeModelLimit",
		AbCodeFreePromotionEnded: "abCodeFreePromotionEnded",
		QuotaExceeded: "quotaExceeded",
		NotFound: "notFound",
	},
	MODEL_NOT_FOUND_GUIDANCE: "Check the model ID and base URL in API Configuration settings.",
}))

describe("ErrorRow", () => {
	const mockMessage: AbCodeMessage = {
		ts: 123456789,
		type: "say",
		say: "error",
		text: "Test error message",
	}

	beforeEach(() => {
		vi.clearAllMocks()
		mockSetUserOrganization.mockResolvedValue(true)
		mockUpdateApiConfigurationProto.mockResolvedValue({})
	})

	it("renders basic error message", () => {
		render(<ErrorRow errorType="error" message={mockMessage} />)

		expect(screen.getByText("Test error message")).toBeInTheDocument()
	})

	it("shows a blocked task after the AB Code provider removal as guidance with Open settings", () => {
		render(<ErrorRow errorType="error" message={{ ...mockMessage, text: AB_CODE_PROVIDER_REMOVED_MESSAGE }} />)

		const text = screen.getByText(AB_CODE_PROVIDER_REMOVED_MESSAGE)
		expect(text).not.toHaveClass("text-error")
		fireEvent.click(screen.getByRole("button", { name: "Open settings" }))
		expect(mockNavigateToSettings).toHaveBeenCalledWith("api-config")
	})

	it("treats a removed message led by the PostHog title the same way", () => {
		const text = abCodeProviderRemovedMessage({
			stage: "removed",
			announcement: { title: "AB Code credits and AbCodePass ended on May 1, 2027" },
		})
		expect(text.startsWith("AB Code credits and AbCodePass ended on May 1, 2027. ")).toBe(true)
		render(<ErrorRow errorType="error" message={{ ...mockMessage, text }} />)
		expect(screen.getByText(text)).not.toHaveClass("text-error")
		expect(screen.getByRole("button", { name: "Open settings" })).toBeInTheDocument()
	})

	it("renders mistake limit reached error", () => {
		const mistakeMessage = { ...mockMessage, text: "Mistake limit reached" }
		render(<ErrorRow errorType="mistake_limit_reached" message={mistakeMessage} />)

		expect(screen.getByText("Mistake limit reached")).toBeInTheDocument()
	})

	it("renders diff error", () => {
		render(<ErrorRow errorType="diff_error" message={mockMessage} />)

		expect(
			screen.getByText("The model used search patterns that don't match anything in the file. Retrying..."),
		).toBeInTheDocument()
	})

	it("renders abCodeignore error", () => {
		const abCodeignoreMessage = { ...mockMessage, text: "/path/to/file.txt" }
		render(<ErrorRow errorType="abCodeignore_error" message={abCodeignoreMessage} />)

		expect(screen.getByText(/AB Code tried to access/)).toBeInTheDocument()
		expect(screen.getByText("/path/to/file.txt")).toBeInTheDocument()
	})

	describe("API error handling", () => {
		it("renders credit limit error when balance error is detected", async () => {
			const mockAbCodeError = {
				message: "Insufficient credits",
				isErrorType: vi.fn((type) => type === "balance"),
				_error: {
					details: {
						current_balance: 0,
						total_spent: 10.5,
						total_promotions: 5.0,
						message: "You have run out of credits.",
						buy_credits_url: "https://app.ab-code.bot/dashboard",
					},
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage="Insufficient credits error" errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("credit-limit-error")).toBeInTheDocument()
			expect(screen.getByText("You have run out of credits.")).toBeInTheDocument()
		})

		it("does not show AB Code credits CTA for non-AB Code balance errors without a provider URL", async () => {
			const mockAbCodeError = {
				message: "Not enough credits available",
				providerId: "zai",
				isErrorType: vi.fn((type) => type === "balance"),
				_error: {
					code: "insufficient_credits",
					providerId: "zai",
					details: {
						current_balance: 0,
						message: "Not enough credits available",
					},
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage="Insufficient credits error" errorType="error" message={mockMessage} />)

			expect(screen.queryByTestId("credit-limit-error")).not.toBeInTheDocument()
			expect(screen.getByText(/\[zai\]/)).toBeInTheDocument()
		})

		it("renders rate limit error with request ID", async () => {
			const mockAbCodeError = {
				message: "Rate limit exceeded",
				isErrorType: vi.fn((type) => type === "rateLimit"),
				_error: {
					request_id: "req_123456",
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage="Rate limit exceeded" errorType="error" message={mockMessage} />)

			expect(screen.getByText("Rate limit exceeded")).toBeInTheDocument()
			expect(screen.getByText("Request ID: req_123456")).toBeInTheDocument()
		})

		it("renders quota exceeded error", async () => {
			const mockAbCodeError = {
				message: "Inference cap reached",
				isErrorType: vi.fn((type) => type === "quotaexceeded"),
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage="The message" errorType="error" message="" />)
			expect(screen.getByText("Inference cap reached")).toBeInTheDocument()
		})

		it("renders entitlement error when AbCodeError detects AbCodeNotSubscribedError", async () => {
			const cliMessage =
				"No access to AbCodePass subscription models yet. Subscribe to AbCodePass, the low cost open weights model coding plan:"
			const mockAbCodeError = {
				message: cliMessage,
				isErrorType: vi.fn((type) => type === "entitlement"),
				providerId: "ab-code-pass",
				_error: {
					message: cliMessage,
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={cliMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("entitlement-error")).toBeInTheDocument()
			expect(screen.getByText(cliMessage)).toBeInTheDocument()
			expect(screen.queryByText(/\[ab-code-pass\]/i)).not.toBeInTheDocument()
		})

		it("renders entitlement error when AbCodeError detects a raw required-plan message", async () => {
			const rawMessage = "403 Error 403: the user is not subscribed to required model plan"
			const mockAbCodeError = {
				message: rawMessage,
				isErrorType: vi.fn((type) => type === "entitlement"),
				providerId: "ab-code-pass",
				_error: {
					message: rawMessage,
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={rawMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("entitlement-error")).toBeInTheDocument()
			expect(screen.getByText(rawMessage)).toBeInTheDocument()
		})

		it("renders organization account AbCodePass restriction with friendly account switching copy", async () => {
			const rawMessage = "403 Error 403: organization accounts cannot use individual model inference subscriptions"
			const mockAbCodeError = {
				message: rawMessage,
				isErrorType: vi.fn((type) => type === "orgAbCodePassRestriction"),
				providerId: "ab-code",
				_error: {
					message: rawMessage,
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={rawMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("org-ab-code-pass-restriction-error")).toBeInTheDocument()
			expect(screen.getByText(/Organization accounts cannot use AbCodePass subscriptions/)).toBeInTheDocument()
			expect(screen.queryByText(rawMessage)).not.toBeInTheDocument()

			fireEvent.click(screen.getByText("Switch to personal account"))

			await waitFor(() => expect(mockSetUserOrganization).toHaveBeenCalledWith())
			expect(screen.getByText("Switched to personal account")).toBeInTheDocument()
		})

		it("renders organization AbCodePass restriction when AbCodeError detects the SDK formatted message", async () => {
			const formattedMessage =
				"Organization accounts cannot use AbCodePass subscriptions. Go to /account -> change account to switch to your personal account for AbCodePass"
			const mockAbCodeError = {
				message: formattedMessage,
				isErrorType: vi.fn((type) => type === "orgAbCodePassRestriction"),
				providerId: "ab-code-pass",
				_error: {
					message: formattedMessage,
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={formattedMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("org-ab-code-pass-restriction-error")).toBeInTheDocument()
			expect(screen.queryByText(formattedMessage)).not.toBeInTheDocument()
		})

		it("renders AbCodePass limit error and switches to AB Code usage-based billing", async () => {
			const limitMessage = "You have reached your weekly AbCodepass limit. The limit resets in 7d, please try again later."
			const mockAbCodeError = {
				message: limitMessage,
				isErrorType: vi.fn((type) => type === "abCodePassLimit"),
				providerId: "ab-code-pass",
				_error: {
					message: limitMessage,
				},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={limitMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("ab-code-pass-limit-error")).toBeInTheDocument()
			expect(screen.getByText(limitMessage)).toBeInTheDocument()

			fireEvent.click(screen.getByText("Switch to Usage-Based billing"))

			await waitFor(() => expect(mockUpdateApiConfigurationProto).toHaveBeenCalledTimes(1))
			const request = mockUpdateApiConfigurationProto.mock.calls[0][0]
			expect(request.apiConfiguration.planModeApiProvider).toBe("ab-code")
			expect(request.apiConfiguration.actModeApiProvider).toBe("ab-code")
			expect(request.apiConfiguration.planModeAbCodeModelId).toBeUndefined()
			expect(request.apiConfiguration.actModeAbCodeModelId).toBeUndefined()
			expect(screen.getByText("Switched to Usage-Based billing")).toBeInTheDocument()
		})

		it("renders a daily free model limit without usage-billing guidance", async () => {
			const limitMessage = "Daily free limit reached on model deepseek/deepseek-v4-flash. Try again in 23h 59m"
			const mockAbCodeError = {
				message: limitMessage,
				isErrorType: vi.fn((type) => type === "abCodeFreeModelLimit"),
				providerId: "ab-code",
				_error: { message: limitMessage },
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={limitMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("ab-code-free-model-limit-error")).toBeInTheDocument()
			expect(screen.getByText(/You've reached today's free usage limit for this model/)).toBeInTheDocument()
			expect(screen.getByText(/Try again in 23h 59m/)).toBeInTheDocument()
			expect(screen.queryByText(limitMessage)).not.toBeInTheDocument()
			expect(screen.queryByText(/deepseek-v4-flash/i)).not.toBeInTheDocument()
			expect(screen.queryByText(/Switch to Usage-Based billing/i)).not.toBeInTheDocument()
		})

		it("renders the promotion-ended card with a route into the model picker", async () => {
			const rawMessage = "Error 404: Model not found"
			const mockAbCodeError = {
				message: rawMessage,
				isErrorType: vi.fn((type) => type === "abCodeFreePromotionEnded"),
				providerId: "ab-code",
				modelId: "ab-code-free/glm-5",
				_error: { message: rawMessage },
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={rawMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByTestId("ab-code-free-promotion-ended-error")).toBeInTheDocument()
			expect(screen.getByText("Free model promotion ended")).toBeInTheDocument()
			expect(screen.getByText(/no longer available/)).toBeInTheDocument()
			// The raw backend message is replaced by the dedicated copy.
			expect(screen.queryByText(rawMessage)).not.toBeInTheDocument()

			fireEvent.click(screen.getByText("Select a Model"))
			expect(mockNavigateToSettingsModelPicker).toHaveBeenCalledWith({ targetSection: "api-config" })
		})

		it("renders friendly logged-out message and sign in button when user is not signed in", async () => {
			const mockAbCodeError = {
				message: "Authentication failed",
				isErrorType: vi.fn((type) => type === "auth"),
				providerId: "ab-code",
				_error: {},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage="Authentication failed" errorType="error" message={mockMessage} />)

			expect(screen.queryByText("Authentication failed")).not.toBeInTheDocument()
			expect(screen.getByText(/Whoops looks like you're logged out/)).toBeInTheDocument()
			expect(screen.getByText("Sign in to AB Code")).toBeInTheDocument()
		})

		it("renders a 404 as the real message plus model/endpoint guidance, never the sign-in prompt", async () => {
			const rawMessage = 'model "qwen3-coder" not found'
			const mockAbCodeError = {
				message: rawMessage,
				isErrorType: vi.fn((type) => type === "notFound"),
				providerId: "openai-compatible",
				_error: { message: rawMessage, status: 404 },
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={rawMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByText(rawMessage)).toBeInTheDocument()
			expect(screen.getByText(/The model or endpoint was not found/)).toBeInTheDocument()
			expect(screen.getByText(/Check the model ID and base URL/)).toBeInTheDocument()
			expect(screen.queryByText(/logged out/)).not.toBeInTheDocument()
			expect(screen.queryByText("Sign in to AB Code")).not.toBeInTheDocument()
		})

		it("does not repeat guidance the host already appended to a not-found message", async () => {
			const rawMessage = "Model not found Check the model ID and base URL in API Configuration settings."
			const mockAbCodeError = {
				message: rawMessage,
				isErrorType: vi.fn((type) => type === "notFound"),
				providerId: "ab-code",
				_error: { message: rawMessage, status: 404 },
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={rawMessage} errorType="error" message={mockMessage} />)

			expect(screen.getAllByText(/Check the model ID and base URL/)).toHaveLength(1)
			expect(screen.queryByText(/The model or endpoint was not found/)).not.toBeInTheDocument()
		})

		it("renders a 404 from the ab-code provider as the real message, not the logged-out card", async () => {
			const rawMessage = "Error 404: Model not found"
			const mockAbCodeError = {
				message: rawMessage,
				isErrorType: vi.fn((type) => type === "notFound"),
				providerId: "ab-code",
				_error: { message: rawMessage, status: 404 },
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiRequestFailedMessage={rawMessage} errorType="error" message={mockMessage} />)

			expect(screen.getByText(rawMessage)).toBeInTheDocument()
			expect(screen.queryByText(/logged out/)).not.toBeInTheDocument()
			expect(screen.queryByText("Sign in to AB Code")).not.toBeInTheDocument()
		})

		it("renders PowerShell troubleshooting link when error mentions PowerShell", async () => {
			const mockAbCodeError = {
				message: "PowerShell is not recognized as an internal or external command",
				isErrorType: vi.fn(() => false),
				_error: {},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(
				<ErrorRow
					apiRequestFailedMessage="PowerShell is not recognized as an internal or external command"
					errorType="error"
					message={mockMessage}
				/>,
			)

			expect(screen.getByText(/PowerShell is not recognized/)).toBeInTheDocument()
			expect(screen.getByText("troubleshooting guide")).toBeInTheDocument()
			expect(screen.getByRole("link", { name: "troubleshooting guide" })).toHaveAttribute(
				"href",
				"https://github.com/ab-code/ab-code/wiki/TroubleShooting-%E2%80%90-%22PowerShell-is-not-recognized-as-an-internal-or-external-command%22",
			)
		})

		it("handles apiReqStreamingFailedMessage instead of apiRequestFailedMessage", async () => {
			const mockAbCodeError = {
				message: "Streaming failed",
				isErrorType: vi.fn(() => false),
				_error: {},
			}

			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(mockAbCodeError as any)

			render(<ErrorRow apiReqStreamingFailedMessage="Streaming failed" errorType="error" message={mockMessage} />)

			expect(screen.getByText("Streaming failed")).toBeInTheDocument()
		})

		it("falls back to regular error message when AbCodeError.parse returns null", async () => {
			const { AbCodeError } = await import("../../../../src/services/error/AbCodeError")
			vi.mocked(AbCodeError.parse).mockReturnValue(undefined)

			render(<ErrorRow apiRequestFailedMessage="Some API error" errorType="error" message={mockMessage} />)

			// When AbCodeError.parse returns null, we display the raw error message for non-AB Code providers
			// Since abCodeError is undefined, isAbCodeUsageBillingProvider is false, so we show the raw apiRequestFailedMessage
			expect(screen.getByText("Some API error")).toBeInTheDocument()
		})

		it("renders regular error message when no API error messages are provided", () => {
			render(<ErrorRow errorType="error" message={mockMessage} />)

			expect(screen.getByText("Test error message")).toBeInTheDocument()
		})
	})
})
