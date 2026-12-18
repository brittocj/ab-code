/**
 * Fallback default model for the AB Code provider. The `ab-code` provider manifest
 * in `@ab-code/llms` prefers the first entry of the AB Code recommended-models list
 * and falls back to this id when that list is empty.
 */
export const AB_CODE_DEFAULT_MODEL_ID = "anthropic/claude-sonnet-5.5";

/**
 * The same default model expressed in Anthropic's first-party id format.
 *
 * Gateways (AB Code, OpenRouter) address Anthropic models with a namespaced,
 * dotted id (`anthropic/claude-sonnet-5.5`); Anthropic's own API uses a bare,
 * dash-separated id (`claude-sonnet-5-5`). Derive it from
 * {@link AB_CODE_DEFAULT_MODEL_ID} so the two can never drift apart.
 */
export const ANTHROPIC_DEFAULT_MODEL_ID = AB_CODE_DEFAULT_MODEL_ID.replace(
	/^anthropic\//,
	"",
).replaceAll(".", "-");
