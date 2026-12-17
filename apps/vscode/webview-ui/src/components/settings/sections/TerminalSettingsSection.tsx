import type { UpdateTerminalConnectionTimeoutResponse } from "@shared/proto/index.ab-code";
import {
	VSCodeCheckbox,
	VSCodeDropdown,
	VSCodeOption,
	VSCodeTextField,
} from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import { useState } from "react";
import { PlatformType } from "@/config/platform.config";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { usePlatform } from "@/context/PlatformContext";
import { StateServiceClient } from "../../../services/grpc-client";
import Section from "../Section";
import { updateSetting } from "../utils/settingsHandlers";

interface TerminalSettingsSectionProps {
	renderSectionHeader: (tabId: string) => JSX.Element | null;
}
