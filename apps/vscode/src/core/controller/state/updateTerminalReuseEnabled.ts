import * as proto from "@/shared/proto";
import type { Controller } from "../index";

export async function updateTerminalReuseEnabled(
	controller: Controller,
	request: proto.ab-code.BooleanRequest,
): Promise<proto.ab-code.Empty> {
	const enabled = request.value

	// Update the terminal reuse setting in the state
	controller.stateManager.setGlobalState("terminalReuseEnabled", enabled)

	// Broadcast state update to all webviews
	await controller.postStateToWebview()

	return proto.ab-code.Empty.create({})
}
