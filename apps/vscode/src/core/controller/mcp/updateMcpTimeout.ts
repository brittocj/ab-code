import {
	McpServers,
	type UpdateMcpTimeoutRequest,
} from "@shared/proto/ab-code/mcp";
import { convertMcpServersToProtoMcpServers } from "@/shared/proto-conversions/mcp/mcp-server-conversion";
import { Logger } from "@/shared/services/Logger";
import type { Controller } from "..";

/**
 * Updates the timeout configuration for an MCP server.
 * @param controller - The Controller instance
 * @param request - Contains server name and timeout value
 * @returns Array of updated McpServer objects
 */
export async function updateMcpTimeout(
	controller: Controller,
	request: UpdateMcpTimeoutRequest,
): Promise<McpServers> {
	try {
		if (
			request.serverName &&
			typeof request.serverName === "string" &&
			typeof request.timeout === "number"
		) {
			const mcpServers = await controller.mcpHub?.updateServerTimeoutRPC(
				request.serverName,
				request.timeout,
			);
			const convertedMcpServers =
				convertMcpServersToProtoMcpServers(mcpServers);
			Logger.log("convertedMcpServers", convertedMcpServers);
			return McpServers.create({ mcpServers: convertedMcpServers });
		} else {
			Logger.error("Server name and timeout are required");
			throw new Error("Server name and timeout are required");
		}
	} catch (error) {
		Logger.error(
			`Failed to update timeout for server ${request.serverName}:`,
			error,
		);
		throw error;
	}
}
			const convertedMcpServers =
				convertMcpServersToProtoMcpServers(mcpServers);
			Logger.log("convertedMcpServers", convertedMcpServers);
			return McpServers.create({ mcpServers: convertedMcpServers });
		} else {
			Logger.error("Server name and timeout are required");
			throw new Error("Server name and timeout are required");
		}
	} catch (error) {
		Logger.error(
			`Failed to update timeout for server ${request.serverName}:`,
			error,
		);
		throw error;
	}
}
