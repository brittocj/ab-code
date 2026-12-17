import { Empty, type Int64Request } from "@shared/proto/ab-code/common";
import type { Controller } from "..";

/**
 * Updates the model banner version to track which version the user has dismissed
 * @param controller The controller instance
 * @param request The request containing the version number
 * @returns Empty response
 */
export async function updateModelBannerVersion(
	controller: Controller,
	request: Int64Request,
): Promise<Empty> {
	const version = Number(request.value);

	controller.stateManager.setGlobalState(
		"lastDismissedModelBannerVersion",
		version,
	);
	await controller.postStateToWebview();

	return Empty.create();
}
	);
	await controller.postStateToWebview();

	return Empty.create();
}
