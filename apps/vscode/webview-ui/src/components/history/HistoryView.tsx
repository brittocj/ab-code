import { EmptyRequest, StringArrayRequest } from "@shared/proto/ab-code/common";
import {
	GetTaskHistoryRequest,
	TaskFavoriteRequest,
	type TaskItem,
} from "@shared/proto/ab-code/task";
import { VSCodeTextField } from "@vscode/webview-ui-toolkit/react";
import Fuse, { type FuseResult } from "fuse.js";
import { FunnelIcon } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GroupedVirtuoso } from "react-virtuoso";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
} from "@/components/ui/select";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { useResolvedCloudStatuses } from "@/hooks/useResolvedCloudStatuses";
import { TaskServiceClient } from "@/services/grpc-client";
import { formatSize } from "@/utils/format";
import ViewHeader from "../common/ViewHeader";
import HistoryViewItem from "./HistoryViewItem";

type HistoryViewProps = {
	onDone: () => void;
};

type SortOption =
	| "newest"
	| "oldest"
	| "mostExpensive"
	| "mostTokens"
	| "mostRelevant";
