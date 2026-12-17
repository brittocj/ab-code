import type { ModelInfo } from "@shared/api";
import type { Mode } from "@shared/storage/types";
import { useEffect, useState } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useStaticProviderSelection } from "@/hooks/useStaticProviderSelection";
import { ApiKeyField } from "../common/ApiKeyField";
import { DebouncedTextField } from "../common/DebouncedTextField";
import { ModelInfoView } from "../common/ModelInfoView";
import { ModelSelector } from "../common/ModelSelector";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";

/**
 * Props for the AskSageProvider component
 */
interface AskSageProviderProps {
	showModelOptions: boolean;
	isPopup?: boolean;
	currentMode: Mode;
}
