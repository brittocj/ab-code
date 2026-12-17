import { requestyDefaultModelId, requestyDefaultModelInfo } from "@shared/api";
import { toRequestyServiceUrl } from "@shared/clients/requesty";
import { EmptyRequest } from "@shared/proto/ab-code/common";
import type { Mode } from "@shared/storage/types";
import { VSCodeLink, VSCodeTextField } from "@vscode/webview-ui-toolkit/react";
import Fuse from "fuse.js";
import type React from "react";
import {
	type KeyboardEvent,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useMount } from "react-use";
import styled from "styled-components";
import { useDynamicProviderSelection } from "@/hooks/useDynamicProviderSelection";
import { useProviderConfig } from "@/hooks/useProviderConfig";
import { useExtensionState } from "../../context/ExtensionStateContext";
import { ModelsServiceClient } from "../../services/grpc-client";
import { highlight } from "../history/HistoryView";
import { ModelInfoView } from "./common/ModelInfoView";
import ReasoningEffortSelector from "./ReasoningEffortSelector";
import { getModeSpecificFields } from "./utils/providerUtils";
import {
	type ReasoningEffortSelection,
	reasoningEffortPatch,
} from "./utils/reasoningEffort";
import { useApiConfigurationHandlers } from "./utils/useApiConfigurationHandlers";

interface RequestyModelPickerProps {
	isPopup?: boolean;
	baseUrl?: string;
	currentMode: Mode;
}
