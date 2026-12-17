import type { BannerAction, BannerCardData } from "@shared/ab-code/banner";
import type React from "react";
import { useMount } from "react-use";
import DiscordIcon from "@/assets/DiscordIcon";
import GitHubIcon from "@/assets/GitHubIcon";
import LinkedInIcon from "@/assets/LinkedInIcon";
import RedditIcon from "@/assets/RedditIcon";
import XIcon from "@/assets/XIcon";
import WhatsNewItems from "@/components/common/WhatsNewItems";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useExtensionState } from "@/context/ExtensionStateContext";

interface WhatsNewModalProps {
	open: boolean;
	onClose: () => void;
	version: string;
	welcomeBanners?: BannerCardData[];
	onBannerAction?: (action: BannerAction) => void;
}
