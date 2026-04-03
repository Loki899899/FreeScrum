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
import { projectApi } from "@/lib/project-api";
import type { ProjectMember } from "@/types/project";

interface RemoveMemberModalProps {
  member: ProjectMember;
  projectId: number;
  onClose: () => void;
}

export function RemoveMemberModal({ member, projectId, onClose }: RemoveMemberModalProps) {
  const [isOpen, setIsOpen] = useState(true);
  const queryClient = useQueryClient();

  const removeMutation = useMutation({
    mutationFn: () => projectApi.removeMember(projectId, member.id),
    onSuccess: () => {
      setIsOpen(false);
      onClose();
    },
  });

  const handleClose = (open: boolean) => {
    setIsOpen(open);
    if (!open) onClose();
  };

  const memberName = member.user?.full_name || member.user?.username || `User ${member.user_id}`;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove Member</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove {memberName} from this project? They will no longer have access to this project and its tasks.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => removeMutation.mutate()}
            disabled={removeMutation.isPending}
          >
            {removeMutation.isPending ? "Removing..." : "Remove Member"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
