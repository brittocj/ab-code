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
	getAbCodeCliMigrationNotice,
	isAbCodeCliNoticeShown,
	markAbCodeCliMigrationNoticeShown,
	resolveCliNoticeStatePath,
	shouldSuppressAbCodeCliMigrationNoticeForActiveProvider,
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
		expect(isAbCodeCliNoticeShown(warning, dataDir)).toBe(false);

		markAbCodeCliMigrationNoticeShown(dataDir, warning);

		expect(isAbCodeCliNoticeShown(warning, dataDir)).toBe(true);
		expect(
			isAbCodeCliNoticeShown("ab-code-cli-ab-code-provider-removed", dataDir),
		).toBe(false);
	});

	it("returns the notice for a fresh data dir", () => {
		const dataDir = createTempDataDir();

		expect(getAbCodeCliMigrationNotice(dataDir)?.title).toBe("Try AbCodePass");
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

		expect(getAbCodeCliMigrationNotice(dataDir)?.id).toBe(
			"ab-code-cli-ab-code-pass-intro",
		);
	});

	it("does not show after every notice is marked as shown", () => {
		const dataDir = createTempDataDir();

		markAbCodeCliMigrationNoticeShown(dataDir);
		markAbCodeCliMigrationNoticeShown(dataDir, "ab-code-cli-desktop-launch");

		expect(getAbCodeCliMigrationNotice(dataDir)).toBeUndefined();
	});

	it("shows the desktop launch notice once the AbCodePass intro was shown", () => {
		const dataDir = createTempDataDir();

		markAbCodeCliMigrationNoticeShown(dataDir);

		const notice = getAbCodeCliMigrationNotice(dataDir);
		expect(notice?.id).toBe("ab-code-cli-desktop-launch");
		expect(notice?.url).toBe("https://ab-code.bot/desktop");
	});

	it("shows only one notice per launch", () => {
		const dataDir = createTempDataDir();

		expect(getAbCodeCliMigrationNotice(dataDir)?.id).toBe(
			"ab-code-cli-ab-code-pass-intro",
		);
	});

	it("marks the desktop launch notice as shown by id", () => {
		const dataDir = createTempDataDir();

		markAbCodeCliMigrationNoticeShown(dataDir);
		markAbCodeCliMigrationNoticeShown(dataDir, "ab-code-cli-desktop-launch");

		const rawState = readFileSync(resolveCliNoticeStatePath(dataDir), "utf8");
		expect(rawState).toContain('"ab-code-cli-ab-code-pass-intro": true');
		expect(rawState).toContain('"ab-code-cli-desktop-launch": true');
		expect(getAbCodeCliMigrationNotice(dataDir)).toBeUndefined();
	});

	it("shows after the notice is marked as shown when forced", () => {
		const dataDir = createTempDataDir();

		markAbCodeCliMigrationNoticeShown(dataDir);

		expect(
			getAbCodeCliMigrationNotice(dataDir, {
				AB_CODE_FORCE_AB_CODE_PASS_NOTICE: "1",
			}),
		).toBeDefined();
	});

	it("does not show when disabled through the environment", () => {
		const dataDir = createTempDataDir();

		expect(
			getAbCodeCliMigrationNotice(dataDir, {
				AB_CODE_DISABLE_AB_CODE_PASS_NOTICE: "1",
			}),
		).toBeUndefined();
	});

	it("does not show the AbCodePass intro when AbCodePass is already the active provider", () => {
		const dataDir = createTempDataDir();

		expect(
			getAbCodeCliMigrationNotice(
				dataDir,
				{},
				{ activeProviderId: "ab-code-pass" },
			)?.id,
		).toBe("ab-code-cli-desktop-launch");
	});

	it("skips the AbCodePass intro when hidden", () => {
		const dataDir = createTempDataDir();

		expect(
			getAbCodeCliMigrationNotice(dataDir, {}, { hideAbCodePass: true })?.id,
		).toBe("ab-code-cli-desktop-launch");
	});

	it("suppresses the active AbCodePass provider even when the provider id has surrounding whitespace", () => {
		expect(
			shouldSuppressAbCodeCliMigrationNoticeForActiveProvider(" ab-code-pass "),
		).toBe(true);
	});

	it("does not suppress the active AbCodePass provider when forced", () => {
		expect(
			shouldSuppressAbCodeCliMigrationNoticeForActiveProvider("ab-code-pass", {
				AB_CODE_FORCE_AB_CODE_PASS_NOTICE: "1",
			}),
		).toBe(false);
	});

	it("shows for the active AbCodePass provider when forced", () => {
		const dataDir = createTempDataDir();

		expect(
			getAbCodeCliMigrationNotice(
				dataDir,
				{ AB_CODE_FORCE_AB_CODE_PASS_NOTICE: "1" },
				{ activeProviderId: "ab-code-pass" },
			),
		).toBeDefined();
	});

	it("shows when forced even if disabled through the environment", () => {
		const dataDir = createTempDataDir();

		expect(
			getAbCodeCliMigrationNotice(dataDir, {
				AB_CODE_DISABLE_AB_CODE_PASS_NOTICE: "1",
				AB_CODE_FORCE_AB_CODE_PASS_NOTICE: "1",
			}),
		).toBeDefined();
	});

	it("marks the notice as shown", () => {
		const dataDir = createTempDataDir();

		markAbCodeCliMigrationNoticeShown(dataDir);

		const rawState = readFileSync(resolveCliNoticeStatePath(dataDir), "utf8");
		expect(rawState).toContain("ab-code-cli-ab-code-pass-intro");
		expect(getAbCodeCliMigrationNotice(dataDir)?.id).not.toBe(
			"ab-code-cli-ab-code-pass-intro",
		);
	});
});
