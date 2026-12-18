import type { BannerAction, BannerCardData } from "@shared/abCode/banner";
import type React from "react";
import Markdown from "react-markdown";

interface WhatsNewItemsProps {
	welcomeBanners?: BannerCardData[];
	onBannerAction?: (action: BannerAction) => void;
	onClose: () => void;
	inlineCodeStyle: React.CSSProperties;
}
