"use client";

import { abCodeProviderStageNotice } from "@ab-code/shared/browser";
import { Button } from "@ab-code/ui";
import { CircleAlert, ExternalLink } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@/components/ui/dialog";
import { useFeatureFlags } from "@/hooks/use-feature-flags";
import { isAbCodeManagedProvider } from "@/lib/ab-code-provider-stage";
import { openExternalUrl } from "@/lib/desktop-client";
import { cn } from "@/lib/utils";

/** The stage whose notice the user closed. The dialog comes back only when the stage changes. */
export const AB_CODE_PROVIDER_NOTICE_STORAGE_KEY =
	"ab-code.code.ab-code-provider-notice.v1";

function readDismissedStage(): string | null {
	try {
		return window.localStorage.getItem(AB_CODE_PROVIDER_NOTICE_STORAGE_KEY);
	} catch {
		// Unreadable storage cannot remember the dismissal; the dialog shows again.
		return null;
	}
}

function NoticeLink({
	children,
	className,
	href,
}: {
	children: ReactNode;
	className?: string;
	href: string;
}) {
	return (
		<a
			className={cn(
				"inline-flex w-fit items-center gap-1 underline underline-offset-4",
				className,
			)}
			href={href}
			rel="noreferrer"
			target="_blank"
			onClick={(event) => {
				event.preventDefault();
				void openExternalUrl(href);
			}}
		>
			{children}
			<ExternalLink aria-hidden className="size-3" />
		</a>
	);
}

/**
 * The AB Code credits and AbCodePass notice for users on a AB Code provider: a
 * dialog once per stage, then a one-line banner above the chat.
 */
export function AbCodeProviderStageNotice({
	provider,
	visible,
	onConfigure,
}: {
	provider: string;
	visible: boolean;
	onConfigure: () => void;
}) {
	const { abCodeProviderStage } = useFeatureFlags();
	const [dismissedStage, setDismissedStage] = useState(readDismissedStage);
	const notice = abCodeProviderStageNotice(abCodeProviderStage, "conversations");
	if (!notice || !visible || !isAbCodeManagedProvider(provider)) {
		return null;
	}
	const warning = notice.stage === "warning";
	if (dismissedStage === notice.stage) {
		return (
			<div
				className={cn(
					"flex items-center gap-2 border-b px-4 py-1.5 text-xs",
					warning
						? "border-warning-border bg-warning-surface text-warning-text"
						: "border-border bg-muted/40 text-muted-foreground",
				)}
				data-ab-code-provider-banner={notice.stage}
			>
				<CircleAlert aria-hidden className="size-3.5 shrink-0" />
				<span className="min-w-0 truncate">{notice.title}</span>
				<NoticeLink className="shrink-0" href={notice.announcementUrl}>
					Read the announcement
				</NoticeLink>
			</div>
		);
	}
	const dismiss = () => {
		try {
			window.localStorage.setItem(
				AB_CODE_PROVIDER_NOTICE_STORAGE_KEY,
				notice.stage,
			);
		} catch {
			// Still closes for this launch.
		}
		setDismissedStage(notice.stage);
	};
	// The built-in warning names the announcement URL in its text.
	const linkAt = notice.message.indexOf(notice.announcementUrl);
	return (
		<Dialog open onOpenChange={(open) => !open && dismiss()}>
			<DialogContent>
				<DialogTitle
					className={cn(
						"flex items-center gap-2 leading-snug",
						warning && "text-warning-text",
					)}
				>
					<CircleAlert
						aria-hidden
						className={cn(
							"size-5 shrink-0",
							!warning && "text-muted-foreground",
						)}
					/>
					{notice.title}
				</DialogTitle>
				<DialogDescription className="whitespace-pre-line">
					{linkAt < 0 ? (
						notice.message
					) : (
						<>
							{notice.message.slice(0, linkAt)}
							<NoticeLink href={notice.announcementUrl}>
								{notice.announcementUrl}
							</NoticeLink>
							{notice.message.slice(linkAt + notice.announcementUrl.length)}
						</>
					)}
				</DialogDescription>
				<div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground">
					{linkAt < 0 && (
						<NoticeLink href={notice.announcementUrl}>
							Read the announcement
						</NoticeLink>
					)}
					<NoticeLink href={notice.refundsUrl}>Refunds and billing</NoticeLink>
				</div>
				<div className="flex justify-end gap-2">
					<Button
						onClick={() => {
							dismiss();
							onConfigure();
						}}
						tone="neutral"
						type="button"
					>
						Choose another provider
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
