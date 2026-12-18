import type { AbCodeCore } from "@ab-code/core";
import type { MessageWithMetadata } from "@ab-code/shared";

export async function loadInteractiveResumeMessages(
	sessionManager: AbCodeCore,
	resumeSessionId?: string,
): Promise<MessageWithMetadata[] | undefined> {
	const target = resumeSessionId?.trim();
	if (!target) {
		return undefined;
	}
	return await sessionManager.readMessages(target);
}
