/**
 * List of email domains that are considered trusted testers for AB Code.
 */
const AB_CODE_TRUSTED_TESTER_DOMAINS = ["fibilabs.tech"]

/**
 * Checks if the given email belongs to a AB Code bot user.
 * E.g. Emails ending with @ab-code.bot
 */
function isAbCodeBotUser(email: string): boolean {
	return email.endsWith("@ab-code.bot")
}

export function isAbCodeInternalTester(email: string): boolean {
	return isAbCodeBotUser(email) || AB_CODE_TRUSTED_TESTER_DOMAINS.some((d) => email.endsWith(`@${d}`))
}
