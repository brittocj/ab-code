import { cn } from "@heroui/react";
import { StringRequest } from "@shared/proto/ab-code/common";
import type React from "react";
import { memo, useLayoutEffect, useRef, useState } from "react";
import { useWindowSize } from "react-use";
import { FileServiceClient } from "@/services/grpc-client";

interface ThumbnailsProps {
	images: string[];
	files: string[];
	style?: React.CSSProperties;
	setImages?: React.Dispatch<React.SetStateAction<string[]>>;
	setFiles?: React.Dispatch<React.SetStateAction<string[]>>;
	onHeightChange?: (height: number) => void;
	className?: string;
	/** The selected model has no image input: mark image thumbnails as going to be ignored. */
	imagesUnsupported?: boolean;
}
