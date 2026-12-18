import { Agent, Llms } from "@ab-code/sdk";

const agent = new Agent({
	providerId: "ab-code",
	modelId: Llms.AB_CODE_DEFAULT_MODEL_ID,
	apiKey: process.env.AB_CODE_API_KEY,
	maxIterations: 1,
});

agent.subscribe((event) => {
	if (event.type === "assistant-text-delta") {
		process.stdout.write(event.text);
	}
});

const result = await agent.run("Explain what an SDK is in two sentences.");
console.log(
	`\n\nDone (${result.iterations} iteration, ${result.usage.outputTokens} output tokens)`,
);
