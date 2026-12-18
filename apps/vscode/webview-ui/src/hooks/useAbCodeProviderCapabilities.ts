import { abCodeProviderCapabilities } from "@shared/abCode-provider-stage"
import { useExtensionState } from "@/context/ExtensionStateContext"

/** What the current AB Code provider stage allows; see abCodeProviderCapabilities. */
export function useAbCodeProviderCapabilities() {
	return abCodeProviderCapabilities(useExtensionState().abCodeProviderStage)
}
