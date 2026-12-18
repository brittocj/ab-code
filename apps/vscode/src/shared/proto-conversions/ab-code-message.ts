import type {
	AbCodeAsk as AppAbCodeAsk,
	AbCodeMessage as AppAbCodeMessage,
	AbCodeSay as AppAbCodeSay,
} from "@shared/ExtensionMessage";
import {
	AbCodeAsk,
	AbCodeMessageType,
	AbCodeSay,
	type AbCodeMessage as ProtoAbCodeMessage,
} from "@shared/proto/ab-code/ui";

// Helper function to convert AbCodeAsk string to enum
function convertAbCodeAskToProtoEnum(
	ask: AppAbCodeAsk | undefined,
): AbCodeAsk | undefined {
	if (!ask) {
		return undefined;
	}

	const mapping: Record<AppAbCodeAsk, AbCodeAsk> = {
		followup: AbCodeAsk.FOLLOWUP,
		plan_mode_respond: AbCodeAsk.PLAN_MODE_RESPOND,
		act_mode_respond: AbCodeAsk.ACT_MODE_RESPOND,
		command: AbCodeAsk.COMMAND,
		command_output: AbCodeAsk.COMMAND_OUTPUT,
		completion_result: AbCodeAsk.COMPLETION_RESULT,
		tool: AbCodeAsk.TOOL,
		api_req_failed: AbCodeAsk.API_REQ_FAILED,
		resume_task: AbCodeAsk.RESUME_TASK,
		resume_completed_task: AbCodeAsk.RESUME_COMPLETED_TASK,
		mistake_limit_reached: AbCodeAsk.MISTAKE_LIMIT_REACHED,
		browser_action_launch: AbCodeAsk.BROWSER_ACTION_LAUNCH,
		use_mcp_server: AbCodeAsk.USE_MCP_SERVER,
		new_task: AbCodeAsk.NEW_TASK,
		condense: AbCodeAsk.CONDENSE,
		summarize_task: AbCodeAsk.SUMMARIZE_TASK,
		report_bug: AbCodeAsk.REPORT_BUG,
		use_subagents: AbCodeAsk.USE_SUBAGENTS,
	};

	const result = mapping[ask];
	if (result === undefined) {
	}
	return result;
}

// Helper function to convert AbCodeAsk enum to string
function convertProtoEnumToAbCodeAsk(ask: AbCodeAsk): AppAbCodeAsk | undefined {
	if (ask === AbCodeAsk.UNRECOGNIZED) {
		return undefined;
	}

	const mapping: Record<
		Exclude<AbCodeAsk, AbCodeAsk.UNRECOGNIZED>,
		AppAbCodeAsk
	> = {
		[AbCodeAsk.FOLLOWUP]: "followup",
		[AbCodeAsk.PLAN_MODE_RESPOND]: "plan_mode_respond",
		[AbCodeAsk.ACT_MODE_RESPOND]: "act_mode_respond",
		[AbCodeAsk.COMMAND]: "command",
		[AbCodeAsk.COMMAND_OUTPUT]: "command_output",
		[AbCodeAsk.COMPLETION_RESULT]: "completion_result",
		[AbCodeAsk.TOOL]: "tool",
		[AbCodeAsk.API_REQ_FAILED]: "api_req_failed",
		[AbCodeAsk.RESUME_TASK]: "resume_task",
		[AbCodeAsk.RESUME_COMPLETED_TASK]: "resume_completed_task",
		[AbCodeAsk.MISTAKE_LIMIT_REACHED]: "mistake_limit_reached",
		[AbCodeAsk.BROWSER_ACTION_LAUNCH]: "browser_action_launch",
		[AbCodeAsk.USE_MCP_SERVER]: "use_mcp_server",
		[AbCodeAsk.NEW_TASK]: "new_task",
		[AbCodeAsk.CONDENSE]: "condense",
		[AbCodeAsk.SUMMARIZE_TASK]: "summarize_task",
		[AbCodeAsk.REPORT_BUG]: "report_bug",
		[AbCodeAsk.USE_SUBAGENTS]: "use_subagents",
	};

	return mapping[ask];
}

// Helper function to convert AbCodeSay string to enum
function convertAbCodeSayToProtoEnum(
	say: AppAbCodeSay | undefined,
): AbCodeSay | undefined {
	if (!say) {
		return undefined;
	}

	const mapping: Record<AppAbCodeSay, AbCodeSay> = {
		task: AbCodeSay.TASK,
		error: AbCodeSay.ERROR,
		api_req_started: AbCodeSay.API_REQ_STARTED,
		api_req_finished: AbCodeSay.API_REQ_FINISHED,
		text: AbCodeSay.TEXT,
		reasoning: AbCodeSay.REASONING,
		completion_result: AbCodeSay.COMPLETION_RESULT_SAY,
		plan_completion_result: AbCodeSay.PLAN_COMPLETION_RESULT,
		user_feedback: AbCodeSay.USER_FEEDBACK,
		user_feedback_diff: AbCodeSay.USER_FEEDBACK_DIFF,
		command: AbCodeSay.COMMAND_SAY,
		command_output: AbCodeSay.COMMAND_OUTPUT_SAY,
		tool: AbCodeSay.TOOL_SAY,
		shell_integration_warning: AbCodeSay.SHELL_INTEGRATION_WARNING,
		shell_integration_warning_with_suggestion:
			AbCodeSay.SHELL_INTEGRATION_WARNING,
		browser_action_launch: AbCodeSay.BROWSER_ACTION_LAUNCH_SAY,
		browser_action: AbCodeSay.BROWSER_ACTION,
		browser_action_result: AbCodeSay.BROWSER_ACTION_RESULT,
		mcp_server_request_started: AbCodeSay.MCP_SERVER_REQUEST_STARTED,
		mcp_server_response: AbCodeSay.MCP_SERVER_RESPONSE,
		mcp_notification: AbCodeSay.MCP_NOTIFICATION,
		use_mcp_server: AbCodeSay.USE_MCP_SERVER_SAY,
		diff_error: AbCodeSay.DIFF_ERROR,
		deleted_api_reqs: AbCodeSay.DELETED_API_REQS,
		abCodeignore_error: AbCodeSay.AB_CODEIGNORE_ERROR,
		command_permission_denied: AbCodeSay.COMMAND_PERMISSION_DENIED,
		checkpoint_created: AbCodeSay.CHECKPOINT_CREATED,
		load_mcp_documentation: AbCodeSay.LOAD_MCP_DOCUMENTATION,
		info: AbCodeSay.INFO,
		hook_status: AbCodeSay.HOOK_STATUS,
		hook_output_stream: AbCodeSay.HOOK_OUTPUT_STREAM,
		conditional_rules_applied: AbCodeSay.CONDITIONAL_RULES_APPLIED,
		subagent: AbCodeSay.SUBAGENT_STATUS,
		use_subagents: AbCodeSay.USE_SUBAGENTS_SAY,
		subagent_usage: AbCodeSay.SUBAGENT_USAGE,
		compaction: AbCodeSay.COMPACTION,
		cloud_provisioning: AbCodeSay.CLOUD_PROVISIONING,
	};

	const result = mapping[say];

	return result;
}

// Helper function to convert AbCodeSay enum to string
function convertProtoEnumToAbCodeSay(say: AbCodeSay): AppAbCodeSay | undefined {
	if (say === AbCodeSay.UNRECOGNIZED) {
		return undefined;
	}

	const mapping: Record<
		Exclude<AbCodeSay, AbCodeSay.UNRECOGNIZED>,
		AppAbCodeSay
	> = {
		[AbCodeSay.TASK]: "task",
		[AbCodeSay.ERROR]: "error",
		[AbCodeSay.API_REQ_STARTED]: "api_req_started",
		[AbCodeSay.API_REQ_FINISHED]: "api_req_finished",
		[AbCodeSay.TEXT]: "text",
		[AbCodeSay.REASONING]: "reasoning",
		[AbCodeSay.COMPLETION_RESULT_SAY]: "completion_result",
		[AbCodeSay.PLAN_COMPLETION_RESULT]: "plan_completion_result",
		[AbCodeSay.USER_FEEDBACK]: "user_feedback",
		[AbCodeSay.USER_FEEDBACK_DIFF]: "user_feedback_diff",
		[AbCodeSay.COMMAND_SAY]: "command",
		[AbCodeSay.COMMAND_OUTPUT_SAY]: "command_output",
		[AbCodeSay.TOOL_SAY]: "tool",
		[AbCodeSay.SHELL_INTEGRATION_WARNING]: "shell_integration_warning",
		[AbCodeSay.BROWSER_ACTION_LAUNCH_SAY]: "browser_action_launch",
		[AbCodeSay.BROWSER_ACTION]: "browser_action",
		[AbCodeSay.BROWSER_ACTION_RESULT]: "browser_action_result",
		[AbCodeSay.MCP_SERVER_REQUEST_STARTED]: "mcp_server_request_started",
		[AbCodeSay.MCP_SERVER_RESPONSE]: "mcp_server_response",
		[AbCodeSay.MCP_NOTIFICATION]: "mcp_notification",
		[AbCodeSay.USE_MCP_SERVER_SAY]: "use_mcp_server",
		[AbCodeSay.DIFF_ERROR]: "diff_error",
		[AbCodeSay.DELETED_API_REQS]: "deleted_api_reqs",
		[AbCodeSay.AB_CODEIGNORE_ERROR]: "abCodeignore_error",
		[AbCodeSay.COMMAND_PERMISSION_DENIED]: "command_permission_denied",
		[AbCodeSay.CHECKPOINT_CREATED]: "checkpoint_created",
		[AbCodeSay.LOAD_MCP_DOCUMENTATION]: "load_mcp_documentation",
		[AbCodeSay.INFO]: "info",
		[AbCodeSay.HOOK_STATUS]: "hook_status",
		[AbCodeSay.HOOK_OUTPUT_STREAM]: "hook_output_stream",
		[AbCodeSay.CONDITIONAL_RULES_APPLIED]: "conditional_rules_applied",
		[AbCodeSay.SUBAGENT_STATUS]: "subagent",
		[AbCodeSay.USE_SUBAGENTS_SAY]: "use_subagents",
		[AbCodeSay.SUBAGENT_USAGE]: "subagent_usage",
		[AbCodeSay.COMPACTION]: "compaction",
		[AbCodeSay.CLOUD_PROVISIONING]: "cloud_provisioning",
	};

	return mapping[say];
}

/**
 * Convert application AbCodeMessage to proto AbCodeMessage
 */
export function convertAbCodeMessageToProto(
	message: AppAbCodeMessage,
): ProtoAbCodeMessage {
	// For sending messages, we need to provide values for required proto fields
	const askEnum = message.ask
		? convertAbCodeAskToProtoEnum(message.ask)
		: undefined;
	const sayEnum = message.say
		? convertAbCodeSayToProtoEnum(message.say)
		: undefined;

	// Determine appropriate enum values based on message type
	let finalAskEnum: AbCodeAsk = AbCodeAsk.FOLLOWUP; // Proto default
	let finalSayEnum: AbCodeSay = AbCodeSay.TEXT; // Proto default

	if (message.type === "ask") {
		finalAskEnum = askEnum ?? AbCodeAsk.FOLLOWUP; // Use FOLLOWUP as default for ask messages
	} else if (message.type === "say") {
		finalSayEnum = sayEnum ?? AbCodeSay.TEXT; // Use TEXT as default for say messages
	}

	const protoMessage: ProtoAbCodeMessage = {
		ts: message.ts,
		type: message.type === "ask" ? AbCodeMessageType.ASK : AbCodeMessageType.SAY,
		ask: finalAskEnum,
		say: finalSayEnum,
		text: message.text ?? "",
		reasoning: message.reasoning ?? "",
		images: message.images ?? [],
		files: message.files ?? [],
		partial: message.partial ?? false,
		// Convergent-replica fields (default 0 = unstamped, e.g. classic/legacy path).
		seq: message.seq ?? 0,
		epoch: message.epoch ?? 0,
		lastCheckpointHash: message.lastCheckpointHash ?? "",
		isCheckpointCheckedOut: message.isCheckpointCheckedOut ?? false,
		isOperationOutsideWorkspace: message.isOperationOutsideWorkspace ?? false,
		conversationHistoryIndex: message.conversationHistoryIndex ?? 0,
		conversationHistoryDeletedRange: message.conversationHistoryDeletedRange
			? {
					startIndex: message.conversationHistoryDeletedRange[0],
					endIndex: message.conversationHistoryDeletedRange[1],
				}
			: undefined,
		// Additional optional fields for specific ask/say types
		sayTool: undefined,
		sayBrowserAction: undefined,
		browserActionResult: undefined,
		askUseMcpServer: undefined,
		planModeResponse: undefined,
		askQuestion: undefined,
		askNewTask: undefined,
		apiReqInfo: undefined,
		modelInfo: message.modelInfo ?? undefined,
	};

	return protoMessage;
}

/**
 * Convert proto AbCodeMessage to application AbCodeMessage
 */
export function convertProtoToAbCodeMessage(
	protoMessage: ProtoAbCodeMessage,
): AppAbCodeMessage {
	const message: AppAbCodeMessage = {
		ts: protoMessage.ts,
		type: protoMessage.type === AbCodeMessageType.ASK ? "ask" : "say",
	};

	// Convert ask enum to string
	if (protoMessage.type === AbCodeMessageType.ASK) {
		const ask = convertProtoEnumToAbCodeAsk(protoMessage.ask);
		if (ask !== undefined) {
			message.ask = ask;
		}
	}

	// Convert say enum to string
	if (protoMessage.type === AbCodeMessageType.SAY) {
		const say = convertProtoEnumToAbCodeSay(protoMessage.say);
		if (say !== undefined) {
			message.say = say;
		}
	}

	// Convert other fields - preserve empty strings as they may be intentional
	if (protoMessage.text !== "") {
		message.text = protoMessage.text;
	}
	if (protoMessage.reasoning !== "") {
		message.reasoning = protoMessage.reasoning;
	}
	if (protoMessage.images.length > 0) {
		message.images = protoMessage.images;
	}
	if (protoMessage.files.length > 0) {
		message.files = protoMessage.files;
	}
	if (protoMessage.partial) {
		message.partial = protoMessage.partial;
	}
	if (protoMessage.lastCheckpointHash !== "") {
		message.lastCheckpointHash = protoMessage.lastCheckpointHash;
	}
	if (protoMessage.isCheckpointCheckedOut) {
		message.isCheckpointCheckedOut = protoMessage.isCheckpointCheckedOut;
	}
	if (protoMessage.isOperationOutsideWorkspace) {
		message.isOperationOutsideWorkspace =
			protoMessage.isOperationOutsideWorkspace;
	}
	if (protoMessage.conversationHistoryIndex !== 0) {
		message.conversationHistoryIndex = protoMessage.conversationHistoryIndex;
	}

	// Convert conversationHistoryDeletedRange from object to tuple
	if (protoMessage.conversationHistoryDeletedRange) {
		message.conversationHistoryDeletedRange = [
			protoMessage.conversationHistoryDeletedRange.startIndex,
			protoMessage.conversationHistoryDeletedRange.endIndex,
		];
	}

	// Convergent-replica fields. 0 means unstamped (classic/legacy path) — leave undefined so
	// the webview reducer treats such messages as always-applicable rather than epoch 0.
	if (protoMessage.seq && protoMessage.seq !== 0) {
		message.seq = protoMessage.seq;
	}
	if (protoMessage.epoch && protoMessage.epoch !== 0) {
		message.epoch = protoMessage.epoch;
	}

	return message;
}
