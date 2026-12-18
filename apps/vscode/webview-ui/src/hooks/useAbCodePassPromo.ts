import { useCallback, useMemo } from "react"
import { buildAbCodePassSubscribeUrl, buildAbCodePassSubscriptionPageUrl } from "@/components/onboarding/abCodePassSubscribe"
import { useApiConfigurationHandlers } from "@/components/settings/utils/useApiConfigurationHandlers"
import { useAbCodeAuth } from "@/context/AbCodeAuthContext"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useAbCodeProviderCapabilities } from "@/hooks/useAbCodeProviderCapabilities"
import { UiServiceClient } from "@/services/grpc-client"

export const AB_CODE_PASS_PROVIDER_ID = "ab-code-pass"

/**
 * Shared state + actions for the AbCodePass promotional surfaces (home banner,
 * account page card, settings provider hint). Promotions are hidden in
 * self-hosted mode (AbCodePass is a cloud subscription) and behind org
 * remote-config provider allowlists so they never offer a provider the
 * organization disallows.
 */
export function useAbCodePassPromo() {
	const { apiConfiguration, environment, navigateToSettings, remoteConfigSettings, mode, planActSeparateModelsSetting } =
		useExtensionState()
	const { canSignUp } = useAbCodeProviderCapabilities()
	const { abCodeUser } = useAbCodeAuth()
	const { handleModeFieldChange } = useApiConfigurationHandlers()

	const isSelfHostedOrUnknown = !environment || environment === "selfHosted"
	const remoteProviders: string[] = remoteConfigSettings?.remoteConfiguredProviders || []
	const isBlockedByRemoteConfig = remoteProviders.length > 0 && !remoteProviders.includes(AB_CODE_PASS_PROVIDER_ID)
	const isAbCodePassEnabled = !isSelfHostedOrUnknown && !isBlockedByRemoteConfig && canSignUp

	// Mirrors the switch action's scope: with separate plan/act models the
	// promos only affect (and therefore only reflect) the current mode.
	const currentModeProvider = mode === "plan" ? apiConfiguration?.planModeApiProvider : apiConfiguration?.actModeApiProvider
	const isUsingAbCodePass = planActSeparateModelsSetting
		? currentModeProvider === AB_CODE_PASS_PROVIDER_ID
		: apiConfiguration?.planModeApiProvider === AB_CODE_PASS_PROVIDER_ID ||
			apiConfiguration?.actModeApiProvider === AB_CODE_PASS_PROVIDER_ID

	const subscribeUrl = useMemo(() => buildAbCodePassSubscribeUrl(abCodeUser?.appBaseUrl), [abCodeUser?.appBaseUrl])
	const manageSubscriptionUrl = useMemo(() => buildAbCodePassSubscriptionPageUrl(abCodeUser?.appBaseUrl), [abCodeUser?.appBaseUrl])

	const openSubscribePage = useCallback(() => {
		UiServiceClient.openUrl({ value: subscribeUrl }).catch((err) =>
			console.error("Failed to open AbCodePass subscribe page:", err),
		)
	}, [subscribeUrl])

	const openManageSubscriptionPage = useCallback(() => {
		UiServiceClient.openUrl({ value: manageSubscriptionUrl }).catch((err) =>
			console.error("Failed to open AbCodePass subscription page:", err),
		)
	}, [manageSubscriptionUrl])

	// Selects AbCodePass without navigating (for surfaces that already show the
	// provider settings inline). Mirrors the provider dropdown: updates both
	// modes, or only the current mode when plan/act use separate models, so the
	// other mode's provider is never silently overwritten. Returns whether the
	// provider update actually succeeded.
	const selectAbCodePassProvider = useCallback(async (): Promise<boolean> => {
		try {
			await handleModeFieldChange({ plan: "planModeApiProvider", act: "actModeApiProvider" }, AB_CODE_PASS_PROVIDER_ID, mode)
			return true
		} catch (error) {
			console.error("Failed to switch to AbCodePass provider:", error)
			return false
		}
	}, [handleModeFieldChange, mode])

	// Selects AbCodePass for both modes and lands the user on the provider
	// settings so they can pick a model / sign in. Only navigates when the
	// provider update succeeded, so a failure doesn't strand the user on the
	// settings page with their old provider still selected.
	const switchToAbCodePassProvider = useCallback(async () => {
		if (await selectAbCodePassProvider()) {
			navigateToSettings("api-config")
		}
	}, [selectAbCodePassProvider, navigateToSettings])

	return {
		isAbCodePassEnabled,
		isUsingAbCodePass,
		subscribeUrl,
		manageSubscriptionUrl,
		openSubscribePage,
		openManageSubscriptionPage,
		selectAbCodePassProvider,
		switchToAbCodePassProvider,
	}
}
