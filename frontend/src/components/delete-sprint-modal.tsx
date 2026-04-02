"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { sprintApi } from "@/lib/project-api";
import type { Sprint } from "@/types/project";

interface DeleteSprintModalProps {
  sprint: Sprint;
  projectId: number;
  onClose: () => void;
}

export function DeleteSprintModal({ sprint, projectId, onClose }: DeleteSprintModalProps) {
  const [isOpen, setIsOpen] = useState(true);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => sprintApi.delete(projectId, sprint.id),
    onSuccess: () => {
      setIsOpen(false);
      onClose();
    },
  });

  const handleClose = (open: boolean) => {
    setIsOpen(open);
    if (!open) onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Sprint</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{sprint.name}"? This action cannot be undone and will also delete all tasks in this sprint.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete Sprint"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
