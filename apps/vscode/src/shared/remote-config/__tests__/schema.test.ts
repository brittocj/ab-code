import { describe, it } from "bun:test"
import { expect } from "chai"
import {
	AwsBedrockSettingsSchema,
	ClineSettingsSchema,
	EnterpriseTelemetrySchema,
	OpenAiCompatibleSchema,
	PromptUploadingSchema,
	type RemoteConfig,
	RemoteConfigSchema,
	S3AccessKeySettingsSchema,
} from "../schema"
