"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { projectApi } from "@/lib/project-api";
import type { Project } from "@/types/project";
import { Trash2 } from "lucide-react";

interface DeleteProjectModalProps {
  project: Project;
  onClose: () => void;
}

export function DeleteProjectModal({ project, onClose }: DeleteProjectModalProps) {
  const [isOpen, setIsOpen] = useState(true);
  const router = useRouter();

  const deleteMutation = useMutation({
    mutationFn: () => projectApi.delete(project.id),
    onSuccess: () => {
      setIsOpen(false);
      router.push("/dashboard/projects");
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
          <DialogTitle>Delete Project</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{project.name}"? This action cannot be undone and will permanently delete all sprints, tasks, and project data.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteProjectButtonProps {
  project: Project;
  trigger?: React.ReactNode;
  onClick?: () => void;
}

export function DeleteProjectButton({ project, trigger, onClick }: DeleteProjectButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="text-destructive hover:text-destructive"
      onClick={onClick}
    >
      {trigger || (
        <>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Project
        </>
      )}
    </Button>
  );
}
