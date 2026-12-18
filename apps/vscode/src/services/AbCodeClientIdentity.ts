import { setAbCodeClientIdentity } from "@ab-code/shared"
import { HostProvider } from "@/hosts/host-provider"
import { ExtensionRegistryInfo } from "@/registry"
import { AbCodeClient } from "@/shared/ab-code"
import { EmptyRequest } from "@/shared/proto/ab-code/common"
import { Logger } from "@/shared/services/Logger"

export async function registerAbCodeClientIdentity(): Promise<void> {
	try {
		const host = await HostProvider.env.getHostVersion(EmptyRequest.create({}))
		setAbCodeClientIdentity({
			name: host.abCodeType || AbCodeClient.VSCode,
			version: host.abCodeVersion || ExtensionRegistryInfo.version,
			platform: host.platform || undefined,
			platformVersion: host.version || undefined,
		})
	} catch (error) {
		Logger.log("Failed to get IDE/platform info via HostBridge EnvService.getHostVersion", error)
		setAbCodeClientIdentity({
			name: AbCodeClient.VSCode,
			version: ExtensionRegistryInfo.version,
		})
	}
}
