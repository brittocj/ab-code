import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useClickAway } from "react-use";
import { useAutoApproveActions } from "@/hooks/useAutoApproveActions";
import { getAsVar, VSC_TITLEBAR_INACTIVE_FOREGROUND } from "@/utils/vscStyles";
import AutoApproveMenuItem from "./AutoApproveMenuItem";
import type { ActionMetadata } from "./types";

const breakpoint = 500;

interface AutoApproveModalProps {
	isVisible: boolean;
	setIsVisible: (visible: boolean) => void;
	buttonRef: React.RefObject<HTMLDivElement>;
	ACTION_METADATA: ActionMetadata[];
}
