import { EmptyRequest, StringRequest } from "@shared/proto/ab-code/common";
import { UpdateSettingsRequest } from "@shared/proto/ab-code/state";
import type { Mode } from "@shared/storage/types";
import { VSCodeCheckbox } from "@vscode/webview-ui-toolkit/react";
import { CloudIcon, MonitorIcon, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useClineAuth } from "@/context/ClineAuthContext";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useClinePassPromo } from "@/hooks/useClinePassPromo";
import { CloudServiceClient, StateServiceClient } from "@/services/grpc-client";
import { TargetButton } from "../../cloud/TaskTargetPanel";
import { TabButton } from "../../mcp/configuration/McpConfigurationView";
import ApiOptions from "../ApiOptions";
import ClineModelPicker from "../AbCodeModelPicker";
import Section from "../Section";
import { syncModeConfigurations } from "../utils/providerUtils";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";

interface ApiConfigurationSectionProps {
	renderSectionHeader?: (tabId: string) => JSX.Element | null;
	initialModelTab?: "recommended" | "free";
}
