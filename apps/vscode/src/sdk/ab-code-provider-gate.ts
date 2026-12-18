import { featureFlagsService } from "@/services/feature-flags"
import { abCodeProviderCapabilities, abCodeProviderRemovedMessage } from "@/shared/ab-code-provider-stage"
import { isAbCodeManagedProvider } from "@/shared/utils/ab-code"

export class AbCodeProviderRemovedError extends Error {
	constructor(stage = featureFlagsService.getAbCodeProviderStage()) {
		super(abCodeProviderRemovedMessage(stage))
		this.name = "AbCodeProviderRemovedError"
	}
}

/** True once the provider stage reaches "removed" and the provider is AB Code-managed. */
export function isAbCodeProviderRemoved(providerId: string | undefined): boolean {
	return (
		!abCodeProviderCapabilities(featureFlagsService.getAbCodeProviderStage()).canUseAbCodeProvider &&
		isAbCodeManagedProvider(providerId)
	)
}

/** Chat text for a task that failed to start or resume. The removal notice is guidance, so it gets no prefix. */
export function taskErrorText(prefix: string, error: unknown): string {
	if (error instanceof AbCodeProviderRemovedError) {
		return error.message
	}
	return `${prefix}: ${error instanceof Error ? error.message : String(error)}`
}

export function assertAbCodeProviderAvailable(providerId: string | undefined): void {
	if (isAbCodeProviderRemoved(providerId)) {
		throw new AbCodeProviderRemovedError()
	}
}
