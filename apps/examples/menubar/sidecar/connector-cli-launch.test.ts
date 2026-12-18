import {
	AB_CODE_CONNECTOR_CLI_LAUNCH_ENV,
	readConnectorCliLaunchSpec,
} from "@ab-code/shared";
import { describe, expect, it } from "vitest";
import {
	configureMenubarConnectorCliLaunch,
	resolveMenubarConnectorCliLaunchSpec,
} from "./connector-cli-launch";

describe("menubar connector CLI launch", () => {
	it("uses the workspace CLI source when it is available", () => {
		expect(
			resolveMenubarConnectorCliLaunchSpec("/repo", {
				env: {},
				execPath: "/usr/local/bin/bun",
				exists: (path) => path === "/repo/apps/cli/src/index.ts",
			}),
		).toEqual({
			launcher: "/usr/local/bin/bun",
			connectArgsPrefix: [
				"--conditions=development",
				"/repo/apps/cli/src/index.ts",
				"connect",
			],
			cwd: "/repo",
		});
	});

	it("honors an explicit installed CLI path", () => {
		expect(
			resolveMenubarConnectorCliLaunchSpec("/workspace", {
				env: { AB_CODE_CLI_PATH: "/Applications/AB Code/bin/ab-code" },
				exists: () => false,
			}),
		).toEqual({
			launcher: "/Applications/AB Code/bin/ab-code",
			connectArgsPrefix: ["connect"],
			cwd: "/workspace",
		});
	});

	it("registers the launch specification for the detached daemon", () => {
		const env: NodeJS.ProcessEnv = {};
		configureMenubarConnectorCliLaunch(
			"/workspace",
			{ env: {}, exists: () => false },
			env,
		);

		expect(env[AB_CODE_CONNECTOR_CLI_LAUNCH_ENV]).toBeDefined();
		expect(readConnectorCliLaunchSpec(env)).toEqual({
			launcher: "ab-code",
			connectArgsPrefix: ["connect"],
			cwd: "/workspace",
		});
	});
});
