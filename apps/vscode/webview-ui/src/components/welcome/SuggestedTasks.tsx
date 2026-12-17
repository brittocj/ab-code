import { NewTaskRequest } from "@shared/proto/ab-code/task";
import type React from "react";
import { TaskServiceClient } from "@/services/grpc-client";
import QuickWinCard from "./QuickWinCard";
import { type QuickWinTask, quickWinTasks } from "./quickWinTasks";
