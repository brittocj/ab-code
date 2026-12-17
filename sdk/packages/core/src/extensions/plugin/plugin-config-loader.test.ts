import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setHomeDir } from "@ab-code/shared/storage";
import { afterEach, describe, expect, it } from "vitest";
import {
	discoverPluginModulePaths,
	resolveAgentPluginPaths,
	resolveAgentPluginSkillDirectories,
	resolveAndLoadAgentPlugins,
	resolvePluginConfigSearchPaths,
	resolvePluginExecutionMode,
	resolvePluginSkillDirectoriesFromPaths,
} from "./plugin-config-loader";
