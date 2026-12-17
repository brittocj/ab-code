import { afterEach, beforeEach, describe, it } from "bun:test";
import "should";
import fs from "fs/promises";
import path from "path";
import type sinon from "sinon";
import type { HookOutput } from "../../../shared/proto/ab-code/hooks";
import { HookFactory } from "../hook-factory";
import {
	createHookTestEnv,
	type HookTestEnv,
	stubHookDirs,
	withFixtureRunner,
	writeHookScriptForPlatform,
} from "./test-utils";
