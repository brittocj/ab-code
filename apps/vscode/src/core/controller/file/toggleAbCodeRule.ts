import {
	type RuleFrontmatterWriteResult,
	resolveRuleWriteRoots,
	setRuleDisabledInFrontmatter,
} from "@core/context/instructions/user-instructions/ab-code-rules"
import { getWorkspaceBasename } from "@core/workspace"
import type { ToggleAbCodeRuleRequest } from "@shared/proto/ab-code/file"
import { RuleScope, ToggleAbCodeRules } from "@shared/proto/ab-code/file"
import { telemetryService } from "@/services/telemetry"
import { Logger } from "@/shared/services/Logger"
import type { Controller } from "../index"

/**
 * Toggles a AB Code rule (enable or disable)
 * @param controller The controller instance
 * @param request The toggle request
 * @returns The updated AB Code rule toggles
 */
export async function toggleAbCodeRule(controller: Controller, request: ToggleAbCodeRuleRequest): Promise<ToggleAbCodeRules> {
	const { scope, rulePath, enabled } = request

	if (!rulePath || typeof enabled !== "boolean" || scope === undefined) {
		Logger.error("toggleAbCodeRule: Missing or invalid parameters", {
			rulePath,
			scope,
			enabled: typeof enabled === "boolean" ? enabled : `Invalid: ${typeof enabled}`,
		})
		throw new Error("Missing or invalid parameters for toggleAbCodeRule")
	}

	// Handle the three different scopes
	switch (scope) {
		case RuleScope.GLOBAL: {
			const toggles = controller.stateManager.getGlobalSettingsKey("globalAbCodeRulesToggles")
			toggles[rulePath] = enabled
			controller.stateManager.setGlobalState("globalAbCodeRulesToggles", toggles)
			break
		}
		case RuleScope.LOCAL: {
			const toggles = controller.stateManager.getWorkspaceStateKey("localAbCodeRulesToggles")
			toggles[rulePath] = enabled
			controller.stateManager.setWorkspaceState("localAbCodeRulesToggles", toggles)
			break
		}
		case RuleScope.REMOTE: {
			const toggles = controller.stateManager.getGlobalStateKey("remoteRulesToggles")
			toggles[rulePath] = enabled
			controller.stateManager.setGlobalState("remoteRulesToggles", toggles)
			break
		}
		default:
			throw new Error(`Invalid scope: ${scope}`)
	}

	// The SDK rule loader reads the document's `disabled` frontmatter flag, not
	// the extension's toggle state, so file-backed global and workspace rules
	// are written as well. The write is confined to rule documents directly
	// inside the scope's rule roots; anything else keeps only the state toggle.
	// If a rule file cannot be written, the state toggle is reverted so the
	// panel keeps showing what the SDK will actually load.
	if (scope !== RuleScope.REMOTE) {
		let result: RuleFrontmatterWriteResult = "failed"
		try {
			const allowedRoots = await resolveRuleWriteRoots(scope === RuleScope.GLOBAL ? "global" : "local")
			result = await setRuleDisabledInFrontmatter(rulePath, enabled, allowedRoots)
		} catch (error) {
			Logger.warn(`toggleAbCodeRule: could not persist frontmatter for ${rulePath}`, error)
		}
		if (result === "failed") {
			Logger.warn(`toggleAbCodeRule: reverting toggle for ${rulePath}; the rule file could not be updated`)
			if (scope === RuleScope.GLOBAL) {
				const toggles = controller.stateManager.getGlobalSettingsKey("globalAbCodeRulesToggles")
				toggles[rulePath] = !enabled
				controller.stateManager.setGlobalState("globalAbCodeRulesToggles", toggles)
			} else {
				const toggles = controller.stateManager.getWorkspaceStateKey("localAbCodeRulesToggles")
				toggles[rulePath] = !enabled
				controller.stateManager.setWorkspaceState("localAbCodeRulesToggles", toggles)
			}
		}
	}

	// Track rule toggle telemetry with current task context
	if (controller.task?.ulid) {
		// Extract just the filename for privacy (no full paths)
		const ruleFileName = getWorkspaceBasename(rulePath, "Controller.toggleAbCodeRule")
		const isGlobal = scope === RuleScope.GLOBAL
		telemetryService.captureAbCodeRuleToggled(controller.task.ulid, ruleFileName, enabled, isGlobal)
	}

	// Get the current state to return in the response
	const globalToggles = controller.stateManager.getGlobalSettingsKey("globalAbCodeRulesToggles")
	const localToggles = controller.stateManager.getWorkspaceStateKey("localAbCodeRulesToggles")
	const remoteToggles = controller.stateManager.getGlobalStateKey("remoteRulesToggles")

	return ToggleAbCodeRules.create({
		globalAbCodeRulesToggles: { toggles: globalToggles },
		localAbCodeRulesToggles: { toggles: localToggles },
		remoteRulesToggles: { toggles: remoteToggles },
	})
}
