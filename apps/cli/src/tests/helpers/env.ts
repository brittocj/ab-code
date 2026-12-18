// ---------------------------------------------------------------------------
// Environment helpers for test setup.
//
// Usage:
//   test.use({ env: abCodeEnv("default") });
//   test.use({ env: abCodeEnv("claude-sonnet-4.6") });
//   test.use({ env: abCodeEnv("/absolute/path/to/config") });
// ---------------------------------------------------------------------------

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const TEST_SUITE_ROOT = new URL("../", import.meta.url).pathname;

let envCounter = 0;

/**
 * Trusts the folders the suites launch the CLI in (this checkout and `/tmp`)
 * so the workspace trust prompt stays out of tests that run in a terminal.
 */
export function trustTestWorkspaces(dataDir: string): void {
	const checkoutRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
		encoding: "utf8",
	}).trim();
	const settingsDir = path.join(dataDir, "settings");
	mkdirSync(settingsDir, { recursive: true });
	writeFileSync(
		path.join(settingsDir, "trusted-workspaces.json"),
		JSON.stringify({ trustedWorkspaces: [checkoutRoot, "/tmp"] }),
	);
}

function createIsolatedAbCodeDir(sourceDir: string): string {
	const tempRoot = mkdtempSync(path.join(os.tmpdir(), "ab-code-tui-test-"));
	const targetDir = path.join(tempRoot, "ab-code");
	cpSync(sourceDir, targetDir, {
		recursive: true,
		errorOnExist: false,
		force: true,
	});
	mkdirSync(path.join(targetDir, "home"), { recursive: true });
	return targetDir;
}

function nextHubPort(): string {
	envCounter += 1;
	const basePort = 30_000 + (process.pid % 10_000);
	return String(basePort + (envCounter % 10_000));
}

/**
 * Build the process environment for a ab-code test.
 *
 * @param configDir - Named config under `configs/`, or an absolute path.
 * @param extra     - Additional env vars to merge in (override defaults).
 */
export function abCodeEnv(
	configDir: string,
	extra: NodeJS.ProcessEnv = {},
): NodeJS.ProcessEnv {
	const abCodePath = path.isAbsolute(configDir)
		? configDir
		: path.join(TEST_SUITE_ROOT, "configs", configDir);
	const isolatedAbCodePath = createIsolatedAbCodeDir(abCodePath);
	const dataDir = path.join(isolatedAbCodePath, "data");
	trustTestWorkspaces(dataDir);

	// Determine effective VCR mode: extra overrides > parent env > default "playback"
	const effectiveVcrMode =
		extra.AB_CODE_VCR ?? process.env.AB_CODE_VCR ?? "playback";

	// During recording, authenticated configs read real OAuth credentials from
	// ~/.ab-code/data/settings/providers.json while keeping all other settings
	// (model, provider, global state) from the mock config directory.
	const isRecording = effectiveVcrMode === "record";
	const isAuthenticated = configDir !== "unauthenticated";
	const realProvidersFile =
		isRecording && isAuthenticated
			? path.join(os.homedir(), ".ab-code", "data", "settings", "providers.json")
			: undefined;

	// Remove CI so terminal renderers treat the spawned process as interactive.
	// Remove VITEST so the spawned CLI binary doesn't skip initVcr().
	// cli/src/index.ts guards `initVcr` behind `process.env.VITEST !== "true"`,
	// so if the parent vitest process's VITEST=true leaks into the child, VCR
	// recording/playback is silently skipped.
	const { CI: _ci, VITEST: _vitest, ...cleanEnv } = process.env;
	if (!isAuthenticated) {
		delete cleanEnv.AB_CODE_API_KEY;
	}

	// Only enable VCR when a cassette path is provided (via extra or parent env),
	// otherwise tests without cassettes would trigger a spurious
	// "[VCR] No AB_CODE_VCR_CASSETTE" warning on every run.
	const hasCassette = !!(
		extra.AB_CODE_VCR_CASSETTE ?? process.env.AB_CODE_VCR_CASSETTE
	);
	const vcrDefaults = hasCassette
		? { AB_CODE_VCR: "playback", AB_CODE_VCR_FILTER: "" }
		: {};

	// the order of these env vars matter; later ones override earlier ones
	return {
		...vcrDefaults,
		...cleanEnv,
		...(realProvidersFile
			? { AB_CODE_PROVIDER_SETTINGS_PATH: realProvidersFile }
			: {}),
		AB_CODE_TELEMETRY_DISABLED: "1",
		HOME: path.join(isolatedAbCodePath, "home"),
		AB_CODE_DIR: isolatedAbCodePath,
		AB_CODE_DATA_DIR: dataDir,
		AB_CODE_DB_DATA_DIR: path.join(dataDir, "db"),
		AB_CODE_GLOBAL_SETTINGS_PATH: path.join(
			dataDir,
			"settings",
			"global-settings.json",
		),
		AB_CODE_HOOKS_LOG_PATH: path.join(dataDir, "logs", "hooks.jsonl"),
		AB_CODE_HUB_DISCOVERY_PATH: path.join(
			dataDir,
			"locks",
			"hub",
			"discovery.json",
		),
		AB_CODE_HUB_PORT: nextHubPort(),
		AB_CODE_MCP_SETTINGS_PATH: path.join(
			dataDir,
			"settings",
			"ab_code_mcp_settings.json",
		),
		...(realProvidersFile
			? {}
			: {
					AB_CODE_PROVIDER_SETTINGS_PATH: path.join(
						dataDir,
						"settings",
						"providers.json",
					),
				}),
		AB_CODE_SESSION_DATA_DIR: path.join(dataDir, "sessions"),
		AB_CODE_TEAM_DATA_DIR: path.join(dataDir, "teams"),
		AB_CODE_DISABLE_AB_CODE_PASS_NOTICE: "1",
		NO_UPDATE_NOTIFIER: "1",
		AB_CODE_NO_AUTO_UPDATE: "1",
		...extra,
	};
}
