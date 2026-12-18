// ---------------------------------------------------------------------------
// ab-code auth - CLI flag and contract tests
//
// These tests cover the `ab-code auth` subcommand behavior:
//   - Interactive auth screen navigation
//   - `ab-code auth -p <provider> -k <apiKey> -m <modelId>` golden path
//   - Invalid provider / key / model error handling
//   - Partial-flag error handling (exit with failure)
//   - `ab-code auth --help`
// ---------------------------------------------------------------------------

import { test } from "@microsoft/tui-test";
import {
	AB_CODE_BIN,
	EXIT_CODE_FAIL,
	EXIT_CODE_SUCCESS,
	TERMINAL_WIDE,
} from "../helpers/constants.js";
import { abCodeEnv } from "../helpers/env.js";
import { waitForAuthScreen } from "../helpers/page-objects/auth.js";
import { expectExitCode, expectVisible } from "../helpers/terminal.js";

test.describe("ab-code auth (interactive screen)", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["auth"] },
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("shows all auth options", async ({ terminal }) => {
		await waitForAuthScreen(terminal);
	});

	test("can navigate options with keyUp / keyDown", async ({ terminal }) => {
		await waitForAuthScreen(terminal);
		terminal.keyDown();
		terminal.keyUp();
		await expectVisible(terminal, "Sign in with AB Code");
	});
});

test.describe("ab-code auth --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["auth", "--help"] },
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("shows auth help page", async ({ terminal }) => {
		await expectVisible(terminal, [
			"Usage:",
			"--provider",
			"--apikey",
			"--modelid",
			"--baseurl",
		]);
	});
});

// ---------------------------------------------------------------------------
// ab-code auth with only partial flags -> exits with error
// ---------------------------------------------------------------------------
test.describe("ab-code auth --provider only (partial flags)", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["auth", "--provider", "openai"] },
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("exits with failure", async ({ terminal }) => {
		await expectVisible(terminal, "error");
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

test.describe("ab-code auth --apikey only (partial flags)", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: ["auth", "--apikey", "sk-test-key"],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("exits with error requiring --provider", async ({ terminal }) => {
		await expectVisible(terminal, "provider");
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

test.describe("ab-code auth --modelid only (partial flags)", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: ["auth", "--modelid", "gpt-4o"],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("exits with error requiring --provider", async ({ terminal }) => {
		await expectVisible(terminal, "provider");
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

test.describe("ab-code auth --baseurl only (partial flags)", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: ["auth", "--baseurl", "https://api.example.com"],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("exits with error requiring --provider", async ({ terminal }) => {
		await expectVisible(terminal, "provider");
		await expectExitCode(terminal, EXIT_CODE_FAIL);
	});
});

test.describe("ab-code auth --verbose only", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: ["auth", "--verbose"],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("accepts --verbose and shows interactive auth screen", async ({
		terminal,
	}) => {
		await waitForAuthScreen(terminal);
	});
});

test.describe("ab-code auth --cwd", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: ["auth", "--cwd", "/tmp"],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("accepts --cwd and shows interactive auth screen", async ({
		terminal,
	}) => {
		await waitForAuthScreen(terminal);
	});
});

test.describe("ab-code auth --config", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: ["auth", "--config", "configs/unauthenticated"],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("accepts --config and shows interactive auth screen", async ({
		terminal,
	}) => {
		await waitForAuthScreen(terminal);
	});
});

test.describe("ab-code auth -p -k -m (golden path)", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: [
				"auth",
				"--provider",
				"openai",
				"--apikey",
				"sk-test-key-12345",
				"--modelid",
				"gpt-4o",
			],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("exits successfully with valid provider, key, and model", async ({
		terminal,
	}) => {
		// Golden path: should not show interactive auth screen, should exit cleanly
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});

test.describe("ab-code auth with invalid key (still exits 0)", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: [
				"auth",
				"--provider",
				"openai",
				"--apikey",
				"invalid-key",
				"--modelid",
				"gpt-4o",
			],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("accepts invalid key without error at auth time", async ({
		terminal,
	}) => {
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});

test.describe("ab-code auth -p -k -m -b (golden path with baseUrl)", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: [
				"auth",
				"--provider",
				"openai-compatible",
				"--apikey",
				"sk-test-key-12345",
				"--modelid",
				"gpt-4o",
				"--baseurl",
				"https://api.example.com/v1",
			],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("exits successfully with baseUrl for OpenAI Compatible provider", async ({
		terminal,
	}) => {
		await expectExitCode(terminal, EXIT_CODE_SUCCESS);
	});
});

test.describe("ab-code auth --baseurl with non-OpenAI-compatible provider", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: [
				"auth",
				"--provider",
				"anthropic",
				"--apikey",
				"sk-ant-test",
				"--modelid",
				"claude-sonnet-4-20250514",
				"--baseurl",
				"https://api.example.com",
			],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("shows error for baseUrl with non-OpenAI provider", async ({
		terminal,
	}) => {
		await expectVisible(
			terminal,
			/only supported for openai|not supported|openai.compatible/i,
		);
	});
});

test.describe("ab-code auth with invalid provider", () => {
	test.use({
		program: {
			file: AB_CODE_BIN,
			args: [
				"auth",
				"--provider",
				"not-a-real-provider",
				"--apikey",
				"sk-test",
				"--modelid",
				"gpt-4o",
			],
		},
		...TERMINAL_WIDE,
		env: abCodeEnv("unauthenticated"),
	});

	test("shows invalid provider error", async ({ terminal }) => {
		await expectVisible(terminal, /invalid provider/i);
	});
});
