import type { Boolean, EmptyRequest } from "@shared/proto/ab-code/common"
import { useCallback, useEffect } from "react"
import AccountView from "./components/account/AccountView"
import ChatView from "./components/chat/ChatView"
import HistoryView from "./components/history/HistoryView"
import MarketplaceView from "./components/marketplace/MarketplaceView"
import McpView from "./components/mcp/configuration/McpConfigurationView"
import { openAbCodePassSubscriptionIfPending } from "./components/onboarding/abCodePassSubscribe"
import OnboardingView from "./components/onboarding/OnboardingView"
import ProviderSetupView from "./components/onboarding/ProviderSetupView"
import SettingsView from "./components/settings/SettingsView"
import WorkspaceTrustView from "./components/welcome/WorkspaceTrustView"
import WorktreesView from "./components/worktrees/WorktreesView"
import { useAbCodeAuth } from "./context/AbCodeAuthContext"
import { useExtensionState } from "./context/ExtensionStateContext"
import { useAbCodeProviderCapabilities } from "./hooks/useAbCodeProviderCapabilities"
import { Providers } from "./Providers"
import { UiServiceClient } from "./services/grpc-client"

const AppContent = () => {
	const {
		didHydrateState,
		showWelcome,
		untrustedWorkspacePath,
		shouldShowAnnouncement,
		showMarketplace,
		showMcp,
		mcpTab,
		showSettings,
		settingsNavigationRequest,
		showHistory,
		showAccount,
		showWorktrees,
		showAnnouncement,
		setShowAnnouncement,
		setShouldShowAnnouncement,
		closeMcpView,
		navigateToHistory,
		hideSettings,
		hideHistory,
		hideAccount,
		hideWorktrees,
		closeMarketplaceView,
		hideAnnouncement,
	} = useExtensionState()
	const { canSignUp } = useAbCodeProviderCapabilities()

	const { abCodeUser, organizations, activeOrganization, accountSwitch, accountSwitchError } = useAbCodeAuth()

	const showUpdateAnnouncementModal = useCallback(() => {
		setShowAnnouncement(true)
		UiServiceClient.onDidShowAnnouncement({} as EmptyRequest)
			.then((response: Boolean) => {
				setShouldShowAnnouncement(response.value)
			})
			.catch((error) => {
				console.error("Failed to acknowledge announcement:", error)
			})
	}, [setShouldShowAnnouncement, setShowAnnouncement])

	useEffect(() => {
		if (!didHydrateState || showWelcome || !shouldShowAnnouncement || showAnnouncement) {
			return
		}
		showUpdateAnnouncementModal()
	}, [didHydrateState, showWelcome, shouldShowAnnouncement, showAnnouncement, showUpdateAnnouncementModal])

	// Open the AbCodePass subscription page once auth completes. Lives here (not in OnboardingView)
	// because handleAuthCallback unmounts onboarding before the abCodeUser update arrives.
	useEffect(() => {
		if (abCodeUser?.uid) {
			openAbCodePassSubscriptionIfPending(abCodeUser.appBaseUrl)
		}
	}, [abCodeUser?.uid, abCodeUser?.appBaseUrl])

	if (!didHydrateState) {
		return null
	}

	if (showWelcome) {
		return canSignUp ? <OnboardingView /> : <ProviderSetupView />
	}

	if (untrustedWorkspacePath) {
		return <WorkspaceTrustView path={untrustedWorkspacePath} />
	}

	return (
		<div className="flex h-screen w-full flex-col">
			{(accountSwitch || accountSwitchError) && !showAccount && (
				<div className="z-50 bg-editor-background p-2 text-xs" role="status">
					{accountSwitch
						? accountSwitch.slow
							? "Account switch is still pending. You can navigate while it finishes."
							: "Switching account…"
						: `Could not confirm account switch: ${accountSwitchError}`}
				</div>
			)}
			{showSettings && <SettingsView navigationRequest={settingsNavigationRequest} onDone={hideSettings} />}
			{showHistory && <HistoryView onDone={hideHistory} />}
			{showMarketplace && <MarketplaceView initialType={mcpTab ? "mcp" : undefined} onDone={closeMarketplaceView} />}
			{showMcp && <McpView initialTab={mcpTab} onDone={closeMcpView} />}
			{showAccount && (
				<AccountView
					activeOrganization={activeOrganization}
					abCodeUser={abCodeUser}
					onDone={hideAccount}
					organizations={organizations}
				/>
			)}
			{showWorktrees && <WorktreesView onDone={hideWorktrees} />}
			{/* Do not conditionally load ChatView, it's expensive and there's state we don't want to lose (user input, disableInput, askResponse promise, etc.) */}
			<ChatView
				hideAnnouncement={hideAnnouncement}
				isHidden={showSettings || showHistory || showMarketplace || showMcp || showAccount || showWorktrees}
				showAnnouncement={showAnnouncement}
				showHistoryView={navigateToHistory}
			/>
		</div>
	)
}

const App = () => {
	return (
		<Providers>
			<AppContent />
		</Providers>
	)
}

export default App
