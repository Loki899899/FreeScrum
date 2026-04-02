"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Circle, Bug, FileText, Layers } from "lucide-react";
import type { Task, TaskType, TaskPriority } from "@/types/project";

const taskTypeIcons: Record<TaskType, React.ReactNode> = {
  task: <Circle className="h-4 w-4" />,
  bug: <Bug className="h-4 w-4" />,
  story: <FileText className="h-4 w-4" />,
  epic: <Layers className="h-4 w-4" />,
};

const priorityColors: Record<TaskPriority, string> = {
  low: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  critical: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

interface TaskCardProps {
  task: Task;
  projectId: number;
  onClick: () => void;
  isDragging?: boolean;
}

export function TaskCard({
  task,
  projectId,
  onClick,
  isDragging,
}: TaskCardProps) {
  return (
    <Card
      className={`cursor-pointer hover:shadow-md transition-shadow ${
        isDragging ? "shadow-lg rotate-2" : ""
      }`}
      onClick={onClick}
    >
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start gap-2">
          <span className="text-muted-foreground mt-0.5">
            {taskTypeIcons[task.task_type]}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm line-clamp-2">{task.title}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {projectId}-{task.id}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={`text-xs ${priorityColors[task.priority]}`}
          >
            {task.priority}
          </Badge>
          {task.story_points && (
            <Badge variant="secondary" className="text-xs">
              {task.story_points} SP
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
