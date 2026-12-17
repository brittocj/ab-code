import { afterEach, beforeEach, describe, it } from "bun:test";
import "should";
import * as fs from "fs/promises";
import * as os from "os";
import * as path from "path";
import * as sinon from "sinon";
import type { Controller } from "../core/controller";
import { createHook } from "../core/controller/file/createHook";
import { deleteHook } from "../core/controller/file/deleteHook";
import { refreshHooks } from "../core/controller/file/refreshHooks";
import { toggleHook } from "../core/controller/file/toggleHook";
import { hookFileName, withPlatform } from "../core/hooks/__tests__/test-utils";
import { HookDiscoveryCache } from "../core/hooks/HookDiscoveryCache";
import {
	CreateHookRequest,
	DeleteHookRequest,
	ToggleHookRequest,
} from "../shared/proto/ab-code/file";
import { stubWorkspacePaths } from "./host-provider-test-utils";
