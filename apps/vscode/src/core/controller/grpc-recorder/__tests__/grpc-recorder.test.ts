import { beforeAll, describe, it } from "bun:test";
import {
	GrpcRecorder,
	type IRecorder,
} from "@core/controller/grpc-recorder/grpc-recorder";
import { expect } from "chai";
import type { ExtensionMessage } from "@/shared/ExtensionMessage";
import type { GrpcRequest } from "@/shared/WebviewMessage";
