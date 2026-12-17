import { toRequestyServiceUrl } from "@shared/clients/requesty";
import { StringRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import { VSCodeButton, VSCodeCheckbox } from "@vscode/webview-ui-toolkit/react";
import { useState } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { AccountServiceClient } from "@/services/grpc-client";
import { ApiKeyField } from "../common/ApiKeyField";
import { DebouncedTextField } from "../common/DebouncedTextField";
import RequestyModelPicker from "../RequestyModelPicker";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";

/**
 * Props for the RequestyProvider component
 */
interface RequestyProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
