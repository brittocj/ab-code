import { join } from "node:path";
import { resolveAbCodeDataDir } from "@ab-code/core";
import { getCliBuildInfo } from "../utils/common";

/**
 * The CLI log file: `AB_CODE_LOG_PATH` when set, otherwise
 * `<data dir>/logs/<cli name>.log`. The CLI logger writes here by default and
 * `ab-code doctor` reads here, so both resolve the path through this function.
 */
export function resolveCliLogPath(): string {
	return (
		process.env.AB_CODE_LOG_PATH?.trim() ||
		join(resolveAbCodeDataDir(), "logs", `${getCliBuildInfo().name}.log`)
	);
}
