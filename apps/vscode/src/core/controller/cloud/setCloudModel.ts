import { Empty, type StringRequest } from "@shared/proto/ab-code/common"
import type { Controller } from "../index"

/** Saves the AB Code model new cloud tasks run on; a running cloud task keeps its own. */
export async function setCloudModel(controller: Controller, request: StringRequest): Promise<Empty> {
	controller.stateManager.setGlobalState("cloudModelId", request.value.trim() || undefined)
	await controller.postStateToWebview()
	return Empty.create()
}
