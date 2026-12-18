import type {
	AbCodeRecommendedModel,
	AbCodeRecommendedModelsData,
} from "@ab-code/core";

export type AbCodeModelPickerTier = "recommended" | "subscribed" | "free";

export interface AbCodeModelPickerItem {
	kind: "model";
	model: AbCodeRecommendedModel;
	tier: AbCodeModelPickerTier;
}

export interface AbCodeModelPickerBrowse {
	kind: "browse";
}

export type AbCodeModelPickerEntry =
	| AbCodeModelPickerItem
	| AbCodeModelPickerBrowse;

export const AB_CODE_MODEL_PICKER_TIER_LABELS: Record<
	AbCodeModelPickerTier,
	string
> = {
	recommended: "Recommended",
	subscribed: "Subscribed",
	free: "Free",
};

// Featured entries for the sectioned picker, keyed by provider: ab-code gets
// Recommended/Free with a browse-all escape into the full catalog; ab-code-pass
// gets Subscribed/Free (see buildAbCodePassModelEntries for why no browse-all).
export function buildFeaturedModelEntries(
	providerId: string,
	data: AbCodeRecommendedModelsData,
): AbCodeModelPickerEntry[] {
	return providerId === "ab-code-pass"
		? buildAbCodePassModelEntries(data)
		: buildAbCodeModelEntries(data);
}

function buildAbCodeModelEntries(
	data: AbCodeRecommendedModelsData,
): AbCodeModelPickerEntry[] {
	const entries: AbCodeModelPickerEntry[] = [];
	for (const m of data.recommended) {
		entries.push({ kind: "model", model: m, tier: "recommended" });
	}
	for (const m of data.free) {
		entries.push({ kind: "model", model: m, tier: "free" });
	}
	entries.push({ kind: "browse" });
	return entries;
}

// Shown under the Free section header when picking a model for AbCodePass
export const AB_CODE_PASS_FREE_SECTION_DESCRIPTION =
	"Try with limited usage, separate from AbCodePass quota.";

// AbCodePass shows the subscription's models plus the AB Code free models — both
// providers hit the same AB Code API, so free models are selectable in place
// (they ride usage billing at $0 instead of the subscription quota).
// No "browse all" entry when the abCodePass bucket is populated: unlike ab-code,
// the AbCodePass catalog contains exactly these two buckets, so the sections
// already list every selectable model. An empty abCodePass bucket means the
// fetch fell back to the bundled list (which has no pass models) — without an
// escape into the full catalog a subscriber could only pick free models, so
// browse-all comes back in that degraded mode.
function buildAbCodePassModelEntries(
	data: AbCodeRecommendedModelsData,
): AbCodeModelPickerEntry[] {
	const entries: AbCodeModelPickerEntry[] = [];
	for (const m of data.abCodePass) {
		entries.push({ kind: "model", model: m, tier: "subscribed" });
	}
	for (const m of data.free) {
		entries.push({ kind: "model", model: m, tier: "free" });
	}
	if (data.abCodePass.length === 0) {
		entries.push({ kind: "browse" });
	}
	return entries;
}

// The quota explainer only makes sense in the AbCodePass picker, which is the
// only picker that has a "subscribed" section
export function freeTierDescriptionFor(
	entries: AbCodeModelPickerEntry[],
): string | undefined {
	const isAbCodePassPicker = entries.some(
		(entry) => entry.kind === "model" && entry.tier === "subscribed",
	);
	return isAbCodePassPicker ? AB_CODE_PASS_FREE_SECTION_DESCRIPTION : undefined;
}
