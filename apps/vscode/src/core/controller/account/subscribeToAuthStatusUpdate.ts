import { AuthService } from "@/sdk/auth-service";
import type { AuthState, EmptyRequest } from "@/shared/proto/index.ab-code";
import type { Controller } from "..";
import type { StreamingResponseHandler } from "../grpc-handler";

export async function subscribeToAuthStatusUpdate(
	controller: Controller,
	request: EmptyRequest,
	responseStream: StreamingResponseHandler<AuthState>,
	requestId?: string,
): Promise<void> {
	return AuthService.getInstance().subscribeToAuthStatusUpdate(
		controller,
		request,
		responseStream,
		requestId,
	);
}
		responseStream,
		requestId,
	);
}
