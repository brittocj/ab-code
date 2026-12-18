import type { Mode } from "@shared/storage/types";
import { AbCodeAccountInfoCard } from "../AbCodeAccountInfoCard";
import AbCodeModelPicker from "../AbCodeModelPicker";

/**
 * Props for the AbCodeProvider component
 */
interface AbCodeProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
	initialModelTab?: "recommended" | "free";
}
