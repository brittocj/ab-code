import { Empty, type StringRequest } from "@shared/proto/ab-code/common"
import * as vscode from "vscode"

const AB_CODE_OUTPUT_CHANNEL = vscode.window.createOutputChannel("AB Code")

// Appends a log message to all AB Code output channels.
export async function debugLog(request: StringRequest): Promise<Empty> {
	AB_CODE_OUTPUT_CHANNEL.appendLine(request.value)
	return Empty.create({})
}

// Register the AB Code output channel within the VSCode extension context.
export function registerAbCodeOutputChannel(context: vscode.ExtensionContext): vscode.OutputChannel {
	context.subscriptions.push(AB_CODE_OUTPUT_CHANNEL)
	return AB_CODE_OUTPUT_CHANNEL
}
