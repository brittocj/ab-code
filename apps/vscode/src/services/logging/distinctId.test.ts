import { afterEach, beforeEach, describe, it, mock } from "bun:test";
import { expect } from "chai";
import * as actualNodeMachineId from "node-machine-id";
import * as sinon from "sinon";
import { HostProvider } from "@/hosts/host-provider";

// bun loads real ESM, so sinon cannot stub the `node-machine-id` namespace
// export ("ES Modules cannot be stubbed"). Inject a module-level sinon stub for
// `machineId` via mock.module so the full sinon stub API keeps working.
const machineIdStub: sinon.SinonStub = sinon.stub();
mock.module("node-machine-id", () => ({
	...actualNodeMachineId,
	machineId: machineIdStub,
}));

import {
	_GENERATED_MACHINE_ID_KEY,
	getDeviceId,
	getDistinctId,
	initializeDistinctId,
	setDistinctId,
} from "@/services/logging/distinctId";
import type { StorageContext } from "@/shared/storage";
