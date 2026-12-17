import type { StringRequest } from "@/shared/proto/ab-code/common";
import type { ProviderConfigResponse } from "@/shared/proto/ab-code/models";
import {
	type ProviderCatalogController,
	parseProviderIdRequest,
	toRedactedProviderConfigResponse,
} from "./providerCatalogShared";

export async function readProviderConfig(
	controller: ProviderCatalogController,
	request: StringRequest,
): Promise<ProviderConfigResponse> {
	const providerId = parseProviderIdRequest(request.value, "value");
	const store = controller.getProviderConfigStore();
	return toRedactedProviderConfigResponse(store.read(providerId), store);
}
	const store = controller.getProviderConfigStore();
	return toRedactedProviderConfigResponse(store.read(providerId), store);
}
