import type {
	ProviderConfigResponse,
	WriteProviderConfigRequest,
} from "@/shared/proto/ab-code/models";
import {
	type ProviderCatalogController,
	parseProviderIdRequest,
	toProviderConfigPatch,
	toRedactedProviderConfigResponse,
} from "./providerCatalogShared";

export async function writeProviderConfig(
	controller: ProviderCatalogController,
	request: WriteProviderConfigRequest,
): Promise<ProviderConfigResponse> {
	const providerId = parseProviderIdRequest(request.providerId);
	const store = controller.getProviderConfigStore();
	const updated = store.write(providerId, toProviderConfigPatch(request.patch));
	return toRedactedProviderConfigResponse(updated, store);
}
	return toRedactedProviderConfigResponse(updated, store);
}
