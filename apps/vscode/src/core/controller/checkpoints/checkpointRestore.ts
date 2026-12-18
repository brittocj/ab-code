import type { CheckpointRestoreRequest } from "@shared/proto/ab-code/checkpoints"
import { Empty } from "@shared/proto/ab-code/common"
import type { AbCodeCheckpointRestore } from "../../../shared/WebviewMessage"
import type { Controller } from ".."

export async function checkpointRestore(controller: Controller, request: CheckpointRestoreRequest): Promise<Empty> {
	const sdkRestoreCheckpoint = (
		controller as Controller & {
			restoreCheckpoint?: (input: { checkpointRunCount: number; restoreType: AbCodeCheckpointRestore }) => Promise<void>
		}
	).restoreCheckpoint
	if (sdkRestoreCheckpoint) {
		if (request.number) {
			await sdkRestoreCheckpoint.call(controller, {
				checkpointRunCount: Number(request.number),
				restoreType: request.restoreType as AbCodeCheckpointRestore,
			})
		}
		return Empty.create({})
	}

	return Empty.create({})
}
