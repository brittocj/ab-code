import { clineProviderCapabilities } from "@shared/ab-code-provider-stage"
import { useExtensionState } from "@/context/ExtensionStateContext"

/** What the current AB Code provider stage allows; see clineProviderCapabilities. */
export function useClineProviderCapabilities() {
	return clineProviderCapabilities(useExtensionState().clineProviderStage)
}
