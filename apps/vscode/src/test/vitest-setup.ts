// Under vitest, `@abCode/core` is aliased to src/test/abCode-core-vitest-stub.ts
// (see vitest.config.ts), which holds models.json state in memory and exposes
// the stub-only `resetModelsFileState` — hence the cast below.
import * as AbCodeCore from "@ab-code/core"
import { resetRegistry } from "@ab-code/llms"
import { beforeEach } from "vitest"

const { resetModelsFileState } = AbCodeCore as typeof AbCodeCore & { resetModelsFileState(): void }

beforeEach(() => {
	resetModelsFileState()
	// The stub's syncStoredProviderRegistration mutates the real shared
	// @abCode/llms registry; reset it so registrations never leak across tests.
	resetRegistry()
})
