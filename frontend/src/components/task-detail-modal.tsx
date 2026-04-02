"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Circle,
  Bug,
  FileText,
  Layers,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { taskApi, projectApi } from "@/lib/project-api";
import type { Task, TaskType, TaskStatus, TaskPriority, UpdateTaskData } from "@/types/project";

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

interface TaskDetailModalProps {
  task: Task;
  projectId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function TaskDetailModal({
  task,
  projectId,
  open,
  onOpenChange,
  onDeleted,
}: TaskDetailModalProps) {
  const queryClient = useQueryClient();
  const [editedTask, setEditedTask] = useState(task);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const { data: members = [] } = useQuery({
    queryKey: ["project-members", projectId],
    queryFn: () => projectApi.getMembers(projectId),
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateTaskData) =>
      taskApi.update(projectId, task.id, data),
    onSuccess: (updatedTask) => {
      setEditedTask(updatedTask);
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
      queryClient.invalidateQueries({ queryKey: ["backlog", projectId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskApi.delete(projectId, task.id),
    onSuccess: () => {
      onOpenChange(false);
      onDeleted?.();
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
      queryClient.invalidateQueries({ queryKey: ["backlog", projectId] });
    },
  });

  const handleChange = (field: keyof Task, value: string | number | null) => {
    setEditedTask({ ...editedTask, [field]: value });
    setHasChanges(true);
  };

  const handleSave = () => {
    const updates: UpdateTaskData = {};
    if (editedTask.title !== task.title) updates.title = editedTask.title;
    if (editedTask.description !== task.description)
      updates.description = editedTask.description ?? undefined;
    if (editedTask.task_type !== task.task_type) updates.task_type = editedTask.task_type;
    if (editedTask.status !== task.status) updates.status = editedTask.status;
    if (editedTask.priority !== task.priority) updates.priority = editedTask.priority;
    if (editedTask.story_points !== task.story_points)
      updates.story_points = editedTask.story_points;
    if (editedTask.assignee_id !== task.assignee_id)
      updates.assignee_id = editedTask.assignee_id;

    if (Object.keys(updates).length > 0) {
      updateMutation.mutate(updates);
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  const assignedMember = members.find((m) => m.user_id === editedTask.assignee_id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted">
              {taskTypeIcons[editedTask.task_type]}
            </div>
            <DialogTitle className="text-lg">{task.title}</DialogTitle>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <Button size="sm" onClick={handleSave} disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save"}
              </Button>
            )}
            {isDeleting ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Delete?</span>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Deleting..." : "Yes"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setIsDeleting(false)}>
                  No
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsDeleting(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={editedTask.title}
              onChange={(e) => handleChange("title", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Add a description..."
              className="min-h-[100px]"
              value={editedTask.description || ""}
              onChange={(e) => handleChange("description", e.target.value || null)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={editedTask.task_type}
                onValueChange={(value) => handleChange("task_type", value)}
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
              <Label>Status</Label>
              <Select
                value={editedTask.status}
                onValueChange={(value) => handleChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={editedTask.priority}
                onValueChange={(value) => handleChange("priority", value)}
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

            <div className="space-y-2">
              <Label htmlFor="story-points">Story Points</Label>
              <Input
                id="story-points"
                type="number"
                min="0"
                placeholder="1, 2, 3, 5, 8..."
                value={editedTask.story_points || ""}
                onChange={(e) =>
                  handleChange(
                    "story_points",
                    e.target.value ? parseInt(e.target.value) : null
                  )
                }
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label>Assignee</Label>
              <Select
                value={editedTask.assignee_id?.toString() || "unassigned"}
                onValueChange={(value) =>
                  handleChange("assignee_id", !value || value === "unassigned" ? null : parseInt(value))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Unassigned">
                    {assignedMember ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-xs">
                            {assignedMember.user.full_name?.[0] || assignedMember.user.username[0]}
                          </AvatarFallback>
                        </Avatar>
                        <span>{assignedMember.user.full_name || assignedMember.user.username}</span>
                      </div>
                    ) : (
                      "Unassigned"
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.user_id.toString()}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-xs">
                            {member.user.full_name?.[0] || member.user.username[0]}
                          </AvatarFallback>
                        </Avatar>
                        <span>{member.user.full_name || member.user.username}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              Task ID: {projectId}-{task.id}
            </div>
            {updateMutation.isError && (
              <div className="text-sm text-destructive">
                Failed to save changes
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
