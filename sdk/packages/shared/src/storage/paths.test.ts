import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
	AGENT_CONFIG_DIRECTORY_NAME,
	AB_CODE_CHAT_WORKSPACE_DIRECTORY_NAME,
	AB_CODE_CONNECTOR_SETTINGS_FILE_NAME,
	AB_CODE_MCP_SETTINGS_FILE_NAME,
	AB_CODE_WORKSPACES_DIRECTORY_NAME,
	discoverPluginModulePaths,
	getPluginDisplayName,
	HOOKS_CONFIG_DIRECTORY_NAME,
	isAgentPluginDirectory,
	isChatWorkspacePath,
	RULES_CONFIG_DIRECTORY_NAME,
	resolveAgentPluginSearchPaths,
	resolveAgentsConfigDirPath,
	resolveChatWorkspacePath,
	resolveAbCodeDataDir,
	resolveConfiguredPluginModulePaths,
	resolveConnectorDataDir,
	resolveConnectorSettingsPath,
	resolveDbDataDir,
	resolveGlobalAgentsRulesPath,
	resolveGlobalRulesConfigPaths,
	resolveGlobalSettingsPath,
	resolveHooksConfigSearchPaths,
	resolveMcpSettingsPath,
	resolvePluginModuleEntries,
	resolveProviderSettingsPath,
	resolveRulesConfigSearchPaths,
	resolveSessionDataDir,
	resolveTeamDataDir,
	resolveWorkflowsConfigSearchPaths,
	resolveWorkspaceRulesConfigPaths,
	setHomeDir,
} from "./paths";

type EnvSnapshot = {
	AB_CODE_DIR: string | undefined;
	AB_CODE_DATA_DIR: string | undefined;
	AB_CODE_CONNECTOR_DATA_DIR: string | undefined;
	AB_CODE_CONNECTOR_SETTINGS_PATH: string | undefined;
	AB_CODE_DB_DATA_DIR: string | undefined;
	AB_CODE_GLOBAL_SETTINGS_PATH: string | undefined;
	AB_CODE_MCP_SETTINGS_PATH: string | undefined;
	AB_CODE_PROVIDER_SETTINGS_PATH: string | undefined;
	AB_CODE_SESSION_DATA_DIR: string | undefined;
	AB_CODE_TEAM_DATA_DIR: string | undefined;
};

function captureEnv(): EnvSnapshot {
	return {
		AB_CODE_DIR: process.env.AB_CODE_DIR,
		AB_CODE_DATA_DIR: process.env.AB_CODE_DATA_DIR,
		AB_CODE_CONNECTOR_DATA_DIR: process.env.AB_CODE_CONNECTOR_DATA_DIR,
		AB_CODE_CONNECTOR_SETTINGS_PATH: process.env.AB_CODE_CONNECTOR_SETTINGS_PATH,
		AB_CODE_DB_DATA_DIR: process.env.AB_CODE_DB_DATA_DIR,
		AB_CODE_GLOBAL_SETTINGS_PATH: process.env.AB_CODE_GLOBAL_SETTINGS_PATH,
		AB_CODE_MCP_SETTINGS_PATH: process.env.AB_CODE_MCP_SETTINGS_PATH,
		AB_CODE_PROVIDER_SETTINGS_PATH: process.env.AB_CODE_PROVIDER_SETTINGS_PATH,
		AB_CODE_SESSION_DATA_DIR: process.env.AB_CODE_SESSION_DATA_DIR,
		AB_CODE_TEAM_DATA_DIR: process.env.AB_CODE_TEAM_DATA_DIR,
	};
}

function restoreEnv(snapshot: EnvSnapshot): void {
	process.env.AB_CODE_DATA_DIR = snapshot.AB_CODE_DATA_DIR;
	process.env.AB_CODE_CONNECTOR_DATA_DIR = snapshot.AB_CODE_CONNECTOR_DATA_DIR;
	process.env.AB_CODE_CONNECTOR_SETTINGS_PATH =
		snapshot.AB_CODE_CONNECTOR_SETTINGS_PATH;
	process.env.AB_CODE_DIR = snapshot.AB_CODE_DIR;
	process.env.AB_CODE_DB_DATA_DIR = snapshot.AB_CODE_DB_DATA_DIR;
	process.env.AB_CODE_GLOBAL_SETTINGS_PATH = snapshot.AB_CODE_GLOBAL_SETTINGS_PATH;
	process.env.AB_CODE_MCP_SETTINGS_PATH = snapshot.AB_CODE_MCP_SETTINGS_PATH;
	process.env.AB_CODE_PROVIDER_SETTINGS_PATH =
		snapshot.AB_CODE_PROVIDER_SETTINGS_PATH;
	process.env.AB_CODE_SESSION_DATA_DIR = snapshot.AB_CODE_SESSION_DATA_DIR;
	process.env.AB_CODE_TEAM_DATA_DIR = snapshot.AB_CODE_TEAM_DATA_DIR;
}
