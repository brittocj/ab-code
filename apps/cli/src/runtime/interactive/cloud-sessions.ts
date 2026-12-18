import { NodeHubClient } from "@ab-code/core";
import { HubCloudSessionClient } from "@ab-code/core/cloud";
import { getAbCodeProviderCapabilities } from "../../utils/ab-code-provider-stage";
import { ensureCliHubServer } from "../../utils/hub-runtime";

/** Cloud sessions are experimental; `AB_CODE_CLOUD_SESSIONS=1` opts in. */
export function isCloudSessionsEnabled(
	env: NodeJS.ProcessEnv = process.env,
	capabilities = getAbCodeProviderCapabilities(),
): boolean {
	if (!capabilities.canStartCloud) return false;
	const value = env.AB_CODE_CLOUD_SESSIONS?.trim().toLowerCase();
	return value === "1" || value === "true";
}

/** A viewer of the shared Hub's cloud sessions; the Hub owns the cloud work. */
export function createCliCloudSessions(workspaceRoot: string): {
	client: HubCloudSessionClient;
	dispose: () => Promise<void>;
} {
	let hub: NodeHubClient | undefined;
	const client = new HubCloudSessionClient(async () => {
		if (hub) return hub;
		// No pinned token: the client re-resolves the managed Hub's token on
		// reconnect, so a restarted Hub (with a new token) is picked up.
		const { url } = await ensureCliHubServer(workspaceRoot);
		const next = new NodeHubClient({
			url,
			clientType: "cli-cloud",
			displayName: "AB Code CLI cloud sessions",
			workspaceRoot,
			cwd: workspaceRoot,
		});
		try {
			await next.connect();
		} catch (error) {
			next.close();
			throw error;
		}
		hub = next;
		return next;
	});
	return {
		client,
		dispose: async () => {
			await client.dispose();
			hub?.close();
		},
	};
}
