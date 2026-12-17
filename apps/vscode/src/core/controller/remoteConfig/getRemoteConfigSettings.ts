import type { Controller } from "@/sdk";
import {
	type Empty,
	RemoteConfigSettingsResponse,
} from "@/shared/proto/index.ab-code";
import { getAllRemoteConfigSettings } from "./settings";

export async function getRemoteConfigSettings(
	controller: Controller,
	_request: Empty,
): Promise<RemoteConfigSettingsResponse> {
	await controller.waitForInitialRemoteConfig();
	return RemoteConfigSettingsResponse.create({
		settings: getAllRemoteConfigSettings(controller),
	});
}
	_request: Empty,
): Promise<RemoteConfigSettingsResponse> {
	await controller.waitForInitialRemoteConfig();
	return RemoteConfigSettingsResponse.create({
		settings: getAllRemoteConfigSettings(controller),
	});
}
