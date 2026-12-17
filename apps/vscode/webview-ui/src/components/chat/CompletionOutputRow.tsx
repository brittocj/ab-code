import { EmptyRequest } from "@shared/proto/ab-code/common";
import { GitCompareIcon } from "lucide-react";
import { memo, useEffect, useState } from "react";
import { CheckpointsServiceClient } from "@/services/grpc-client";
import { CopyButton } from "../common/CopyButton";
import SuccessButton from "../common/SuccessButton";
import type { QuoteButtonState } from "./ChatRow";
import { MarkdownRow } from "./MarkdownRow";
import QuoteButton from "./QuoteButton";

interface CompletionOutputRowProps {
	text: string;
	quoteButtonState: QuoteButtonState;
	handleQuoteClick: () => void;
	/**
	 * Allows the "View Changes" action inside the card, which opens a
	 * multi-file diff of everything that changed between the latest checkpoint
	 * (taken when the user's last message started the run) and the current
	 * working tree. Only meaningful on the latest, finalized completion row.
	 * The button stays hidden until the host confirms there are changes to
	 * show — no changes (or no checkpoint at all, e.g. a non-git workspace)
	 * simply renders no button.
	 */
	showViewChanges?: boolean;
}
