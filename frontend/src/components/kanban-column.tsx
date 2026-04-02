"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Badge } from "@/components/ui/badge";
import { SortableTaskCard } from "./sortable-task-card";
import type { Task, TaskStatus } from "@/types/project";

interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  projectId: number;
  onTaskClick: (task: Task) => void;
}

export function KanbanColumn({
  id,
  title,
  tasks,
  projectId,
  onTaskClick,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      className={`flex flex-col bg-muted/30 rounded-lg transition-colors ${
        isOver ? "bg-muted/50 ring-2 ring-primary/50" : ""
      }`}
    >
      <div className="flex items-center justify-between p-3 border-b">
        <h3 className="font-semibold text-sm">{title}</h3>
        <Badge variant="secondary" className="text-xs">
          {tasks.length}
        </Badge>
      </div>
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[200px]"
        >
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              projectId={projectId}
              onClick={() => onTaskClick(task)}
            />
          ))}
          {tasks.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No tasks
            </p>
          )}
        </div>
      </SortableContext>
    </div>
  );
}
