/**
 * Tests for BannerService
 * Tests API fetching, caching, auth updates, and rate limit backoff
 */

import { afterEach, beforeEach, describe, it } from "bun:test";
import type { BannerRules } from "@shared/AbCodeBanner";
import { expect } from "chai";
import * as sinon from "sinon";
import { AbCodeEnv, Environment } from "@/config";
import type { Controller } from "@/core/controller";
import { StateManager } from "@/core/storage/StateManager";
import { HostRegistryInfo } from "@/registry";
import { AuthService } from "@/services/auth/AuthService";
import { getFeatureFlagsService } from "@/services/feature-flags";
import { mockFetchForTesting } from "@/shared/net";
import { FeatureFlag } from "@/shared/services/feature-flags/feature-flags";
import { Logger } from "@/shared/services/Logger";
import { BannerService } from "../BannerService";
