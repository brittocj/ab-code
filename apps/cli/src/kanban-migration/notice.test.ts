import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
	getClineCliMigrationNotice,
	isClineCliNoticeShown,
	markClineCliMigrationNoticeShown,
	resolveCliNoticeStatePath,
	shouldSuppressClineCliMigrationNoticeForActiveProvider,
} from "./notice";

const tempDirs: string[] = [];

function createTempDataDir(): string {
	const dir = mkdtempSync(join(tmpdir(), "ab-code-cli-notice-"));
	tempDirs.push(dir);
	return dir;
}

describe("migration notice", () => {
	afterEach(() => {
		for (const dir of tempDirs.splice(0)) {
			rmSync(dir, { recursive: true, force: true });
		}
	});

	it("remembers a provider stage notice per stage", () => {
		const dataDir = createTempDataDir();
		const warning = "ab-code-cli-ab-code-provider-warning";
		expect(isClineCliNoticeShown(warning, dataDir)).toBe(false);

		markClineCliMigrationNoticeShown(dataDir, warning);

		expect(isClineCliNoticeShown(warning, dataDir)).toBe(true);
		expect(
			isClineCliNoticeShown("ab-code-cli-ab-code-provider-removed", dataDir),
		).toBe(false);
	});

	it("returns the notice for a fresh data dir", () => {
		const dataDir = createTempDataDir();

		expect(getClineCliMigrationNotice(dataDir)?.title).toBe("Try ClinePass");
	});

	it("shows when only the old Kanban notice was marked as shown", () => {
		const dataDir = createTempDataDir();
		const noticePath = resolveCliNoticeStatePath(dataDir);
		mkdirSync(dirname(noticePath), { recursive: true, mode: 0o700 });
		writeFileSync(
			noticePath,
			`${JSON.stringify(
				{ shown: { "ab-code-cli-tui-default": true } },
				null,
				2,
			)}\n`,
			"utf8",
		);

		expect(getClineCliMigrationNotice(dataDir)?.id).toBe(
			"ab-code-cli-ab-code-pass-intro",
		);
	});

	it("does not show after every notice is marked as shown", () => {
		const dataDir = createTempDataDir();

		markClineCliMigrationNoticeShown(dataDir);
		markClineCliMigrationNoticeShown(dataDir, "ab-code-cli-desktop-launch");

		expect(getClineCliMigrationNotice(dataDir)).toBeUndefined();
	});

	it("shows the desktop launch notice once the ClinePass intro was shown", () => {
		const dataDir = createTempDataDir();

		markClineCliMigrationNoticeShown(dataDir);

		const notice = getClineCliMigrationNotice(dataDir);
		expect(notice?.id).toBe("ab-code-cli-desktop-launch");
		expect(notice?.url).toBe("https://ab-code.bot/desktop");
	});

	it("shows only one notice per launch", () => {
		const dataDir = createTempDataDir();

		expect(getClineCliMigrationNotice(dataDir)?.id).toBe(
			"ab-code-cli-ab-code-pass-intro",
		);
	});

	it("marks the desktop launch notice as shown by id", () => {
		const dataDir = createTempDataDir();

		markClineCliMigrationNoticeShown(dataDir);
		markClineCliMigrationNoticeShown(dataDir, "ab-code-cli-desktop-launch");

		const rawState = readFileSync(resolveCliNoticeStatePath(dataDir), "utf8");
		expect(rawState).toContain('"ab-code-cli-ab-code-pass-intro": true');
		expect(rawState).toContain('"ab-code-cli-desktop-launch": true');
		expect(getClineCliMigrationNotice(dataDir)).toBeUndefined();
	});

	it("shows after the notice is marked as shown when forced", () => {
		const dataDir = createTempDataDir();

		markClineCliMigrationNoticeShown(dataDir);

		expect(
			getClineCliMigrationNotice(dataDir, {
				CLINE_FORCE_CLINE_PASS_NOTICE: "1",
			}),
		).toBeDefined();
	});

	it("does not show when disabled through the environment", () => {
		const dataDir = createTempDataDir();

		expect(
			getClineCliMigrationNotice(dataDir, {
				CLINE_DISABLE_CLINE_PASS_NOTICE: "1",
			}),
		).toBeUndefined();
	});

	it("does not show the ClinePass intro when ClinePass is already the active provider", () => {
		const dataDir = createTempDataDir();

		expect(
			getClineCliMigrationNotice(
				dataDir,
				{},
				{ activeProviderId: "ab-code-pass" },
			)?.id,
		).toBe("ab-code-cli-desktop-launch");
	});

	it("skips the ClinePass intro when hidden", () => {
		const dataDir = createTempDataDir();

		expect(
			getClineCliMigrationNotice(dataDir, {}, { hideClinePass: true })?.id,
		).toBe("ab-code-cli-desktop-launch");
	});

	it("suppresses the active ClinePass provider even when the provider id has surrounding whitespace", () => {
		expect(
			shouldSuppressClineCliMigrationNoticeForActiveProvider(" ab-code-pass "),
		).toBe(true);
	});

	it("does not suppress the active ClinePass provider when forced", () => {
		expect(
			shouldSuppressClineCliMigrationNoticeForActiveProvider("ab-code-pass", {
				CLINE_FORCE_CLINE_PASS_NOTICE: "1",
			}),
		).toBe(false);
	});

	it("shows for the active ClinePass provider when forced", () => {
		const dataDir = createTempDataDir();

		expect(
			getClineCliMigrationNotice(
				dataDir,
				{ CLINE_FORCE_CLINE_PASS_NOTICE: "1" },
				{ activeProviderId: "ab-code-pass" },
			),
		).toBeDefined();
	});

	it("shows when forced even if disabled through the environment", () => {
		const dataDir = createTempDataDir();

		expect(
			getClineCliMigrationNotice(dataDir, {
				CLINE_DISABLE_CLINE_PASS_NOTICE: "1",
				CLINE_FORCE_CLINE_PASS_NOTICE: "1",
			}),
		).toBeDefined();
	});

	it("marks the notice as shown", () => {
		const dataDir = createTempDataDir();

		markClineCliMigrationNoticeShown(dataDir);

		const rawState = readFileSync(resolveCliNoticeStatePath(dataDir), "utf8");
		expect(rawState).toContain("ab-code-cli-ab-code-pass-intro");
		expect(getClineCliMigrationNotice(dataDir)?.id).not.toBe(
			"ab-code-cli-ab-code-pass-intro",
		);
	});
});
