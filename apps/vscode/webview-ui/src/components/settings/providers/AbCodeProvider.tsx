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

/**
 * The AB Code provider configuration component
 */
export const AbCodeProvider = ({
	showModelOptions,
	isPopup,
	currentMode,
	initialModelTab,
}: AbCodeProviderProps) => {
	return (
		<div>
			{/* AB Code Account Info Card */}
			<div style={{ marginBottom: 14, marginTop: 4 }}>
				<AbCodeAccountInfoCard />
			</div>

			{showModelOptions && (
				<AbCodeModelPicker
					currentMode={currentMode}
					initialTab={initialModelTab}
					isPopup={isPopup}
					showProviderRouting={true}
				/>
			)}
		</div>
	);
};
