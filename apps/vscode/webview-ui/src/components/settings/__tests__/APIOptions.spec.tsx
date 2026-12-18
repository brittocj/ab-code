import { abCodeProviderStageTitle } from "@shared/ab-code-provider-stage";
import type { ApiConfiguration } from "@shared/api";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
	ExtensionStateContextProvider,
	useExtensionState,
} from "@/context/ExtensionStateContext";
import { useAbCodePassPromo } from "@/hooks/useAbCodePassPromo";
import { useProviderListings } from "@/hooks/useProviderListings";
import ApiOptions from "../ApiOptions";
