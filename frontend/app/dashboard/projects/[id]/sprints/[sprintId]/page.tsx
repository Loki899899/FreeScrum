"use client";

import { use } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { projectApi, sprintApi, taskApi } from "@/lib/project-api";
import type { Task, TaskType, TaskPriority } from "@/types/project";
import { useState } from "react";
import { TaskDetailModal } from "@/components/task-detail-modal";
import { KanbanBoard } from "@/components/kanban-board";

export default function SprintBoardPage({
  params,
}: {
  params: Promise<{ id: string; sprintId: string }>;
}) {
  const { id, sprintId } = use(params);
  const projectId = parseInt(id);
  const sprintIdNum = parseInt(sprintId);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    task_type: "task" as TaskType,
    priority: "medium" as TaskPriority,
    story_points: "",
  });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const queryClient = useQueryClient();

  const { data: sprint } = useQuery({
    queryKey: ["sprint", projectId, sprintIdNum],
    queryFn: () => sprintApi.get(projectId, sprintIdNum),
    enabled: !isNaN(projectId) && !isNaN(sprintIdNum),
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["tasks", projectId, sprintIdNum],
    queryFn: () => taskApi.list(projectId, sprintIdNum),
    enabled: !isNaN(projectId) && !isNaN(sprintIdNum),
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: {
      title: string;
      description?: string;
      task_type?: TaskType;
      priority?: TaskPriority;
      story_points?: number;
    }) => taskApi.create(projectId, { ...data, sprint_id: sprintIdNum }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId, sprintIdNum] });
      setIsCreateTaskOpen(false);
      setNewTask({ title: "", description: "", task_type: "task", priority: "medium", story_points: "" });
    },
  });

  const handleCreateTask = () => {
    createTaskMutation.mutate({
      title: newTask.title,
      description: newTask.description || undefined,
      task_type: newTask.task_type,
      priority: newTask.priority,
      story_points: newTask.story_points ? parseInt(newTask.story_points) : undefined,
    });
  };

  if (isNaN(projectId) || isNaN(sprintIdNum)) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-destructive">Invalid project or sprint ID</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => window.location.href = `/dashboard/projects/${projectId}`}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {sprint?.name || "Sprint Board"}
            </h1>
            {sprint?.goal && (
              <span className="text-muted-foreground text-sm">
                - {sprint.goal}
              </span>
            )}
          </div>
          {(sprint?.start_date || sprint?.end_date) && (
            <p className="text-sm text-muted-foreground mt-1">
              {sprint?.start_date && new Date(sprint.start_date).toLocaleDateString()}
              {sprint?.start_date && sprint?.end_date && " - "}
              {sprint?.end_date && new Date(sprint.end_date).toLocaleDateString()}
            </p>
          )}
        </div>
        <Dialog open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Task</DialogTitle>
              <DialogDescription>
                Add a new task to this sprint.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="task-title">Title</Label>
                <Input
                  id="task-title"
                  placeholder="What needs to be done?"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-description">Description</Label>
                <Textarea
                  id="task-description"
                  placeholder="Add more details..."
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={newTask.task_type}
                    onValueChange={(value) =>
                      setNewTask({ ...newTask, task_type: value as TaskType })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="task">Task</SelectItem>
                      <SelectItem value="bug">Bug</SelectItem>
                      <SelectItem value="story">Story</SelectItem>
                      <SelectItem value="epic">Epic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={newTask.priority}
                    onValueChange={(value) =>
                      setNewTask({ ...newTask, priority: value as TaskPriority })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="story-points">Story Points</Label>
                <Input
                  id="story-points"
                  type="number"
                  min="0"
                  placeholder="1, 2, 3, 5, 8..."
                  value={newTask.story_points}
                  onChange={(e) => setNewTask({ ...newTask, story_points: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateTaskOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateTask}
                disabled={!newTask.title || createTaskMutation.isPending}
              >
                Create Task
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {tasksLoading ? (
        <div className="flex items-center justify-center flex-1">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        <KanbanBoard
          projectId={projectId}
          sprintId={sprintIdNum}
          tasks={tasks}
          onTaskClick={setSelectedTask}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          projectId={projectId}
          open={!!selectedTask}
          onOpenChange={(open) => !open && setSelectedTask(null)}
        />
      )}
    </div>
  );
}