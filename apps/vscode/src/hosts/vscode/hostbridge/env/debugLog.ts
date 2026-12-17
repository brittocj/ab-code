import { Empty, type StringRequest } from "@shared/proto/ab-code/common";
import * as vscode from "vscode";

const CLINE_OUTPUT_CHANNEL = vscode.window.createOutputChannel("AB Code");

// Appends a log message to all AB Code output channels.
export async function debugLog(request: StringRequest): Promise<Empty> {
	CLINE_OUTPUT_CHANNEL.appendLine(request.value);
	return Empty.create({});
}

// Register the AB Code output channel within the VSCode extension context.
export function registerClineOutputChannel(
	context: vscode.ExtensionContext,
): vscode.OutputChannel {
	context.subscriptions.push(CLINE_OUTPUT_CHANNEL);
	return CLINE_OUTPUT_CHANNEL;
}
}
