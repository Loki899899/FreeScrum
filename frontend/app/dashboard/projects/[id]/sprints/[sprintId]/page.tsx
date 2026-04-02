"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Plus,
  Circle,
  Bug,
  FileText,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import type { Task, TaskStatus, TaskType, TaskPriority } from "@/types/project";
import { useState } from "react";
import { TaskDetailModal } from "@/components/task-detail-modal";

const columns: { id: TaskStatus; title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" },
];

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

function TaskCard({
  task,
  projectId,
  onClick,
}: {
  task: Task;
  projectId: number;
  onClick: () => void;
}) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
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
          <Badge variant="outline" className={`text-xs ${priorityColors[task.priority]}`}>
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

  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectApi.get(projectId),
    enabled: !isNaN(projectId),
  });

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

  const tasksByStatus = columns.reduce((acc, col) => {
    acc[col.id] = tasks.filter((task: Task) => task.status === col.id);
    return acc;
  }, {} as Record<TaskStatus, Task[]>);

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
        <div className="grid grid-cols-4 gap-4 flex-1 min-h-0">
          {columns.map((column) => (
            <div key={column.id} className="flex flex-col bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between p-3 border-b">
                <h3 className="font-semibold text-sm">{column.title}</h3>
                <Badge variant="secondary" className="text-xs">
                  {tasksByStatus[column.id]?.length || 0}
                </Badge>
              </div>
              <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                {tasksByStatus[column.id]?.map((task: Task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    projectId={projectId}
                    onClick={() => setSelectedTask(task)}
                  />
                ))}
                {tasksByStatus[column.id]?.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No tasks
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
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