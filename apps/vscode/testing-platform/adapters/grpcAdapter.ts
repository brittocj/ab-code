import { AccountServiceClient } from "@ab-code-grpc/account"
import { BrowserServiceClient } from "@ab-code-grpc/browser"
import { CheckpointsServiceClient } from "@ab-code-grpc/checkpoints"
import { CommandsServiceClient } from "@ab-code-grpc/commands"
import { FileServiceClient } from "@ab-code-grpc/file"
import { McpServiceClient } from "@ab-code-grpc/mcp"
import { ModelsServiceClient } from "@ab-code-grpc/models"
import { SlashServiceClient } from "@ab-code-grpc/slash"
import { StateServiceClient } from "@ab-code-grpc/state"
import { TaskServiceClient } from "@ab-code-grpc/task"
import { UiServiceClient } from "@ab-code-grpc/ui"
import { WebServiceClient } from "@ab-code-grpc/web"
import { credentials } from "@grpc/grpc-js"
import { promisify } from "util"

const serviceRegistry = {
	"ab-code.AccountService": AccountServiceClient,
	"ab-code.BrowserService": BrowserServiceClient,
	"ab-code.CheckpointsService": CheckpointsServiceClient,
	"ab-code.CommandsService": CommandsServiceClient,
	"ab-code.FileService": FileServiceClient,
	"ab-code.McpService": McpServiceClient,
	"ab-code.ModelsService": ModelsServiceClient,
	"ab-code.SlashService": SlashServiceClient,
	"ab-code.StateService": StateServiceClient,
	"ab-code.TaskService": TaskServiceClient,
	"ab-code.UiService": UiServiceClient,
	"ab-code.WebService": WebServiceClient,
} as const

export type ServiceClients = {
	-readonly [K in keyof typeof serviceRegistry]: InstanceType<(typeof serviceRegistry)[K]>
}

export class GrpcAdapter {
	private clients: Partial<ServiceClients> = {}

	constructor(address: string) {
		for (const [name, Client] of Object.entries(serviceRegistry)) {
			this.clients[name as keyof ServiceClients] = new (Client as any)(address, credentials.createInsecure())
		}
	}

	async call(service: keyof ServiceClients, method: string, request: any): Promise<any> {
		const client = this.clients[service]
		if (!client) {
			throw new Error(`No gRPC client registered for service: ${String(service)}`)
		}

		const fn = (client as any)[method]
		if (typeof fn !== "function") {
			throw new Error(`Method ${method} not found on service ${String(service)}`)
		}

		try {
			const fnAsync = promisify(fn).bind(client)
			const response = await fnAsync(request.message)
			return response?.toObject ? response.toObject() : response
		} catch (error) {
			console.error(`[GrpcAdapter] ${service}.${method} failed:`, error)
			throw error
		}
	}

	close(): void {
		for (const client of Object.values(this.clients)) {
			if (client && typeof (client as any).close === "function") {
				;(client as any).close()
			}
		}
	}
}
