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
				<div className="ab-code-ui-agent-changes__notice px-4 py-3 text-ab-code-ui-xs text-ab-code-ui-muted-foreground">
					{notice}
				</div>
			)}
			{emptyMessage ? (
				<div className="ab-code-ui-agent-changes__empty flex h-full items-center justify-center px-4 py-16 text-ab-code-ui-sm text-ab-code-ui-muted-foreground">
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
			className={`ab-code-ui-agent-changes flex h-full min-h-0 flex-col overflow-hidden ${className}`}
		>
			<div className="ab-code-ui-agent-changes__header flex h-10 shrink-0 items-center justify-between border-b border-ab-code-ui-border bg-ab-code-ui-card px-4">
				<div className="ab-code-ui-agent-changes__heading flex items-center gap-3">
					<span className="text-ab-code-ui-xs font-medium text-ab-code-ui-foreground">
						{title}
					</span>
					<span className="ab-code-ui-agent-changes__count rounded bg-ab-code-ui-secondary px-1.5 py-0.5 text-ab-code-ui-xxs font-ab-code-ui-mono text-ab-code-ui-muted-foreground">
						Files: {fileCount}
					</span>
				</div>
				<div className="flex items-center gap-2 text-ab-code-ui-xs font-ab-code-ui-mono">
					<button
						ref={closeButtonRef}
						className="ab-code-ui-agent-changes__action rounded-md p-1 text-ab-code-ui-muted-foreground hover:bg-ab-code-ui-surface-hover hover:text-ab-code-ui-foreground transition-colors"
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
				<div className="ab-code-ui-agent-changes__scroll min-h-0 flex-1 overflow-auto">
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
		<div className="ab-code-ui-agent-changes__file border-b border-ab-code-ui-border">
			{/* group preserves hover reveal for host-provided native actions. */}
			<div className="ab-code-ui-agent-changes__file-header group flex w-full items-center gap-2 bg-ab-code-ui-card/80 px-4 py-2 hover:bg-ab-code-ui-surface-hover-lighter transition-colors">
				<button
					aria-expanded={expanded}
					className="ab-code-ui-agent-changes__toggle flex min-w-0 shrink items-center gap-2 text-left"
					onClick={toggle}
					type="button"
				>
					{expanded ? (
						<ChevronDown className="h-3.5 w-3.5 shrink-0 text-ab-code-ui-muted-foreground" />
					) : (
						<ChevronRight className="h-3.5 w-3.5 shrink-0 text-ab-code-ui-muted-foreground" />
					)}
					<span className="min-w-0 truncate font-ab-code-ui-mono text-ab-code-ui-xs text-ab-code-ui-foreground">
						{path}
					</span>
				</button>
				<button
					className={`ab-code-ui-agent-changes__action ab-code-ui-agent-changes__copy shrink-0 rounded-md p-1 transition-opacity hover:bg-ab-code-ui-surface-hover hover:text-ab-code-ui-foreground focus-visible:opacity-100 group-hover:opacity-100 ${copied ? "opacity-100 text-ab-code-ui-primary" : "opacity-0 text-ab-code-ui-muted-foreground"}`}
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
					className="ab-code-ui-agent-changes__spacer h-6 min-w-0 flex-1 cursor-pointer"
					onClick={toggle}
					tabIndex={-1}
					type="button"
				/>
				{actions}
				<span className="ab-code-ui-agent-changes__additions shrink-0 font-ab-code-ui-mono text-[11px] text-ab-code-ui-success-text">
					+{additions}
				</span>
				<span className="ab-code-ui-agent-changes__deletions shrink-0 font-ab-code-ui-mono text-[11px] text-ab-code-ui-destructive">
					-{deletions}
				</span>
			</div>
			{expanded && (
				<div className="ab-code-ui-agent-changes__content space-y-2 border-t border-ab-code-ui-border bg-ab-code-ui-card/40 px-4 py-3">
					{children}
				</div>
			)}
		</div>
	);
}
