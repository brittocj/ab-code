"use client";

import { Check, ChevronDown, ChevronRight, Copy, X } from "lucide-react";
import { type HTMLAttributes, type ReactNode, type Ref, useState } from "react";

export interface AgentChangesPanelProps extends HTMLAttributes<HTMLDivElement> {
	title: string;
	fileCount: number | string;
	onClose: () => void;
	closeButtonRef?: Ref<HTMLButtonElement>;
	notice?: ReactNode;
	emptyMessage?: ReactNode;
	renderScroll?: (content: ReactNode) => ReactNode;
}

/** Presentation only: hosts own the source of changes and conversation focus. */
export function AgentChangesPanel({
	title,
	fileCount,
	onClose,
	closeButtonRef,
	notice,
	emptyMessage,
	renderScroll,
	children,
	className = "",
	...props
}: AgentChangesPanelProps) {
	const content = (
		<>
			{notice && (
				<div className="abCode-ui-agent-changes__notice px-4 py-3 text-abCode-ui-xs text-abCode-ui-muted-foreground">
					{notice}
				</div>
			)}
			{emptyMessage ? (
				<div className="abCode-ui-agent-changes__empty flex h-full items-center justify-center px-4 py-16 text-abCode-ui-sm text-abCode-ui-muted-foreground">
					{emptyMessage}
				</div>
			) : (
				children
			)}
		</>
	);
	return (
		<div
			{...props}
			className={`abCode-ui-agent-changes flex h-full min-h-0 flex-col overflow-hidden ${className}`}
		>
			<div className="abCode-ui-agent-changes__header flex h-10 shrink-0 items-center justify-between border-b border-abCode-ui-border bg-abCode-ui-card px-4">
				<div className="abCode-ui-agent-changes__heading flex items-center gap-3">
					<span className="text-abCode-ui-xs font-medium text-abCode-ui-foreground">
						{title}
					</span>
					<span className="abCode-ui-agent-changes__count rounded bg-abCode-ui-secondary px-1.5 py-0.5 text-abCode-ui-xxs font-abCode-ui-mono text-abCode-ui-muted-foreground">
						Files: {fileCount}
					</span>
				</div>
				<div className="flex items-center gap-2 text-abCode-ui-xs font-abCode-ui-mono">
					<button
						ref={closeButtonRef}
						className="abCode-ui-agent-changes__action rounded-md p-1 text-abCode-ui-muted-foreground hover:bg-abCode-ui-surface-hover hover:text-abCode-ui-foreground transition-colors"
						aria-label="Close diff view"
						type="button"
						onClick={onClose}
					>
						<X className="h-4 w-4" />
					</button>
				</div>
			</div>
			{renderScroll ? (
				renderScroll(content)
			) : (
				<div className="abCode-ui-agent-changes__scroll min-h-0 flex-1 overflow-auto">
					{content}
				</div>
			)}
		</div>
	);
}

export interface AgentChangedFileProps {
	path: string;
	additions: number;
	deletions: number;
	onCopyPath: () => void;
	copied?: boolean;
	expanded?: boolean;
	onExpandedChange?: (expanded: boolean) => void;
	/** Host-specific actions, such as a native editor menu. */
	actions?: ReactNode;
	children: ReactNode;
}

export function AgentChangedFile({
	path,
	additions,
	deletions,
	onCopyPath,
	copied = false,
	expanded: controlledExpanded,
	onExpandedChange,
	actions,
	children,
}: AgentChangedFileProps) {
	const [localExpanded, setLocalExpanded] = useState(true);
	const expanded = controlledExpanded ?? localExpanded;
	const toggle = () => {
		setLocalExpanded(!expanded);
		onExpandedChange?.(!expanded);
	};
	return (
		<div className="abCode-ui-agent-changes__file border-b border-abCode-ui-border">
			{/* group preserves hover reveal for host-provided native actions. */}
			<div className="abCode-ui-agent-changes__file-header group flex w-full items-center gap-2 bg-abCode-ui-card/80 px-4 py-2 hover:bg-abCode-ui-surface-hover-lighter transition-colors">
				<button
					aria-expanded={expanded}
					className="abCode-ui-agent-changes__toggle flex min-w-0 shrink items-center gap-2 text-left"
					onClick={toggle}
					type="button"
				>
					{expanded ? (
						<ChevronDown className="h-3.5 w-3.5 shrink-0 text-abCode-ui-muted-foreground" />
					) : (
						<ChevronRight className="h-3.5 w-3.5 shrink-0 text-abCode-ui-muted-foreground" />
					)}
					<span className="min-w-0 truncate font-abCode-ui-mono text-abCode-ui-xs text-abCode-ui-foreground">
						{path}
					</span>
				</button>
				<button
					className={`abCode-ui-agent-changes__action abCode-ui-agent-changes__copy shrink-0 rounded-md p-1 transition-opacity hover:bg-abCode-ui-surface-hover hover:text-abCode-ui-foreground focus-visible:opacity-100 group-hover:opacity-100 ${copied ? "opacity-100 text-abCode-ui-primary" : "opacity-0 text-abCode-ui-muted-foreground"}`}
					data-copied={copied || undefined}
					aria-label={`Copy file path for ${path}`}
					title="Copy file path"
					type="button"
					onClick={onCopyPath}
				>
					{copied ? (
						<Check className="h-3.5 w-3.5" />
					) : (
						<Copy className="h-3.5 w-3.5" />
					)}
				</button>
				<button
					aria-hidden
					className="abCode-ui-agent-changes__spacer h-6 min-w-0 flex-1 cursor-pointer"
					onClick={toggle}
					tabIndex={-1}
					type="button"
				/>
				{actions}
				<span className="abCode-ui-agent-changes__additions shrink-0 font-abCode-ui-mono text-[11px] text-abCode-ui-success-text">
					+{additions}
				</span>
				<span className="abCode-ui-agent-changes__deletions shrink-0 font-abCode-ui-mono text-[11px] text-abCode-ui-destructive">
					-{deletions}
				</span>
			</div>
			{expanded && (
				<div className="abCode-ui-agent-changes__content space-y-2 border-t border-abCode-ui-border bg-abCode-ui-card/40 px-4 py-3">
					{children}
				</div>
			)}
		</div>
	);
}
