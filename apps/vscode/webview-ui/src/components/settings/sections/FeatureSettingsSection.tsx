import type { UpdateSettingsRequest } from "@shared/proto/ab-code/state";
import { memo, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useExtensionState } from "@/context/ExtensionStateContext";
import Section from "../Section";
import {
	featureSettingControlId,
	featureSettingElementId,
} from "../settingsTargets";
import { updateSetting } from "../utils/settingsHandlers";

// Reusable checkbox component for feature settings
interface FeatureCheckboxProps {
	id?: string;
	checked: boolean | undefined;
	onChange: (checked: boolean) => void;
	label: string;
	description: ReactNode;
	disabled?: boolean;
	isRemoteLocked?: boolean;
	remoteTooltip?: string;
	isVisible?: boolean;
}

// Interface for feature toggle configuration
interface FeatureToggle {
	id: string;
	label: string;
	description: ReactNode;
	settingKey: keyof UpdateSettingsRequest;
	stateKey: string;
}

const agentFeatures: FeatureToggle[] = [
	{
		id: "auto-compact",
		label: "Auto Compact",
		description: "Automatically compress conversation history.",
		stateKey: "useAutoCondense",
		settingKey: "useAutoCondense",
	},
];

const editorFeatures: FeatureToggle[] = [
	{
		id: "show-feature-tips",
		label: "Feature Tips",
		description:
			"Show rotating tips during the thinking phase to help you discover AB Code features.",
		stateKey: "showFeatureTips",
		settingKey: "showFeatureTips",
	},
	{
		id: "background-edit",
		label: "Background Edit",
		description: "Allow edits without stealing editor focus",
		stateKey: "backgroundEditEnabled",
		settingKey: "backgroundEditEnabled",
	},
	{
		id: "checkpoints",
		label: "Checkpoints",
		description: "Save progress at key points for easy rollback",
		stateKey: "enableCheckpointsSetting",
		settingKey: "enableCheckpointsSetting",
	},
	{
		id: "worktrees",
		label: "Worktrees",
		description:
			"Enables git worktree management for running parallel AB Code tasks.",
		stateKey: "worktreesEnabled",
		settingKey: "worktreesEnabled",
	},
];

const advancedFeatures: FeatureToggle[] = [
	{
		id: "hooks",
		label: "Hooks",
		description: "Enable lifecycle and tool hooks during task execution.",
		stateKey: "hooksEnabled",
		settingKey: "hooksEnabled",
	},
];

const FeatureRow = memo(
	({
		id,
		checked = false,
		onChange,
		label,
		description,
		disabled,
		isRemoteLocked,
		isVisible = true,
		remoteTooltip,
	}: FeatureCheckboxProps) => {
		if (!isVisible) {
			return null;
		}
		const switchId = id ? featureSettingControlId(id) : label;

		const checkbox = (
			<div className="flex items-center justify-between w-full">
				<label htmlFor={switchId}>{label}</label>
				<div>
					<Switch
						checked={checked}
						className="shrink-0"
						disabled={disabled || isRemoteLocked}
						id={switchId}
						onCheckedChange={onChange}
						size="lg"
					/>
					{isRemoteLocked && (
						<i className="codicon codicon-lock text-description text-sm" />
					)}
				</div>
			</div>
		);

		return (
			<div
				className="flex flex-col items-start justify-between gap-4 py-3 px-1 w-full rounded-xs border border-transparent"
				id={id ? featureSettingElementId(id) : undefined}
			>
				<div className="space-y-0.5 flex-1 w-full">
					{isRemoteLocked ? (
						<Tooltip>
							<TooltipTrigger asChild>{checkbox}</TooltipTrigger>
							<TooltipContent className="max-w-xs" side="top">
								{remoteTooltip}
							</TooltipContent>
						</Tooltip>
					) : (
						checkbox
					)}
				</div>
				<div className="text-xs text-description">{description}</div>
			</div>
		);
	},
);

interface FeatureSettingsSectionProps {
	renderSectionHeader: (tabId: string) => JSX.Element | null;
}
