import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	type AgentMessage,
	type AgentModelEvent,
	DEFAULT_MAX_IMAGE_ENCODED_BYTES,
	DEFAULT_MAX_TOTAL_MEDIA_BYTES,
	estimateRequestInputTokens,
	type GatewayModelHandleOptions,
	IMAGE_UNSUPPORTED_PLACEHOLDER,
	type ITelemetryService,
	resetSdkErrorRateLimiterForTests,
} from "@ab-code/shared";
import { APICallError } from "ai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeModelsDevProviderModels } from "../catalog/catalog-live";
import { createOpenAICompatibleProvider } from "./ai-sdk";
import {
	createGateway,
	DEFAULT_GATEWAY_MAX_OUTPUT_FRACTION,
	DEFAULT_GATEWAY_MAX_OUTPUT_TOKENS,
	resolveGatewayRequestMaxTokens,
} from "./gateway";

const streamTextSpy = vi.fn();
const generateImageSpy = vi.fn();
const vercelGatewayFactorySpy = vi.fn();
const vercelGatewayImageSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "vercel-gateway-image",
}));
const openaiCompatibleFactorySpy = vi.fn();
const openaiCompatibleSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "openai-compatible",
}));
const openaiResponsesSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "openai",
}));
const openaiImageSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "openai-image",
}));
const openaiImageGenerationToolSpy = vi.fn((options: unknown) => ({
	type: "provider-tool",
	id: "openai.image_generation",
	options,
}));
const openRouterFactorySpy = vi.fn();
const openRouterChatSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "openrouter-chat",
}));
const openRouterImageSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "openrouter-image",
}));
const anthropicSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "anthropic",
}));
const googleSpy = vi.fn((modelId: string) => ({ modelId, family: "google" }));
const nativeWebSearchSpy = vi.fn((options?: unknown) => ({
	type: "provider-tool",
	options,
}));
const codexExecFactorySpy = vi.fn();
const codexExecSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "openai-codex",
}));
const claudeCodeFactorySpy = vi.fn();
const claudeCodeSpy = vi.fn((modelId: string) => ({
	modelId,
	family: "claude-code",
}));

function createFetchMock() {
	const fetchMock = vi.fn(
		async (
			_input: Parameters<typeof fetch>[0],
			_init?: Parameters<typeof fetch>[1],
		) => new Response("ok"),
	);
	return {
		fetchMock,
		fetch: fetchMock as unknown as typeof fetch,
	};
}

vi.mock("ai", async (importOriginal) => {
	const { APICallError, RetryError } =
		await importOriginal<typeof import("ai")>();
	return {
		APICallError,
		RetryError,
		jsonSchema: (schema: unknown, options: unknown) => ({
			jsonSchema: schema,
			...(options && typeof options === "object" ? options : {}),
		}),
		generateImage: (input: unknown) => generateImageSpy(input),
		streamText: (input: unknown) => streamTextSpy(input),
		// `wrapLanguageModel` is used by the openai-compatible and mistral
		// vendors to attach `splitToolImagesMiddleware`. The middleware itself
		// is exercised by its own unit tests; here we just need an identity
		// pass-through so the vendor factories' downstream `model:` callbacks
		// keep returning the spy-produced mock objects unchanged. (The mock
		// objects don't satisfy the real `LanguageModelV4` interface, so we
		// can't call the real `wrapLanguageModel` either way.)
		wrapLanguageModel: ({ model }: { model: unknown }) => model,
	};
});

vi.mock("@ai-sdk/openai", () => ({
	createOpenAI: () => ({
		responses: (modelId: string) => openaiResponsesSpy(modelId),
		image: (modelId: string) => openaiImageSpy(modelId),
		tools: {
			webSearch: (options?: unknown) => nativeWebSearchSpy(options),
			imageGeneration: (options: unknown) =>
				openaiImageGenerationToolSpy(options),
		},
	}),
}));

vi.mock("@ai-sdk/gateway", () => ({
	createGateway: (config: unknown) => {
		vercelGatewayFactorySpy(config);
		return {
			imageModel: (modelId: string) => vercelGatewayImageSpy(modelId),
		};
	},
}));

vi.mock("@ai-sdk/openai-compatible", () => ({
	createOpenAICompatible: (config: unknown) => {
		openaiCompatibleFactorySpy(config);
		return (modelId: string) => openaiCompatibleSpy(modelId);
	},
}));

vi.mock("@openrouter/ai-sdk-provider", () => ({
	createOpenRouter: (config: unknown) => {
		openRouterFactorySpy(config);
		return {
			chat: (modelId: string) => openRouterChatSpy(modelId),
			imageModel: (modelId: string) => openRouterImageSpy(modelId),
		};
	},
}));

vi.mock("@ai-sdk/anthropic", () => ({
	createAnthropic: () =>
		Object.assign((modelId: string) => anthropicSpy(modelId), {
			tools: {
				webSearch_20250305: (options?: unknown) => nativeWebSearchSpy(options),
			},
		}),
}));

vi.mock("@ai-sdk/google", () => ({
	createGoogleGenerativeAI: () =>
		Object.assign((modelId: string) => googleSpy(modelId), {
			tools: {
				googleSearch: (options?: unknown) => nativeWebSearchSpy(options),
			},
		}),
}));

vi.mock("ai-sdk-provider-codex-cli", () => ({
	createCodexExec: (config: unknown) => {
		codexExecFactorySpy(config);
		return (modelId: string) => codexExecSpy(modelId);
	},
}));

vi.mock("ai-sdk-provider-claude-code", () => ({
	createClaudeCode: (config: unknown) => {
		claudeCodeFactorySpy(config);
		return (modelId: string) => claudeCodeSpy(modelId);
	},
}));

async function* makeStreamParts(parts: unknown[]) {
	for (const part of parts) {
		yield part;
	}
}

async function* makeFailingStreamParts(error: unknown, parts: unknown[] = []) {
	for (const part of parts) {
		yield part;
	}
	throw error;
}

async function collect(
	iterable: AsyncIterable<AgentModelEvent>,
): Promise<AgentModelEvent[]> {
	const events: AgentModelEvent[] = [];
	for await (const event of iterable) {
		events.push(event);
	}
	return events;
}

function mockSuccessfulStream(): void {
	streamTextSpy.mockReturnValue({
		fullStream: makeStreamParts([
			{ type: "finish", usage: { inputTokens: 1, outputTokens: 1 } },
		]),
	});
}

function createTelemetryMock(): {
	telemetry: ITelemetryService;
	capture: ReturnType<typeof vi.fn>;
} {
	const capture = vi.fn();
	return {
		capture,
		telemetry: { capture } as unknown as ITelemetryService,
	};
}

const baseMessages: AgentMessage[] = [
	{
		id: "user_1",
		role: "user",
		content: [{ type: "text", text: "Hello" }],
		createdAt: Date.now(),
	},
];

function generatedImageEvent(mediaType: string, data: string) {
	return expect.objectContaining({
		type: "media",
		media: expect.objectContaining({
			id: expect.any(String),
			modality: "image",
			mediaType,
			source: { type: "base64", data },
		}),
	});
}

async function captureReasoningOptions({
	providerId,
	options,
	defaults,
}: {
	providerId: "ab-code" | "openrouter";
	options: Record<string, unknown>;
	defaults?: GatewayModelHandleOptions;
}): Promise<unknown> {
	mockSuccessfulStream();
	const isAbCode = providerId === "ab-code";
	const modelId = isAbCode ? "anthropic/claude-sonnet-4.6" : "openai/gpt-5.4";
	const gateway = createGateway({
		providerConfigs: [
			isAbCode
				? {
						providerId: "ab-code",
						apiKey: "ab-code-key",
						models: [
							{
								id: modelId,
								name: "Claude Sonnet 4.6",
								metadata: { family: "claude-sonnet" },
							},
						],
					}
				: {
						providerId: "openrouter",
						apiKey: "openrouter-key",
					},
		],
	});
	const model = gateway.createAgentModel({ providerId, modelId }, defaults);

	await collect(
		await model.stream({
			messages: baseMessages,
			tools: [],
			options,
		}),
	);

	const call = streamTextSpy.mock.calls.at(-1)?.[0] as
		| {
				reasoning?: unknown;
				providerOptions?: Record<string, { reasoning?: unknown }>;
		  }
		| undefined;
	return call?.reasoning ?? call?.providerOptions?.[providerId]?.reasoning;
}
