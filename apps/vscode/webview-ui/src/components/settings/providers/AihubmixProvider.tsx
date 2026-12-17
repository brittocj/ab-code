import type { ModelInfo } from "@shared/api";
import { EmptyRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import { useEffect, useState } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useDynamicProviderSelection } from "@/hooks/useDynamicProviderSelection";
import { ModelsServiceClient } from "@/services/grpc-client";
import { ApiKeyField } from "../common/ApiKeyField";
import { ModelInfoView } from "../common/ModelInfoView";
import { ModelSelector } from "../common/ModelSelector";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";

/**
 * Props for the AIhubmixProvider component
 */
interface AIhubmixProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
