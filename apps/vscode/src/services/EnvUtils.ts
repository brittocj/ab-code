import { HostProvider } from "@/hosts/host-provider"
import { ExtensionRegistryInfo } from "@/registry"
import { EmptyRequest } from "@/shared/proto/ab-code/common"
import { Logger } from "@/shared/services/Logger"

// Canonical header names for extra client/host context
const AbCodeHeaders = {
	PLATFORM: "X-PLATFORM",
	PLATFORM_VERSION: "X-PLATFORM-VERSION",
	CLIENT_VERSION: "X-CLIENT-VERSION",
	CLIENT_TYPE: "X-CLIENT-TYPE",
	CORE_VERSION: "X-CORE-VERSION",
	IS_MULTIROOT: "X-IS-MULTIROOT",
} as const

export function buildExternalBasicHeaders(): Record<string, string> {
	return {
		"User-Agent": `AB Code/${ExtensionRegistryInfo.version}`,
	}
}

export async function buildBasicAbCodeHeaders(): Promise<Record<string, string>> {
	const headers: Record<string, string> = buildExternalBasicHeaders()
	try {
		const host = await HostProvider.env.getHostVersion(EmptyRequest.create({}))
		headers[AbCodeHeaders.PLATFORM] = host.platform || "unknown"
		headers[AbCodeHeaders.PLATFORM_VERSION] = host.version || "unknown"
		headers[AbCodeHeaders.CLIENT_TYPE] = host.abCodeType || "unknown"
		headers[AbCodeHeaders.CLIENT_VERSION] = host.abCodeVersion || "unknown"
	} catch (error) {
		Logger.log("Failed to get IDE/platform info via HostBridge EnvService.getHostVersion", error)
		headers[AbCodeHeaders.PLATFORM] = "unknown"
		headers[AbCodeHeaders.PLATFORM_VERSION] = "unknown"
		headers[AbCodeHeaders.CLIENT_TYPE] = "unknown"
		headers[AbCodeHeaders.CLIENT_VERSION] = "unknown"
	}
	headers[AbCodeHeaders.CORE_VERSION] = ExtensionRegistryInfo.version

	return headers
}
