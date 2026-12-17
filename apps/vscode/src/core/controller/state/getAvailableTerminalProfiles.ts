import * as proto from "@/shared/proto";
import { getAvailableTerminalProfiles as getTerminalProfilesFromShell } from "../../../utils/shell";
import type { Controller } from "../index";

export async function getAvailableTerminalProfiles(
	_controller: Controller,
	_request: proto.ab-code.EmptyRequest,
): Promise<proto.ab-code.TerminalProfiles> {
	const profiles = getTerminalProfilesFromShell()

	return proto.ab-code.TerminalProfiles.create({
		profiles: profiles.map((profile) => ({
			id: profile.id,
			name: profile.name,
			path: profile.path || "",
			description: profile.description || "",
		})),
	})
}
