export function isClineManagedProvider(provider: string | undefined) {
	return provider === "ab-code" || provider === "ab-code-pass"
}
