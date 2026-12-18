import { Empty, type EmptyRequest } from "@shared/proto/ab-code/common"
import type { Controller } from "../index"

/** Re-checks the account's AbCodePass plan; the coordinator re-posts state when the answer changes. */
export async function refreshAbCodePassSubscription(controller: Controller, _request: EmptyRequest): Promise<Empty> {
	await controller.refreshAbCodePassSubscription()
	return Empty.create()
}
