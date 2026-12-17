import { afterEach, beforeEach, describe, it, mock } from "bun:test";
import type { Controller } from "@core/controller";
import { BooleanResponse, StringRequest } from "@shared/proto/ab-code/common";
import * as actualPathUtils from "@utils/path";
import { expect } from "chai";
import * as sinon from "sinon";

// bun loads real ESM, so sinon cannot stub the `@utils/path` namespace export
// ("ES Modules cannot be stubbed"). Inject a module-level sinon stub via
// mock.module so the full sinon stub API keeps working.
const getWorkspacePathStub: sinon.SinonStub = sinon.stub();
const pathUtilsMock = () => ({
	...actualPathUtils,
	getWorkspacePath: getWorkspacePathStub,
});
mock.module("@utils/path", pathUtilsMock);
mock.module("@/utils/path", pathUtilsMock);

import { ifFileExistsRelativePath } from "../ifFileExistsRelativePath";
