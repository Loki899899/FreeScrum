"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Plus,
  GripVertical,
  Circle,
  Bug,
  FileText,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { projectApi, taskApi } from "@/lib/project-api";
import type { Task, TaskType, TaskPriority, Sprint } from "@/types/project";
import { TaskDetailModal } from "@/components/task-detail-modal";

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

export default function BacklogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = parseInt(id);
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

  const { data: sprints = [] } = useQuery({
    queryKey: ["sprints", projectId],
    queryFn: async () => {
      const data = await projectApi.list();
      return data;
    },
    enabled: !isNaN(projectId),
  });

  const { data: backlogTasks = [], isLoading } = useQuery({
    queryKey: ["backlog", projectId],
    queryFn: () => taskApi.list(projectId),
    enabled: !isNaN(projectId),
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: {
      title: string;
      description?: string;
      task_type?: TaskType;
      priority?: TaskPriority;
      story_points?: number;
    }) => taskApi.create(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["backlog", projectId] });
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

  if (isNaN(projectId)) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-destructive">Invalid project ID</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/dashboard/projects/${projectId}`} className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-muted-foreground hover:bg-muted">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Backlog</h1>
          <p className="text-muted-foreground text-sm">
            {project?.name} - Manage and prioritize your tasks
          </p>
        </div>
        <Dialog open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Backlog Task</DialogTitle>
              <DialogDescription>
                Add a new task to the backlog.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="backlog-task-title">Title</Label>
                <Input
                  id="backlog-task-title"
                  placeholder="What needs to be done?"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="backlog-task-description">Description</Label>
                <Textarea
                  id="backlog-task-description"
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
                <Label htmlFor="backlog-story-points">Story Points</Label>
                <Input
                  id="backlog-story-points"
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

      <Card>
        <CardHeader>
          <CardTitle>Product Backlog</CardTitle>
          <CardDescription>
            {backlogTasks.length} tasks in backlog
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
            </div>
          ) : backlogTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-muted-foreground mb-4">No tasks in backlog</p>
              <Button onClick={() => setIsCreateTaskOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add First Task
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead className="w-20">Type</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead className="w-24">Priority</TableHead>
                  <TableHead className="w-24">Points</TableHead>
                  <TableHead className="w-32">Sprint</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {backlogTasks.map((task: Task) => (
                  <TableRow
                    key={task.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedTask(task)}
                  >
                    <TableCell>
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        {taskTypeIcons[task.task_type]}
                        <span className="capitalize">{task.task_type}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{task.title}</span>
                      <p className="text-sm text-muted-foreground">
                        {project?.key}-{task.id}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`${priorityColors[task.priority]} border-0`}
                      >
                        {task.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {task.story_points ? (
                        <Badge variant="outline">{task.story_points}</Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {task.sprint_id ? (
                        <Badge variant="secondary">Sprint {task.sprint_id}</Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">Backlog</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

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