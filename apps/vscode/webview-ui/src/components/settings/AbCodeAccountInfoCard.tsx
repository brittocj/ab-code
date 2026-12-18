import { StringRequest } from "@shared/proto/ab-code/common"
import { VSCodeButton } from "@vscode/webview-ui-toolkit/react"
import { useEffect } from "react"
import { useAbCodeAuth } from "@/context/AbCodeAuthContext"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { UiServiceClient } from "@/services/grpc-client"

export const AbCodeAccountInfoCard = ({ usageLink }: { usageLink?: string }) => {
	const { abCodeUser } = useAbCodeAuth()
	const { navigateToAccount } = useExtensionState()

	const user = abCodeUser || undefined

	const handleShowAccount = () => {
		if (!usageLink) {
			return navigateToAccount()
		}

		UiServiceClient.openUrl(StringRequest.create({ value: usageLink })).catch((err) => {
			console.error("Failed to open usage link:", err)
		})
	}

	if (!user) {
		// Account sign-in is not required; nothing to show for signed-out users.
		return null
	}

	return (
		<div className="max-w-[600px]">
			<VSCodeButton appearance="secondary" onClick={handleShowAccount}>
				View Billing & Usage
			</VSCodeButton>
		</div>
	)
}
