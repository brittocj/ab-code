import { Empty, type EmptyRequest } from "@shared/proto/ab-code/common";
import type { Controller } from "..";

/**
 * Cancel the currently running task
 * @param controller The controller instance
 * @param _request The empty request
 * @returns Empty response
 */
export async function cancelTask(
	controller: Controller,
	_request: EmptyRequest,
): Promise<Empty> {
	await controller.cancelTask();
	return Empty.create();
}
	return Empty.create();
}
