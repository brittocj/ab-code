import { formatRepoLabel } from "@shared/cloud/cloud-sessions";
import type { HistoryItem } from "@shared/HistoryItem";
import { StringRequest } from "@shared/proto/ab-code/common";
import type { TaskItem } from "@shared/proto/ab-code/task";
import { VSCodeCheckbox } from "@vscode/webview-ui-toolkit/react";
import {
	ArrowDownIcon,
	ArrowLeftIcon,
	ArrowRightIcon,
	ArrowUpIcon,
	ChevronsDownUpIcon,
	ChevronsUpDownIcon,
	DownloadIcon,
	StarIcon,
	TrashIcon,
} from "lucide-react";
import { memo, useCallback, useMemo, useState } from "react";
import { CloudStatusPill } from "@/components/cloud/CloudStatusPill";
import { Button } from "@/components/ui/button";
import { useUsageCostVisibility } from "@/hooks/useUsageCostVisibility";
import { cn } from "@/lib/utils";
import { TaskServiceClient } from "@/services/grpc-client";
import { formatLargeNumber, formatSize } from "@/utils/format";

type HistoryViewItemProps = {
	item: HistoryItem | TaskItem;
	index: number;
	selectedItems: string[];
	pendingFavoriteToggles: Record<string, boolean>;
	handleDeleteHistoryItem: (id: string) => void;
	toggleFavorite: (id: string, isCurrentlyFavorited: boolean) => void;
	handleHistorySelect: (itemId: string, checked: boolean) => void;
};
