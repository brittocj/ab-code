import { afterEach, beforeEach, describe, it } from "bun:test";
import "should";
import fs from "fs/promises";
import path from "path";
import type sinon from "sinon";
import { setDistinctId } from "@/services/logging/distinctId";
import { stubWorkspacePaths } from "../../../test/host-provider-test-utils";
import { HookFactory, isPathWithin } from "../hook-factory";
import {
	createHookTestEnv,
	type HookTestEnv,
	stubHookDirs,
	withPlatform,
	writeHookScriptForPlatform,
} from "./test-utils";
