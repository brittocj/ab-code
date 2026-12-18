import { isLocalRuntime } from "@ab-code/shared/browser";
import type {
	OnboardingModel,
	OnboardingModelGroup,
} from "@shared/ab-code/onboarding";
import {
	buildModelInfoNameMap,
	type ModelInfo,
	openAiModelInfoSafeDefaults,
	resolveAbCodePassModelInfo,
} from "@shared/api";
import { StringRequest } from "@shared/proto/ab-code/common";
import type { OpenRouterModelInfo } from "@shared/proto/index.ab_code";
import { VSCodeLink } from "@vscode/webview-ui-toolkit/react";
import {
	AlertCircleIcon,
	CircleCheckIcon,
	CircleIcon,
	ListIcon,
	LoaderCircleIcon,
	ZapIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AbCodeLogoWhite from "@/assets/AbCodeLogoWhite";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemHeader,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useProviderModels } from "@/hooks/useProviderModels";
import { cn } from "@/lib/utils";
import {
	AccountServiceClient,
	StateServiceClient,
	UiServiceClient,
} from "@/services/grpc-client";
import ApiConfigurationSection from "../settings/sections/ApiConfigurationSection";
import LocalModelsSection from "../settings/sections/LocalModelsSection";
import { getModeSpecificFields } from "../settings/utils/providerUtils";
import { useApiConfigurationHandlers } from "../settings/utils/useApiConfigurationHandlers";
import WelcomeView from "../welcome/WelcomeView";
import { setPendingAbCodePassSubscribe } from "./abCodePassSubscribe";
import {
	AB_CODEPASS_GROUP,
	getCapabilities,
	getAbCodeUIOnboardingGroups,
	getOnboardingGroupDisplayName,
	getPriceRange,
	getSpeedLabel,
	type OnboardingModelsByGroup,
} from "./data-models";
import {
	getUserTypeSelections,
	NEW_USER_TYPE,
	STEP_CONFIG,
} from "./data-steps";
import { useOnboardingModels } from "./useOnboardingModels";

type OnboardingPage =
	| "user_type"
	| "free_model_selection"
	| "power_model_selection"
	| "byok_provider_config"
	| "local_models"
	| "account_creation_wait"
	| "legacy_welcome_fallback";

const getOnboardingPage = (
	step: number,
	userType: NEW_USER_TYPE,
): OnboardingPage => {
	if (step === 0) {
		return "user_type";
	}
	if (step === 2) {
		return "account_creation_wait";
	}
	if (userType === NEW_USER_TYPE.POWER) {
		return "power_model_selection";
	}
	if (userType === NEW_USER_TYPE.BYOK) {
		return "byok_provider_config";
	}
	if (userType === NEW_USER_TYPE.LOCAL) {
		return "local_models";
	}
	return "free_model_selection";
};

type ModelSelectionProps = {
	userType: NEW_USER_TYPE.FREE | NEW_USER_TYPE.POWER | NEW_USER_TYPE.AB_CODE_PASS;
	selectedModelId: string;
	onSelectModel: (modelId: string) => void;
	onboardingModels: OnboardingModelsByGroup;
	models?: Record<string, ModelInfo>;
	searchTerm: string;
	setSearchTerm: (term: string) => void;
};

function getModelGroupKey(
	userType: ModelSelectionProps["userType"],
): keyof OnboardingModelsByGroup {
	if (userType === NEW_USER_TYPE.AB_CODE_PASS) {
		return "abCodePass";
	}
	return userType === NEW_USER_TYPE.FREE ? "free" : "power";
}

const ModelSelection = ({
	userType,
	selectedModelId,
	onSelectModel,
	models,
	searchTerm,
	setSearchTerm,
	onboardingModels,
}: ModelSelectionProps) => {
	const isAbCodePass = userType === NEW_USER_TYPE.AB_CODE_PASS;
	const modelGroups = onboardingModels[getModelGroupKey(userType)];
	// AbCodePass costs are covered by the subscription, so prices are hidden.
	const hidePrice = isAbCodePass;

	const searchedModels = useMemo(() => {
		if (!models || !searchTerm) {
			return [];
		}
		const flattenedModels = modelGroups.flatMap((g) =>
			g.models.map((m) => m.id),
		);
		// Filter out embedding models and already listed models
		const filtered = Object.entries(models).filter(
			([id, _info]) =>
				!id.includes("embedding") &&
				!flattenedModels.includes(id) &&
				id.includes(searchTerm.toLowerCase()),
		);
		return filtered.slice(0, 5); // Return the first 5 models
	}, [models, modelGroups, searchTerm]);

	// Model Item Component
	const ModelItem = ({
		id,
		model,
		isSelected,
	}: {
		id: string;
		model: OnboardingModel;
		isSelected: boolean;
	}) => {
		return (
			<Item
				className={cn("cursor-pointer hover:cursor-pointer", {
					"bg-input-background/80 border border-button-background": isSelected,
				})}
				key={id}
				onClick={() => onSelectModel(id)}
				variant="outline"
			>
				<ItemHeader className="flex flex-col w-full align-baseline">
					<ItemTitle className="flex w-full justify-between">
						<span className="font-semibold">{model.name || id}</span>
						{model.badge ? (
							<Badge className="capitalize" variant="info">
								{model.badge}
							</Badge>
						) : !hidePrice && model.info ? (
							<Badge>{getPriceRange(model.info)}</Badge>
						) : null}
					</ItemTitle>
					{isSelected && model.info && (
						<ItemDescription>
							<span className="text-foreground/70 text-sm">Support: </span>
							<span className="text-foreground text-sm">
								{getCapabilities(model.info).join(", ")}
							</span>
						</ItemDescription>
					)}
				</ItemHeader>
				{model.badge && isSelected && (
					<ItemContent className="w-full border-t border-muted-foreground pt-5 text-ellipsis overflow-hidden">
						<div className="flex flex-col gap-3">
							<div className="inline-flex gap-1 [&_svg]:stroke-success [&_svg]:size-3 items-center text-sm">
								<ZapIcon />
								<span>Speed: </span>
								<span className="text-foreground/70">
									{getSpeedLabel(model.latency)}
								</span>
							</div>
							{model.info && (
								<div className="flex w-full justify-between">
									<div className="inline-flex gap-1 [&_svg]:stroke-foreground [&_svg]:size-3 items-center text-sm">
										<ListIcon />
										<span>Context: </span>
										<span className="text-foreground/70">
											{(model?.info.contextWindow || 0) / 1000}k
										</span>
									</div>
									{!hidePrice && <Badge>{getPriceRange(model.info)}</Badge>}
								</div>
							)}
						</div>
					</ItemContent>
				)}
			</Item>
		);
	};

	// No curated AbCodePass models available: show an empty state rather than other models.
	if (isAbCodePass && modelGroups.length === 0) {
		return (
			<div className="flex w-full max-w-lg flex-col items-center justify-center my-8 px-2 text-center">
				<p className="text-foreground text-sm m-0">
					No AbCodePass models are available right now.
				</p>
				<p className="text-foreground/70 text-sm mt-1">
					Please choose another option or try again later.
				</p>
			</div>
		);
	}

	return (
		<div className="flex flex-col w-full items-center px-2">
			<div className="flex w-full max-w-lg flex-col gap-6 my-4">
				{modelGroups.map((group) => {
					const isAbCodePassGroup = group.group === AB_CODEPASS_GROUP;
					return (
						<div className="flex flex-col gap-3" key={group.group}>
							<h4
								className={cn(
									"text-sm font-bold text-foreground/70 mb-2",
									isAbCodePassGroup ? "normal-case" : "uppercase",
								)}
							>
								{getOnboardingGroupDisplayName(group.group)}
							</h4>
							{group.models.map((model) => (
								<ModelItem
									id={model.id}
									isSelected={selectedModelId === model.id}
									key={model.id}
									model={model}
								/>
							))}
						</div>
					);
				})}
			</div>

			{/* SEARCH MODEL — hidden for AbCodePass, whose selection is constrained to the curated list. */}
			{!isAbCodePass && (
				<div className="flex w-full max-w-lg flex-col gap-6 my-4 border-t border-muted-foreground">
					<div className="flex flex-col gap-3 mt-6" key="search-results">
						<h4 className="text-sm font-bold text-foreground/70 uppercase mb-2">
							other options
						</h4>
						<Input
							autoFocus={false}
							className="focus-visible:border-button-background"
							onChange={(e) => {
								if (!e.target?.value) {
									onSelectModel("");
								}
								setSearchTerm(e.target.value);
							}}
							onClick={() => onSelectModel("")}
							placeholder="Search model..."
							type="search"
							value={searchTerm}
						/>
						<div className="w-full flex flex-col gap-3">
							{searchTerm &&
								searchedModels.map(([id, info]) => {
									const isSelected = selectedModelId === id;
									const modelInfo: OpenRouterModelInfo = {
										name: info.name,
										maxTokens: info.maxTokens,
										contextWindow: info.contextWindow,
										supportsImages: info.supportsImages,
										supportsPromptCache: info.supportsPromptCache,
										inputPrice: info.inputPrice,
										outputPrice: info.outputPrice,
										cacheWritesPrice: info.cacheWritesPrice,
										cacheReadsPrice: info.cacheReadsPrice,
										description: info.description,
										supportsGlobalEndpoint: info.supportsGlobalEndpoint,
										thinkingConfig: info.thinkingConfig
											? {
													maxBudget: info.thinkingConfig.maxBudget,
													outputPrice: info.thinkingConfig.outputPrice,
													outputPriceTiers:
														info.thinkingConfig.outputPriceTiers || [],
												}
											: undefined,
										tiers: info.tiers || [],
									};
									const onboardingModel: OnboardingModel = {
										id,
										name: info.name || id,
										info: modelInfo,
										score: 0,
										latency: 0,
										badge: "",
										group: "",
									};
									return (
										<ModelItem
											id={id}
											isSelected={isSelected}
											key={id}
											model={onboardingModel}
										/>
									);
								})}
							{searchTerm.length > 0 && searchedModels.length === 0 && (
								<p className="px-1 mt-1 text-sm text-foreground/70">
									No result found for "{searchTerm}"
								</p>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

type UserTypeSelectionProps = {
	userType: NEW_USER_TYPE | undefined;
	onSelectUserType: (type: NEW_USER_TYPE) => void;
	userTypeSelections: ReturnType<typeof getUserTypeSelections>;
};

const UserTypeSelectionStep = ({
	userType,
	onSelectUserType,
	userTypeSelections,
}: UserTypeSelectionProps) => (
	<div className="flex flex-col w-full items-center">
		<div className="flex w-full max-w-lg flex-col gap-3 my-2">
			{userTypeSelections.map((option) => {
				const isSelected = userType === option.type;

				return (
					<Item
						className={cn("cursor-pointer hover:cursor-pointer w-full", {
							"bg-input-background/50 border border-input-foreground/30":
								isSelected,
						})}
						key={option.type}
						onClick={() => onSelectUserType(option.type)}
					>
						<ItemMedia
							className="[&_svg]:stroke-button-background"
							variant="icon"
						>
							{isSelected ? (
								<CircleCheckIcon className="stroke-1.5" />
							) : (
								<CircleIcon className="stroke-1" />
							)}
						</ItemMedia>
						<ItemContent className="w-full">
							<ItemTitle>{option.title}</ItemTitle>
							<ItemDescription>
								{option.description}
								{option.learnMoreUrl && (
									<>
										{" "}
										<VSCodeLink
											className="inline"
											onClick={(e) => {
												e.stopPropagation();
												UiServiceClient.openUrl(
													StringRequest.create({ value: option.learnMoreUrl }),
												).catch((err) =>
													console.error("Failed to open learn more link:", err),
												);
											}}
											style={{ fontSize: "inherit" }}
										>
											Learn more
										</VSCodeLink>
									</>
								)}
							</ItemDescription>
						</ItemContent>
					</Item>
				);
			})}
		</div>
	</div>
);

type OnboardingStepContentProps = {
	step: number;
	userType: NEW_USER_TYPE | undefined;
	selectedModelId: string;
	onSelectUserType: (type: NEW_USER_TYPE) => void;
	onSelectModel: (modelId: string) => void;
	searchTerm: string;
	setSearchTerm: (term: string) => void;
	models?: Record<string, ModelInfo>;
	onboardingModels: OnboardingModelsByGroup;
	userTypeSelections: ReturnType<typeof getUserTypeSelections>;
};
