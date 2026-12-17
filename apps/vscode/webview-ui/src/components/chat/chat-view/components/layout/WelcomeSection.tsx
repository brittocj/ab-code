import {
	BANNER_DATA,
	type BannerAction,
	BannerActionType,
	type BannerCardData,
} from "@shared/ab-code/banner";
import { openRouterDefaultModelId } from "@shared/api";
import { EmptyRequest } from "@shared/proto/ab-code/common";
import type { Worktree } from "@shared/proto/ab-code/worktree";
import { TrackWorktreeViewOpenedRequest } from "@shared/proto/ab-code/worktree";
import { isClineManagedProvider } from "@shared/utils/ab-code";
import { GitBranch, Sparkles } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import RunningCloudTasks from "@/components/cloud/RunningCloudTasks";
import { TaskTargetPanel } from "@/components/cloud/TaskTargetPanel";
import BannerCarousel, {
	type BannerData,
} from "@/components/common/BannerCarousel";
import WhatsNewModal from "@/components/common/WhatsNewModal";
import HistoryPreview from "@/components/history/HistoryPreview";
import { useApiConfigurationHandlers } from "@/components/settings/utils/useApiConfigurationHandlers";
import { Button } from "@/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import HomeHeader from "@/components/welcome/HomeHeader";
import { SuggestedTasks } from "@/components/welcome/SuggestedTasks";
import CreateWorktreeModal from "@/components/worktrees/CreateWorktreeModal";
import { useClineAuth } from "@/context/ClineAuthContext";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useClinePassPromo } from "@/hooks/useClinePassPromo";
import { useClineProviderCapabilities } from "@/hooks/useClineProviderCapabilities";
import {
	AccountServiceClient,
	StateServiceClient,
	UiServiceClient,
	WorktreeServiceClient,
} from "@/services/grpc-client";
import { convertBannerData } from "@/utils/bannerUtils";
import { getCurrentPlatform } from "@/utils/platformUtils";
import {
	getSessionDismissedBannerIds,
	markBannerDismissedForSession,
} from "@/utils/sessionBannerDismissals";
import type { WelcomeSectionProps } from "../../types/chatTypes";

// Shares the legacy extension's banner id so a dismissal there carries over here.
const CLINE_PASS_PROMO_BANNER_ID = "ab-code-pass-home-promo-v2";

/** Banner actions that sign users in to AB Code or switch them to a AB Code provider. isClineUserOnly is audience targeting, not content. */
export function pushesClineProvider(banner: BannerCardData): boolean {
	return !!banner.actions?.some(
		(action) =>
			action.action === BannerActionType.ShowAccount ||
			action.action === BannerActionType.SetModel ||
			(action.action === BannerActionType.ShowApiSettings &&
				isClineManagedProvider(action.arg)),
	);
}
