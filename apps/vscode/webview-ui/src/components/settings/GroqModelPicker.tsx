import type { ModelInfo } from "@shared/api";
import { EmptyRequest } from "@shared/proto/ab-code/common";
import { fromProtobufModels } from "@shared/proto-conversions/models/typeConversion";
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
import { useDynamicProviderSelection } from "@/hooks/useDynamicProviderSelection";
import { useProviderModels } from "@/hooks/useProviderModels";
import { useExtensionState } from "../../context/ExtensionStateContext";
import { ModelsServiceClient } from "../../services/grpc-client";
import { highlight } from "../history/HistoryView";
import { ModelInfoView } from "./common/ModelInfoView";
import { getModeSpecificFields } from "./utils/providerUtils";
import { useApiConfigurationHandlers } from "./utils/useApiConfigurationHandlers";

interface GroqModelPickerProps {
	isPopup?: boolean;
	currentMode: Mode;
}
