import { Empty, type StringRequest } from "@shared/proto/ab-code/common";
import type { Controller } from "..";

/**
 * Report bug slash command logic
 */
export async function reportBug(
	controller: Controller,
	_request: StringRequest,
): Promise<Empty> {
	await controller.task?.handleWebviewAskResponse("yesButtonClicked");
	return Empty.create();
}
	return Empty.create();
}
