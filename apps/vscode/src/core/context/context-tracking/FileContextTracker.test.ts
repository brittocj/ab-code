import { afterEach, beforeEach, describe, it, mock } from "bun:test";
import * as actualDiskModule from "@core/storage/disk";
import { expect } from "chai";
import * as actualChokidar from "chokidar";
import * as path from "path";
import * as sinon from "sinon";
import * as vscode from "vscode";
import type { Controller } from "@/core/controller";
import { setVscodeHostProviderMock } from "@/test/host-provider-test-utils";
import type { FileMetadataEntry, TaskMetadata } from "./ContextTrackerTypes";

// bun loads real ESM, so sinon cannot stub the `@core/storage/disk` and
// `chokidar` namespace exports ("ES Modules cannot be stubbed"). Inject
// module-level sinon stubs via mock.module so the full sinon stub API keeps
// working. (`vscode` is the writable unit-test stub, still sinon-stubbed below.)
const getTaskMetadataStub: sinon.SinonStub = sinon.stub();
const saveTaskMetadataStub: sinon.SinonStub = sinon.stub();
const chokidarWatchStub: sinon.SinonStub = sinon.stub();
const diskMock = () => ({
	...actualDiskModule,
	getTaskMetadata: getTaskMetadataStub,
	saveTaskMetadata: saveTaskMetadataStub,
});
const chokidarNamespace = { ...actualChokidar, watch: chokidarWatchStub };
const chokidarMock = () => ({
	...chokidarNamespace,
	default: chokidarNamespace,
});
mock.module("@core/storage/disk", diskMock);
mock.module("@/core/storage/disk", diskMock);
mock.module("chokidar", chokidarMock);

import { FileContextTracker } from "./FileContextTracker";
