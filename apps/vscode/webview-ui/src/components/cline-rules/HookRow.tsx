import { StringRequest } from "@shared/proto/ab-code/common";
import {
	DeleteHookRequest,
	type HooksToggles,
} from "@shared/proto/ab-code/file";
import { PenIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FileServiceClient } from "@/services/grpc-client";

interface HookRowProps {
	hookName: string;
	enabled: boolean;
	absolutePath: string;
	isGlobal: boolean;
	isWindows: boolean;
	workspaceName?: string;
	onToggle: (hookName: string, newEnabled: boolean) => void;
	onDelete: (hooksToggles: HooksToggles) => void;
}
