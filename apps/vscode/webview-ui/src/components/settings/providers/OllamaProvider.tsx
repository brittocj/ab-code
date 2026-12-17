import { openAiModelInfoSafeDefaults } from "@shared/api";
import { StringRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import { VSCodeLink } from "@vscode/webview-ui-toolkit/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useProviderModelSelection } from "@/hooks/useProviderModelSelection";
import { ModelsServiceClient } from "@/services/grpc-client";
import { ApiKeyField } from "../common/ApiKeyField";
import { BaseUrlField } from "../common/BaseUrlField";
import { DebouncedTextField } from "../common/DebouncedTextField";
import OllamaModelPicker from "../OllamaModelPicker";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";
import { useProviderApiKeyField } from "../utils/useProviderApiKeyField";

/**
 * Props for the OllamaProvider component
 */
interface OllamaProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
