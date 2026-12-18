import type { AgentPlugin } from "@ab-code/sdk";
import { AB_CODE_DEFAULT_MODEL_ID } from "@ab-code/shared/browser";

export default {
	name: "packaged-backend-smoke",
	manifest: { capabilities: ["commands"] },
	setup(api) {
		if (typeof AB_CODE_DEFAULT_MODEL_ID !== "string")
			throw new Error("Missing SDK browser exports");
		api.registerCommand({ name: "packaged-ping", handler: () => "pong" });
	},
} satisfies AgentPlugin;
