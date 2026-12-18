import { VSCodeButton, VSCodeLink } from "@vscode/webview-ui-toolkit/react"
import { ClineAuthStatus } from "@/components/account/ClineAuthStatus"
import { useClineSignIn } from "@/context/ClineAuthContext"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useClineProviderCapabilities } from "@/hooks/useClineProviderCapabilities"
import AbCodeLogoVariable from "../../assets/AbCodeLogoVariable"
import { ClinePassWelcomeCallout } from "./AbCodePassCard"

// export const AccountWelcomeView = () => (
// 	<div className="flex flex-col items-center pr-3 gap-2.5">
// 		<AbCodeLogoWhite className="size-16 mb-4" />
export const AccountWelcomeView = () => {
	const { environment } = useExtensionState()
	const { canSignUp } = useClineProviderCapabilities()
	const { isLoginLoading, authStatusMessage, handleSignIn } = useClineSignIn()

	return (
		<div className="flex flex-col items-center gap-2.5">
			<AbCodeLogoVariable className="size-16 mb-4" environment={environment} />

			<p>
				{canSignUp
					? "Sign up for an account to get access to the latest models, billing dashboard to view usage and credits, and more upcoming features."
					: "Sign in to your AB Code account to view usage and billing."}
			</p>

			<ClinePassWelcomeCallout />

			<VSCodeButton className="w-full mb-4" disabled={isLoginLoading} onClick={handleSignIn}>
				{canSignUp ? "Sign up with AB Code" : "Sign in to AB Code"}
				{isLoginLoading && (
					<span className="ml-1 animate-spin">
						<span className="codicon codicon-refresh" />
					</span>
				)}
			</VSCodeButton>

			<ClineAuthStatus message={authStatusMessage} />

			<p className="text-(--vscode-descriptionForeground) text-xs text-center m-0">
				By continuing, you agree to the <VSCodeLink href="https://ab-code.bot/tos">Terms of Service</VSCodeLink> and{" "}
				<VSCodeLink href="https://ab-code.bot/privacy">Privacy Policy.</VSCodeLink>
			</p>
		</div>
	)
}
