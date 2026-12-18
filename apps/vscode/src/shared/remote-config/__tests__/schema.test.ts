import { describe, it } from "bun:test"
import { expect } from "chai"
import {
	AwsBedrockSettingsSchema,
	AbCodeSettingsSchema,
	EnterpriseTelemetrySchema,
	OpenAiCompatibleSchema,
	PromptUploadingSchema,
	type RemoteConfig,
	RemoteConfigSchema,
	S3AccessKeySettingsSchema,
} from "../schema"
