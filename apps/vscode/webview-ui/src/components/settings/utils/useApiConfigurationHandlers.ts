import type { ApiConfiguration } from "@shared/api";
import { UpdateApiConfigurationRequest } from "@shared/proto/ab-code/models";
import { convertApiConfigurationToProto } from "@shared/proto-conversions/models/api-configuration-conversion";
import type { Mode } from "@shared/storage/types";
import { useExtensionState } from "@/context/ExtensionStateContext";
import { ModelsServiceClient } from "@/services/grpc-client";
