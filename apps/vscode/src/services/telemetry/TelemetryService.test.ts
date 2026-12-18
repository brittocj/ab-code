/**
 * Tests for the abstracted multi-provider telemetry system
 * This demonstrates the multi-provider architecture that supports dual tracking,
 * validates provider switching capabilities, and ensures NoOpTelemetryProvider functionality
 * Tests for the abstracted multi-provider telemetry system
 * This demonstrates the multi-provider architecture that supports dual tracking,
 * validates provider switching capabilities, and ensures NoOpTelemetryProvider functionality
 */

import * as assert from "assert";
import { after, before, describe, it } from "mocha";
import * as sinon from "sinon";
import { AbCodeEndpoint } from "@/config";
import { HostProvider } from "@/hosts/host-provider";
import * as otelConfigModule from "@/shared/services/config/otel-config";
import * as posthogConfigModule from "@/shared/services/config/posthog-config";
import { setVscodeHostProviderMock } from "@/test/host-provider-test-utils";
import {
	NoOpTelemetryProvider,
	TelemetryProviderFactory,
} from "./TelemetryProviderFactory";
import { type TelemetryMetadata, TelemetryService } from "./TelemetryService";
