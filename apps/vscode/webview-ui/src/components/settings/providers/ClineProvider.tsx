import type { Mode } from "@shared/storage/types";
import { ClineAccountInfoCard } from "../ClineAccountInfoCard";
import ClineModelPicker from "../ClineModelPicker";

/**
 * Props for the ClineProvider component
 */
interface ClineProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
	initialModelTab?: "recommended" | "free";
}
