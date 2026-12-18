import * as vscode from "vscode"
import { ExtensionRegistryInfo } from "@/registry"
import { OpenAbCodeSidebarPanelRequest, OpenAbCodeSidebarPanelResponse } from "@/shared/proto/index.host"

export async function openAbCodeSidebarPanel(_: OpenAbCodeSidebarPanelRequest): Promise<OpenAbCodeSidebarPanelResponse> {
	await vscode.commands.executeCommand(`${ExtensionRegistryInfo.views.Sidebar}.focus`)
	return {}
}
