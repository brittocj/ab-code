import { describe, it } from "bun:test"
import { expect } from "chai"
import fs from "fs/promises"
import os from "os"
import path from "path"
import type { Controller } from "@/core/controller"
import { refreshAbCodeRulesToggles } from "../ab-code-rules"

/**
 * Minimal Controller stub: refreshAbCodeRulesToggles only touches the
 * stateManager toggle accessors.
 */
function makeControllerStub(initial: {
	globalAbCodeRulesToggles?: Record<string, boolean>
	localAbCodeRulesToggles?: Record<string, boolean>
}) {
	const globalState = new Map<string, unknown>([["globalAbCodeRulesToggles", initial.globalAbCodeRulesToggles ?? {}]])
	const workspaceState = new Map<string, unknown>([["localAbCodeRulesToggles", initial.localAbCodeRulesToggles ?? {}]])
	const controller = {
		stateManager: {
			getGlobalSettingsKey: (key: string) => globalState.get(key) ?? {},
			getGlobalStateKey: (key: string) => globalState.get(key),
			getWorkspaceStateKey: (key: string) => workspaceState.get(key) ?? {},
			setGlobalState: (key: string, value: unknown) => globalState.set(key, value),
			setWorkspaceState: (key: string, value: unknown) => workspaceState.set(key, value),
		},
	}
	return controller as unknown as Controller
}

describe("refreshAbCodeRulesToggles workspace layouts", () => {
	it("discovers rules in both .abCoderules and .ab-code/rules", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "ab-code-rules-layouts-"))
		try {
			const legacyDir = path.join(workspace, ".abCoderules")
			const abCodeRulesDir = path.join(workspace, ".ab-code", "rules")
			await fs.mkdir(legacyDir, { recursive: true })
			await fs.mkdir(abCodeRulesDir, { recursive: true })
			await fs.writeFile(path.join(legacyDir, "legacy-rule.md"), "Legacy layout rule")
			await fs.writeFile(path.join(abCodeRulesDir, "new-rule.md"), "New layout rule")

			const controller = makeControllerStub({})
			const { localToggles } = await refreshAbCodeRulesToggles(controller, workspace)

			expect(localToggles).to.have.property(path.join(legacyDir, "legacy-rule.md"), true)
			expect(localToggles).to.have.property(path.join(abCodeRulesDir, "new-rule.md"), true)
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})

	it("discovers .ab-code/rules rules when no .abCoderules directory exists", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "ab-code-rules-newonly-"))
		try {
			const abCodeRulesDir = path.join(workspace, ".ab-code", "rules")
			await fs.mkdir(abCodeRulesDir, { recursive: true })
			await fs.writeFile(path.join(abCodeRulesDir, "only-rule.md"), "Only .ab-code/rules layout")

			const controller = makeControllerStub({})
			const { localToggles } = await refreshAbCodeRulesToggles(controller, workspace)

			expect(localToggles).to.deep.equal({
				[path.join(abCodeRulesDir, "only-rule.md")]: true,
			})
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})

	it("preserves disabled toggles per layout and prunes deleted files", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "ab-code-rules-toggles-"))
		try {
			const legacyDir = path.join(workspace, ".abCoderules")
			const abCodeRulesDir = path.join(workspace, ".ab-code", "rules")
			await fs.mkdir(legacyDir, { recursive: true })
			await fs.mkdir(abCodeRulesDir, { recursive: true })
			const legacyRule = path.join(legacyDir, "a.md")
			const newRule = path.join(abCodeRulesDir, "b.md")
			// Disabled rules carry `disabled: true`, which is what the SDK loader
			// and the panel read.
			await fs.writeFile(legacyRule, "---\ndisabled: true\n---\nA")
			await fs.writeFile(newRule, "---\ndisabled: true\n---\nB")

			const controller = makeControllerStub({
				localAbCodeRulesToggles: {
					[legacyRule]: false,
					[newRule]: false,
					[path.join(abCodeRulesDir, "deleted.md")]: true,
				},
			})
			const { localToggles } = await refreshAbCodeRulesToggles(controller, workspace)

			expect(localToggles).to.deep.equal({
				[legacyRule]: false,
				[newRule]: false,
			})
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})

	it("still excludes .abCoderules workflows/hooks/skills sub-directories", async () => {
		const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "ab-code-rules-excl-"))
		try {
			const legacyDir = path.join(workspace, ".abCoderules")
			await fs.mkdir(path.join(legacyDir, "workflows"), { recursive: true })
			await fs.mkdir(path.join(legacyDir, "hooks"), { recursive: true })
			await fs.writeFile(path.join(legacyDir, "rule.md"), "Rule")
			await fs.writeFile(path.join(legacyDir, "workflows", "flow.md"), "Workflow")
			await fs.writeFile(path.join(legacyDir, "hooks", "hook.sh"), "#!/bin/sh")

			const controller = makeControllerStub({})
			const { localToggles } = await refreshAbCodeRulesToggles(controller, workspace)

			expect(localToggles).to.deep.equal({
				[path.join(legacyDir, "rule.md")]: true,
			})
		} finally {
			await fs.rm(workspace, { recursive: true, force: true })
		}
	})
})
