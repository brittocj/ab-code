import type { EmptyRequest } from "@shared/proto/ab-code/common";
import type { OcaAuthState } from "@shared/proto/ab-code/oca_account";
import { OcaAuthService } from "@/services/auth/oca/OcaAuthService";
import type { Controller } from "..";
import type { StreamingResponseHandler } from "../grpc-handler";

export async function ocaSubscribeToAuthStatusUpdate(
	_controller: Controller,
	request: EmptyRequest,
	responseStream: StreamingResponseHandler<OcaAuthState>,
	requestId?: string,
): Promise<void> {
	return OcaAuthService.getInstance().subscribeToAuthStatusUpdate(
		request,
		responseStream,
		requestId,
	);
}
		requestId,
	);
}
