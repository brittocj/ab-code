import { setAbCodeClientIdentity } from "@ab-code/shared";
import { getCliBuildInfo } from "./common";

export function registerAbCodeClientIdentity(name: string): void {
	const { version } = getCliBuildInfo();
	setAbCodeClientIdentity({
		name,
		version,
		platform: "cli",
		platformVersion: version,
	});
}
