import { Empty, type EmptyRequest } from "@shared/proto/ab-code/common";
import type { Controller } from "..";

export async function cancelBackgroundCommand(
	controller: Controller,
	_request: EmptyRequest,
): Promise<Empty> {
	const controllerWithCancel = controller as Controller & {
		cancelBackgroundCommand: () => Promise<void>;
	};
	await controllerWithCancel.cancelBackgroundCommand();
	return Empty.create();
}
	return Empty.create();
}
