import { test } from "@microsoft/tui-test";
import { AB_CODE_BIN } from "./helpers/constants.js";
import { abCodeEnv } from "./helpers/env.js";
import { expectVisible } from "./helpers/terminal.js";

const HELP_TERMINAL = { columns: 120, rows: 50 };

// ===========================================================================
// ab-code --help  (root help)
// ===========================================================================
test.describe("ab-code --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows Usage line and lists all subcommands", async ({ terminal }) => {
		await expectVisible(terminal, [
			"Usage:",
			"history|h",
			"auth [options]",
			"version",
			"update [options]",
			"hub ",
		]);
	});

	test("shows all root-level option flags", async ({ terminal }) => {
		await expectVisible(terminal, [
			"--plan",
			"--timeout",
			"--model",
			"--verbose",
			"--cwd",
			"--config",
			"--thinking",
			"--retries",
			"--json",
			"--acp",
			"--update",
		]);
	});
});

// ===========================================================================
// ab-code -h  (short help flag)
// ===========================================================================
test.describe("ab-code -h", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["-h"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows Usage line with short flag", async ({ terminal }) => {
		await expectVisible(terminal, "Usage:");
	});
});

// ===========================================================================
// ab-code history --help
// ===========================================================================
test.describe("ab-code history --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["history", "--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows history usage and all flags", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--limit", "--config"]);
	});
});

// ===========================================================================
// ab-code h --help  (history alias)
// ===========================================================================
test.describe("ab-code h --help (history alias)", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["h", "--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows history usage and flags via alias", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--limit"]);
	});
});

// ===========================================================================
// ab-code config --help
// ===========================================================================
test.describe("ab-code config --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["config", "--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows config usage and --config flag", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--config"]);
	});
});

// ===========================================================================
// ab-code auth --help
// ===========================================================================
test.describe("ab-code auth --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["auth", "--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows auth usage and all flags", async ({ terminal }) => {
		await expectVisible(terminal, [
			"Usage:",
			"--provider",
			"--apikey",
			"--modelid",
			"--baseurl",
			"--config",
		]);
	});
});

// ===========================================================================
// ab-code version --help
// ===========================================================================
test.describe("ab-code version --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["version", "--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows version command usage", async ({ terminal }) => {
		await expectVisible(terminal, "Usage:");
	});
});

// ===========================================================================
// ab-code update --help
// ===========================================================================
test.describe("ab-code update --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["update", "--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows update usage and --verbose flag", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--verbose"]);
	});
});

// ===========================================================================
// ab-code doctor --help
// ===========================================================================
test.describe("ab-code doctor --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["doctor", "--help"] },
		env: abCodeEnv("claude-sonnet-4.6"),
		...HELP_TERMINAL,
	});

	test("shows doctor usage and lists fix and log subcommands", async ({
		terminal,
	}) => {
		await expectVisible(terminal, ["Usage:", "fix", "log"]);
	});
});
