import { afterEach, beforeEach, describe, it, mock } from "bun:test";
import {
	DiagnosticSeverity,
	type FileDiagnostics,
} from "@shared/proto/index.ab-code";
import { expect } from "chai";
import * as sinon from "sinon";
import * as actualPathUtils from "@/utils/path";

// bun loads real ESM, so sinon cannot stub the `@/utils/path` namespace export
// ("ES Modules cannot be stubbed"). Inject a module-level sinon stub for
// `getCwd` via mock.module so the full sinon stub API keeps working.
const getCwdStub: sinon.SinonStub = sinon.stub();
const pathUtilsMock = () => ({ ...actualPathUtils, getCwd: getCwdStub });
mock.module("@/utils/path", pathUtilsMock);
mock.module("@utils/path", pathUtilsMock);

import { diagnosticsToProblemsString, getNewDiagnostics } from "../";
