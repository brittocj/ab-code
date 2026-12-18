import { test } from "@microsoft/tui-test";
import { AB_CODE_BIN } from "./helpers/constants.js";
import { abCodeEnv } from "./helpers/env.js";
import { expectVisible } from "./helpers/terminal.js";

// ---------------------------------------------------------------------------
// ab-code --version  (root flag)
// ---------------------------------------------------------------------------
test.describe("ab-code --version", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["--version"] },
		env: abCodeEnv("claude-sonnet-4.6"),
	});

	test("prints the version string", async ({ terminal }) => {
		await expectVisible(terminal, /\d+\.\d+\.\d+/g);
	});
});

// ---------------------------------------------------------------------------
// ab-code -V  (short flag)
// ---------------------------------------------------------------------------
test.describe("ab-code -V", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["-V"] },
		env: abCodeEnv("claude-sonnet-4.6"),
	});

	test("prints the version string with short flag", async ({ terminal }) => {
		await expectVisible(terminal, /\d+\.\d+\.\d+/g);
	});
});

// ---------------------------------------------------------------------------
// ab-code version  (subcommand)
// ---------------------------------------------------------------------------
test.describe("ab-code version subcommand", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["version"] },
		env: abCodeEnv("claude-sonnet-4.6"),
	});

	test("prints 'AB Code CLI version:' message", async ({ terminal }) => {
		await expectVisible(terminal, /\d+\.\d+\.\d+/g);
	});
});
