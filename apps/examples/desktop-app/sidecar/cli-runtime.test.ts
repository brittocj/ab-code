import { describe, expect, it, vi } from "vitest";
import { adoptDesktopCliRuntime, ensureHubWithDesktopCli } from "./cli-runtime";

describe("ensureHubWithDesktopCli", () => {
	it("asks the bundled CLI to start or reuse the Hub and returns only its URL", async () => {
		const run = vi.fn(
			async () =>
				'warming up\n{"url":"ws://127.0.0.1:25463/hub","authToken":"secret","cwd":"/work"}\n',
		);

		await expect(
			ensureHubWithDesktopCli("/opt/ab-code/ab-code-cli", "/work", {
				env: { PATH: "/usr/bin" },
				run,
			}),
		).resolves.toEqual({ url: "ws://127.0.0.1:25463/hub" });
		expect(run).toHaveBeenCalledWith(
			"/opt/ab-code/ab-code-cli",
			["hub", "ensure", "--json", "--cwd", "/work"],
			{
				cwd: "/work",
				env: {
					PATH: "/usr/bin",
					AB_CODE_NO_AUTO_UPDATE: "1",
					AB_CODE_HUB_LAUNCHER_CLIENT: "ab-code-desktop",
					AB_CODE_HUB_LAUNCHER_VERSION: expect.stringMatching(/^\d+\.\d+\.\d+/),
					AB_CODE_HUB_LAUNCHER_TRANSPORT: "local",
				},
				timeoutMs: 60_000,
			},
		);
	});

	it("rejects when the CLI does not report a Hub URL", async () => {
		await expect(
			ensureHubWithDesktopCli("/opt/ab-code/ab-code-cli", "/work", {
				env: {},
				run: async () => "",
			}),
		).rejects.toThrow("did not report a Hub URL");
	});
});

describe("adoptDesktopCliRuntime", () => {
	it("routes Hub spawns through the bundled CLI and restores the workspace cwd", () => {
		const env: NodeJS.ProcessEnv = {
			BUN_BE_BUN: "1",
			AB_CODE_DESKTOP_CLI_PATH:
				"/Applications/AB Code.app/Contents/MacOS/ab-code-cli",
			AB_CODE_DESKTOP_WORKSPACE_ROOT: "/Users/dev/project",
		};
		const chdir = vi.fn();
		const setLauncher = vi.fn();
		const setPluginLauncher = vi.fn();

		expect(
			adoptDesktopCliRuntime({ env, chdir, setLauncher, setPluginLauncher }),
		).toEqual({
			cliPath: "/Applications/AB Code.app/Contents/MacOS/ab-code-cli",
		});

		expect(env.BUN_BE_BUN).toBeUndefined();
		expect(env.AB_CODE_DESKTOP_WORKSPACE_ROOT).toBeUndefined();
		expect(env.AB_CODE_DESKTOP_CLI_PATH).toBe(
			"/Applications/AB Code.app/Contents/MacOS/ab-code-cli",
		);
		expect(chdir).toHaveBeenCalledWith("/Users/dev/project");
		expect(setPluginLauncher).toHaveBeenCalledWith({
			command: env.AB_CODE_DESKTOP_CLI_PATH,
			argsPrefix: ["--plugin-sandbox"],
		});
		expect(setLauncher).toHaveBeenCalledWith({
			command: "/Applications/AB Code.app/Contents/MacOS/ab-code-cli",
		});
	});

	it("keeps the default Hub launcher when no bundled CLI is provided", () => {
		const chdir = vi.fn();
		const setLauncher = vi.fn();
		const setPluginLauncher = vi.fn();

		expect(
			adoptDesktopCliRuntime({
				env: {},
				chdir,
				setLauncher,
				setPluginLauncher,
			}),
		).toEqual({
			cliPath: undefined,
		});
		expect(chdir).not.toHaveBeenCalled();
		expect(setLauncher).not.toHaveBeenCalled();
		expect(setPluginLauncher).not.toHaveBeenCalled();
	});
});
