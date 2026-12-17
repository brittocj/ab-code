import { afterEach, beforeEach, describe, it, mock } from "bun:test";
import type { Controller } from "@core/controller";
import * as actualOpenFileIntegration from "@integrations/misc/open-file";
import { Empty, StringRequest } from "@shared/proto/ab-code/common";
import * as actualPathUtils from "@utils/path";
import { expect } from "chai";
import * as path from "path";
import * as sinon from "sinon";
import { Logger } from "@/shared/services/Logger";

// bun loads real ESM, so sinon cannot stub the `@integrations/misc/open-file`
// and `@utils/path` namespace exports ("ES Modules cannot be stubbed"). Inject
// module-level sinon stubs via mock.module so the full sinon stub API keeps
// working. (`Logger` is a class with static methods and is still sinon-stubbed
// directly below.)
const openFileIntegrationStub: sinon.SinonStub = sinon.stub();
const getWorkspacePathStub: sinon.SinonStub = sinon.stub();
const openFileMock = () => ({
	...actualOpenFileIntegration,
	openFile: openFileIntegrationStub,
});
const pathUtilsMock = () => ({
	...actualPathUtils,
	getWorkspacePath: getWorkspacePathStub,
});
mock.module("@integrations/misc/open-file", openFileMock);
mock.module("@utils/path", pathUtilsMock);
mock.module("@/utils/path", pathUtilsMock);

import { openFileRelativePath } from "../openFileRelativePath";
