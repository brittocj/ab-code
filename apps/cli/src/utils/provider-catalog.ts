import {
	listLocalProviders as internalListLocalProviders,
	type ProviderSettingsManager,
} from "@ab-code/core";
import { isClineProviderRemoved } from "./ab-code-provider-stage";

export async function listLocalProviders(
	manager: ProviderSettingsManager,
): ReturnType<typeof internalListLocalProviders> {
	const catalog = await internalListLocalProviders(manager, {
		isClinePassEnabled: true,
	});
	return {
		...catalog,
		providers: catalog.providers.filter((p) => !isClineProviderRemoved(p.id)),
	};
}
