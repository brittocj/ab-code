import type { OcaModelInfo } from "@shared/api";
import type { OcaAuthState, OcaUserInfo } from "@shared/proto/index.ab-code";
import { EmptyRequest, StringRequest } from "@shared/proto/index.ab-code";
import type { Mode } from "@shared/storage/types";
import {
	VSCodeButton,
	VSCodeCheckbox,
	VSCodeLink,
	VSCodeProgressRing,
} from "@vscode/webview-ui-toolkit/react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useExtensionState } from "@/context/ExtensionStateContext";
import {
	ModelsServiceClient,
	OcaAccountServiceClient,
} from "@/services/grpc-client";
import {
	VSC_BUTTON_BACKGROUND,
	VSC_BUTTON_FOREGROUND,
	VSC_DESCRIPTION_FOREGROUND,
} from "@/utils/vscStyles";
import { BaseUrlField } from "../common/BaseUrlField";
import { useApiConfigurationHandlers } from "../utils/useApiConfigurationHandlers";
import OcaModelPicker from "./OcaModelPicker";

/**
 * Props for the OcaProvider component
 */
interface OcaProviderProps {
	isPopup?: boolean;
	currentMode: Mode;
}

function InfoCard({
	icon,
	children,
}: {
	icon: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<div
			className="mt-2 mb-2 flex items-start gap-3 rounded-none px-5 py-4 pb-8 border shadow-sm min-w-[40%] max-w-[90%] w-full box-border
                 bg-input-background border-input-border"
		>
			<div className="min-w-[22px] h-[22px] flex items-center justify-center shrink-0 mt-2">
				{icon}
			</div>
			<div className="flex-1">{children}</div>
		</div>
	);
}

/**
 * Auth hook:
 * - Subscribes to auth state (single source of truth).
 * - Marks when initial auth state arrives.
 * - Attempts one-shot auto-login ONLY if initial state was "unknown" (i.e., not explicitly null unauthenticated).
 * - Cleans up subscription properly.
 */
function useOcaAuth() {
	const [user, setUser] = useState<OcaUserInfo | null>(null);
	const [ready, setReady] = useState(false);

	const initialReceivedRef = useRef(false);
	const unmountedRef = useRef(false);

	const isAuthenticated = !!user?.uid;

	const login = useCallback(async () => {
		try {
			await OcaAccountServiceClient.ocaAccountLoginClicked(
				EmptyRequest.create(),
			);
		} catch (error) {
			console.error("OCA login failed:", error);
		}
	}, []);

	const logout = useCallback(async () => {
		try {
			await OcaAccountServiceClient.ocaAccountLogoutClicked(
				EmptyRequest.create(),
			);
		} catch (error) {
			console.error("OCA logout failed:", error);
		}
	}, []);

	useEffect(() => {
		unmountedRef.current = false;
		const cancel = OcaAccountServiceClient.ocaSubscribeToAuthStatusUpdate(
			EmptyRequest.create(),
			{
				onResponse: (response: OcaAuthState) => {
					if (unmountedRef.current) {
						return;
					}
					const nextUser = response?.user?.uid
						? (response.user as OcaUserInfo)
						: null;
					setUser(nextUser);

					if (!initialReceivedRef.current) {
						initialReceivedRef.current = true;
						setReady(true);
					}
				},
				onError: (err: Error) => {
					if (!unmountedRef.current) {
						console.error("OCA auth callback subscription error:", err);
						if (!initialReceivedRef.current) {
							initialReceivedRef.current = true;
							setReady(true);
						}
					}
				},
				onComplete: () => {
					// no-op
				},
			},
		);

		return () => {
			unmountedRef.current = true;
			cancel();
		};
	}, []);

	return { user, isAuthenticated, ready, login, logout };
}

/**
 * Models hook:
 * - Fetches OCA models only when authenticated.
 * - Debounces base URL changes to avoid unnecessary calls.
 * - Guards against race conditions with a requestId and unmount checks.
 */
function useOcaModels({
	isAuthenticated,
	baseUrl,
	login,
}: {
	isAuthenticated: boolean;
	baseUrl: string;
	login: () => Promise<void>;
}) {
	const [models, setModels] = useState<Record<string, OcaModelInfo>>({});
	const [loading, setLoading] = useState(false);
	const [hasError, setHasError] = useState(false);
	const [lastRefreshedAt, setLastRefreshedAt] = useState<number | null>(null);

	const reqIdRef = useRef(0);
	const unmountedRef = useRef(false);
	const debounceTimerRef = useRef<number | null>(null);

	const doRefresh = useCallback(async (url: string) => {
		const myReqId = ++reqIdRef.current;
		setLoading(true);
		setHasError(false);
		try {
			const resp = await ModelsServiceClient.refreshOcaModels(
				StringRequest.create({ value: url || "" }),
			);
			// Only apply if still latest and still mounted
			if (!unmountedRef.current && myReqId === reqIdRef.current) {
				if (resp.error) {
					setHasError(true);
				} else {
					setModels(resp.models || {});
					setHasError(false);
					setLastRefreshedAt(Date.now());
				}
			}
		} catch (err) {
			if (!unmountedRef.current && myReqId === reqIdRef.current) {
				console.error("Failed to refresh Oca models:", err);
				setHasError(true);
			}
		} finally {
			if (!unmountedRef.current && myReqId === reqIdRef.current) {
				setLoading(false);
			}
		}
	}, []);

	// Debounce changes to baseUrl or auth
	useEffect(() => {
		unmountedRef.current = false;
		if (debounceTimerRef.current) {
			window.clearTimeout(debounceTimerRef.current);
			debounceTimerRef.current = null;
		}

		if (!isAuthenticated) {
			// Clear models if logged out; prevent stale data
			setModels({});
			setLoading(false);
			setHasError(false);
			return;
		}

		debounceTimerRef.current = window.setTimeout(() => {
			void doRefresh(baseUrl || "");
		}, 250);

		return () => {
			unmountedRef.current = true;
			if (debounceTimerRef.current) {
				window.clearTimeout(debounceTimerRef.current);
				debounceTimerRef.current = null;
			}
			// bump reqId so any in-flight result is ignored
			reqIdRef.current++;
		};
	}, [isAuthenticated, baseUrl, doRefresh]);

	// User-initiated refresh with auto login + single retry on failure
	const refreshModels = useCallback(async () => {
		setLoading(true);
		setHasError(false);

		async function tryRefresh(retry = false): Promise<boolean> {
			try {
				const resp = await ModelsServiceClient.refreshOcaModels(
					StringRequest.create({ value: baseUrl || "" }),
				);
				if (resp.error) {
					throw new Error(resp.error);
				}
				setModels(resp.models || {});
				setHasError(false);
				setLastRefreshedAt(Date.now());
				return true;
			} catch (_err) {
				if (!retry) {
					await login(); // prompt login
					return tryRefresh(true); // retry once
				}
				setHasError(true);
				return false;
			} finally {
				setLoading(false);
			}
		}

		await tryRefresh();
	}, [baseUrl, login]);

	return { models, loading, hasError, refreshModels, lastRefreshedAt };
}
