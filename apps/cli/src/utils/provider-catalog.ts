import {
	listLocalProviders as internalListLocalProviders,
	type ProviderSettingsManager,
} from "@ab-code/core";
import { isAbCodeProviderRemoved } from "./ab-code-provider-stage";

export async function listLocalProviders(
	manager: ProviderSettingsManager,
): ReturnType<typeof internalListLocalProviders> {
	const catalog = await internalListLocalProviders(manager, {
		isAbCodePassEnabled: true,
	});
	return {
		...catalog,
		providers: catalog.providers.filter((p) => !isAbCodeProviderRemoved(p.id)),
	};
}
