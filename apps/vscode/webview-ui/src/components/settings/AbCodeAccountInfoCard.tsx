import { StringRequest } from "@shared/proto/ab-code/common"
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react"
import { useEffect, useState } from "react"
import { AbCodeAuthStatus } from "@/components/account/AbCodeAuthStatus"
import { useAbCodeAuth, useAbCodeSignIn } from "@/context/AbCodeAuthContext"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useAbCodeProviderCapabilities } from "@/hooks/useAbCodeProviderCapabilities"
import { UiServiceClient } from "@/services/grpc-client"

export const AbCodeAccountInfoCard = ({ usageLink }: { usageLink?: string }) => {
	const { abCodeUser } = useAbCodeAuth()
	const { navigateToAccount } = useExtensionState()
	const { canSignUp } = useAbCodeProviderCapabilities()
	const { isLoginLoading, authStatusMessage, handleSignIn } = useAbCodeSignIn()
	const [didStartLogin, setDidStartLogin] = useState(false)

	const user = abCodeUser || undefined

	const handleLogin = () => {
		setDidStartLogin(true)
		handleSignIn()
	}

	useEffect(() => {
		if (didStartLogin && user) {
			navigateToAccount()
		}
	}, [didStartLogin, navigateToAccount, user])

	const handleShowAccount = () => {
		if (!usageLink) {
			return navigateToAccount()
		}

		UiServiceClient.openUrl(StringRequest.create({ value: usageLink })).catch((err) => {
			console.error("Failed to open usage link:", err)
		})
	}

	return (
		<div className="max-w-[600px]">
			{user ? (
				<VSCodeButton appearance="secondary" onClick={handleShowAccount}>
					View Billing & Usage
				</VSCodeButton>
			) : (
				<div className="flex flex-col gap-3">
					<VSCodeButton className="mt-0" disabled={isLoginLoading} onClick={handleLogin}>
						{canSignUp ? "Sign Up with AB Code" : "Sign in to AB Code"}
						{isLoginLoading && (
							<span className="ml-1 animate-spin">
								<span className="codicon codicon-refresh" />
							</span>
						)}
					</VSCodeButton>
					<AbCodeAuthStatus message={authStatusMessage} />
				</div>
			)}
		</div>
	)
}
