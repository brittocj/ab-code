import type { EmptyRequest } from "@shared/proto/ab-code/common";
import {
	type AbCodeRulesToggles,
	type RefreshedRules,
	RuleScope,
	type SkillInfo,
	ToggleAgentsRuleRequest,
	ToggleAbCodeRuleRequest,
	ToggleCursorRuleRequest,
	ToggleSkillRequest,
	ToggleWindsurfRuleRequest,
	ToggleWorkflowRequest,
} from "@shared/proto/ab-code/file";
import { VSCodeButton, VSCodeLink } from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useClickAway, useWindowSize } from "react-use";
import styled from "styled-components";
import PopupModalContainer from "@/components/common/PopupModalContainer";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useExtensionState } from "@/context/ExtensionStateContext";
import useRemoteConfigSettings from "@/hooks/useRemoteConfigSettings";
import { FileServiceClient } from "@/services/grpc-client";
import { isMacOSOrLinux } from "@/utils/platformUtils";
import HookRow from "./HookRow";
import NewRuleRow from "./NewRuleRow";
import RuleRow from "./RuleRow";
import RulesToggleList from "./RulesToggleList";
