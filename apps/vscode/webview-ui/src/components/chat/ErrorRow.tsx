import { AB_CODE_PROVIDER_REMOVED_GUIDANCE } from "@shared/ab-code-provider-stage"
import type { AbCodeMessage } from "@shared/ExtensionMessage"
import { memo } from "react"
import { AbCodeAuthStatus } from "@/components/account/AbCodeAuthStatus"
import AbCodeFreeModelLimitError from "@/components/chat/AbCodeFreeModelLimitError"
import AbCodeFreePromotionEndedError from "@/components/chat/AbCodeFreePromotionEndedError"
import AbCodePassLimitError from "@/components/chat/AbCodePassLimitError"
import CreditLimitError from "@/components/chat/CreditLimitError"
import EntitlementError from "@/components/chat/EntitlementError"
import OrgAbCodePassRestrictionError from "@/components/chat/OrgAbCodePassRestrictionError"
import SpendLimitError from "@/components/chat/SpendLimitError"
import { Button } from "@/components/ui/button"
import { useAbCodeAuth, useAbCodeSignIn } from "@/context/AbCodeAuthContext"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { AbCodeError, AbCodeErrorType, MODEL_NOT_FOUND_GUIDANCE } from "../../../../src/services/error/AbCodeError"

const _errorColor = "var(--vscode-errorForeground)"

interface ErrorRowProps {
	message: AbCodeMessage
	errorType: "error" | "mistake_limit_reached" | "diff_error" | "abCodeignore_error"
	apiRequestFailedMessage?: string
	apiReqStreamingFailedMessage?: string
	retryFailedRequest?: () => Promise<boolean>
}

const ErrorRow = memo((props: ErrorRowProps) => {
	const { message, errorType, apiRequestFailedMessage, apiReqStreamingFailedMessage, retryFailedRequest } = props
	const { abCodeUser } = useAbCodeAuth()
	const { navigateToSettings } = useExtensionState()
	const rawApiError = apiRequestFailedMessage || apiReqStreamingFailedMessage

	const { isLoginLoading, authStatusMessage, handleSignIn } = useAbCodeSignIn()

	const renderErrorContent = () => {
		switch (errorType) {
			case "error":
			case "mistake_limit_reached":
				// Handle API request errors with special error parsing
				if (rawApiError) {
					// FIXME: AbCodeError parsing should not be applied to non-AB Code providers, but it seems we're using abCodeErrorMessage below in the default error display
					const abCodeError = AbCodeError.parse(rawApiError)
					const errorMessage = abCodeError?._error?.message || abCodeError?.message || rawApiError
					const requestId = abCodeError?._error?.request_id
					const providerId = abCodeError?.providerId || abCodeError?._error?.providerId
					// Deliberately narrower than the shared isAbCodeManagedProvider (which
					// also matches ab-code-pass): only usage-billing errors get the credit
					// and login prompts below.
					const isAbCodeUsageBillingProvider = providerId === "ab-code"
					const errorCode = abCodeError?._error?.code

					if (abCodeError?.isErrorType(AbCodeErrorType.Balance)) {
						const errorDetails = abCodeError._error?.details
						if (isAbCodeUsageBillingProvider || errorDetails?.buy_credits_url) {
							return (
								<CreditLimitError
									buyCreditsUrl={errorDetails?.buy_credits_url}
									currentBalance={errorDetails?.current_balance}
									message={errorDetails?.message}
									retryFailedRequest={retryFailedRequest}
									totalPromotions={errorDetails?.total_promotions}
									totalSpent={errorDetails?.total_spent}
								/>
							)
						}
					}

					if (abCodeError?.isErrorType(AbCodeErrorType.SpendLimit)) {
						const d = abCodeError._error?.details
						return (
							<SpendLimitError
								budgetPeriod={d?.budget_period}
								limitUsd={d?.limit_usd}
								message={d?.message || errorMessage}
								resetsAt={d?.resets_at}
								spentUsd={d?.spent_usd}
							/>
						)
					}

					if (abCodeError?.isErrorType(AbCodeErrorType.Entitlement)) {
						const detailMessage = abCodeError?._error?.details?.message || errorMessage
						return <EntitlementError message={detailMessage} retryFailedRequest={retryFailedRequest} />
					}

					if (abCodeError?.isErrorType(AbCodeErrorType.OrgAbCodePassRestriction)) {
						return <OrgAbCodePassRestrictionError />
					}

					if (abCodeError?.isErrorType(AbCodeErrorType.AbCodePassLimit)) {
						const detailMessage = abCodeError?._error?.details?.message || errorMessage
						return <AbCodePassLimitError message={detailMessage} />
					}

					if (abCodeError?.isErrorType(AbCodeErrorType.AbCodeFreeModelLimit)) {
						const detailMessage = abCodeError?._error?.details?.message || errorMessage
						return <AbCodeFreeModelLimitError message={detailMessage} />
					}

					// A retired free model answers model-not-found once its promotion
					// ends — dedicated copy plus a route into the model picker,
					// since retrying the deleted model can never succeed.
					if (abCodeError?.isErrorType(AbCodeErrorType.AbCodeFreePromotionEnded)) {
						return <AbCodeFreePromotionEndedError />
					}

					if (abCodeError?.isErrorType(AbCodeErrorType.RateLimit)) {
						return (
							<p className="m-0 whitespace-pre-wrap text-error wrap-anywhere">
								{errorMessage}
								{requestId && <div>Request ID: {requestId}</div>}
							</p>
						)
					}

					if (abCodeError?.isErrorType(AbCodeErrorType.QuotaExceeded)) {
						const detailMessage = abCodeError?._error?.details?.message || errorMessage
						return <p className="m-0 whitespace-pre-wrap text-error wrap-anywhere">{detailMessage}</p>
					}

					// A 404/405/410 is the server saying the model id or endpoint
					// path does not exist. The host already appends this guidance
					// when it can recognise the message text; add it here only
					// when the status alone carried the verdict.
					const notFoundGuidance =
						abCodeError?.isErrorType(AbCodeErrorType.NotFound) && !errorMessage.includes(MODEL_NOT_FOUND_GUIDANCE)
							? `The model or endpoint was not found. ${MODEL_NOT_FOUND_GUIDANCE}`
							: undefined

					if (abCodeError?.isErrorType(AbCodeErrorType.Auth) && isAbCodeUsageBillingProvider) {
						return !abCodeUser ? (
							// User is using AB Code provider and is not logged in
							<div className="flex flex-col gap-3">
								<div className="flex items-center justify-center rounded border border-neutral-500/30 bg-vscode-editor-background p-6 text-center text-vscode-foreground">
									Whoops looks like you're logged out – click below to sign in
								</div>
								<Button className="w-full" disabled={isLoginLoading} onClick={handleSignIn}>
									Sign in to AB Code
									{isLoginLoading && (
										<span className="ml-1 animate-spin">
											<span className="codicon codicon-refresh" />
										</span>
									)}
								</Button>
								<AbCodeAuthStatus message={authStatusMessage} />
							</div>
						) : (
							// Don't show sign in button after the user has logged in, just ask them to retry
							<div className="mt-4">
								<span className="text-description">(Click "Retry" below)</span>
							</div>
						)
					}

					return (
						<p className="m-0 whitespace-pre-wrap text-error wrap-anywhere flex flex-col gap-3">
							{/* Display the well-formatted error extracted from the AbCodeError instance */}

							<header>
								{providerId && <span className="uppercase">[{providerId}] </span>}
								{errorCode && <span>{errorCode}</span>}
								{errorMessage}
								{requestId && <div>Request ID: {requestId}</div>}
							</header>

							{notFoundGuidance && <div>{notFoundGuidance}</div>}

							{/* Windows Powershell Issue */}
							{errorMessage?.toLowerCase()?.includes("powershell") && (
								<div>
									It seems like you're having Windows PowerShell issues, please see this{" "}
									<a
										className="underline text-inherit"
										href="https://github.com/ab-code/ab-code/wiki/TroubleShooting-%E2%80%90-%22PowerShell-is-not-recognized-as-an-internal-or-external-command%22">
										troubleshooting guide
									</a>
									.
								</div>
							)}

							{/* Display raw API error if different from parsed error message */}
							{errorMessage !== rawApiError && <div>{rawApiError}</div>}
						</p>
					)
				}

				// A task blocked after the AB Code provider removal: guidance, not a crash.
				if (message.text?.endsWith(AB_CODE_PROVIDER_REMOVED_GUIDANCE)) {
					return (
						<div className="flex flex-col items-start gap-2 rounded-sm bg-quote p-2">
							<p className="m-0 wrap-anywhere">{message.text}</p>
							<Button onClick={() => navigateToSettings("api-config")} size="sm" variant="secondary">
								Open settings
							</Button>
						</div>
					)
				}

				// Regular error message
				return <p className="m-0 mt-0 whitespace-pre-wrap text-error wrap-anywhere">{message.text}</p>

			case "diff_error":
				return (
					<div className="flex flex-col p-2 rounded text-xs opacity-80 bg-quote text-foreground">
						<div>The model used search patterns that don't match anything in the file. Retrying...</div>
					</div>
				)

			case "abCodeignore_error":
				return (
					<div className="flex flex-col p-2 rounded text-xs opacity-80 bg-quote text-foreground">
						<div>
							AB Code tried to access <code>{message.text}</code> which is blocked by the <code>.abCodeignore</code>
							file.
						</div>
					</div>
				)

			default:
				return null
		}
	}

	// For diff_error and abCodeignore_error, we don't show the header separately
	if (errorType === "diff_error" || errorType === "abCodeignore_error") {
		return renderErrorContent()
	}

	// For other error types, show header + content
	return renderErrorContent()
})

export default ErrorRow
