import type { Mode } from "@shared/storage/types";
import { ClineAccountInfoCard } from "../AbCodeAccountInfoCard";
import ClineModelPicker from "../AbCodeModelPicker";

/**
 * Props for the ClineProvider component
 */
interface ClineProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
	initialModelTab?: "recommended" | "free";
}
