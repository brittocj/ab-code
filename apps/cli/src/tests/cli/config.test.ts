// ---------------------------------------------------------------------------
// ab-code config - CLI tests
//
// Covers:
//   - `ab-code config --config <dir>` - shows config for specific directory
//   - `ab-code config --help`         - help page
// ---------------------------------------------------------------------------

import { test } from "@microsoft/tui-test";
import { AB_CODE_BIN, TERMINAL_WIDE } from "../helpers/constants.js";
import { abCodeEnv } from "../helpers/env.js";
import { expectVisible } from "../helpers/terminal.js";

test.describe("ab-code config --help", () => {
	test.use({
		program: { file: AB_CODE_BIN, args: ["config", "--help"] },
		...TERMINAL_WIDE,
		env: abCodeEnv("default"),
	});

	test("shows config help page", async ({ terminal }) => {
		await expectVisible(terminal, ["Usage:", "--config"]);
	});
});
