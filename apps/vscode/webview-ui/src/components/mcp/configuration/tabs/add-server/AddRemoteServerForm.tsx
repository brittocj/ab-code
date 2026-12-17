import { EmptyRequest } from "@shared/proto/ab-code/common";
import {
	AddRemoteMcpServerRequest,
	type McpServers,
} from "@shared/proto/ab-code/mcp";
import { convertProtoMcpServersToMcpServers } from "@shared/proto-conversions/mcp/mcp-server-conversion";
import {
	VSCodeButton,
	VSCodeLink,
	VSCodeRadio,
	VSCodeRadioGroup,
	VSCodeTextField,
} from "@vscode/webview-ui-toolkit/react";
import { useState } from "react";
import { LINKS } from "@/constants";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { McpServiceClient } from "@/services/grpc-client";

type TransportType = "streamableHttp" | "sse";

type AddRemoteServerFormProps = {
	onServerAdded: () => void;
	onCancel?: () => void;
	showEditConfiguration?: boolean;
};
