"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  ArrowLeft,
  Calendar,
  Target,
  MoreHorizontal,
  Pencil,
  Trash2,
  LayoutGrid,
  List,
  Play,
  CheckCircle,
  X,
  UserMinus,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { projectApi, sprintApi } from "@/lib/project-api";
import type { Sprint, SprintStatus, ProjectMember } from "@/types/project";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users } from "lucide-react";
import { EditProjectModal } from "@/components/edit-project-modal";
import { EditSprintModal } from "@/components/edit-sprint-modal";
import { DeleteSprintModal } from "@/components/delete-sprint-modal";
import { DeleteProjectModal, DeleteProjectButton } from "@/components/delete-project-modal";
import { RemoveMemberModal } from "@/components/remove-member-modal";

const statusColors: Record<SprintStatus, string> = {
  planning: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  completed: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

function StyledLink({
  href,
  variant = "default",
  size = "default",
  className,
  children,
}: {
  href: string;
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {children}
    </Link>
  );
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = parseInt(id);
  const [isCreateSprintOpen, setIsCreateSprintOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [editingSprint, setEditingSprint] = useState<Sprint | null>(null);
  const [deletingSprint, setDeletingSprint] = useState<Sprint | null>(null);
  const [isDeleteProjectOpen, setIsDeleteProjectOpen] = useState(false);
  const [removingMember, setRemovingMember] = useState<ProjectMember | null>(null);
  const [newSprint, setNewSprint] = useState({
    name: "",
    goal: "",
    start_date: "",
    end_date: "",
  });
  const [newMemberUsername, setNewMemberUsername] = useState("");
  const queryClient = useQueryClient();

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectApi.get(projectId),
    enabled: !isNaN(projectId),
  });

  const { data: sprints = [], isLoading: sprintsLoading } = useQuery({
    queryKey: ["sprints", projectId],
    queryFn: () => sprintApi.list(projectId),
    enabled: !isNaN(projectId),
  });

  const { data: members = [] } = useQuery({
    queryKey: ["project-members", projectId],
    queryFn: () => projectApi.getMembers(projectId),
    enabled: !isNaN(projectId),
  });

  const createSprintMutation = useMutation({
    mutationFn: (data: { name: string; goal?: string; start_date?: string; end_date?: string }) =>
      sprintApi.create(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sprints", projectId] });
      setIsCreateSprintOpen(false);
      setNewSprint({ name: "", goal: "", start_date: "", end_date: "" });
    },
  });

  const updateSprintStatusMutation = useMutation({
    mutationFn: ({ sprintId, status }: { sprintId: number; status: string }) =>
      sprintApi.updateStatus(projectId, sprintId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sprints", projectId] });
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (username: string) => projectApi.addMember(projectId, username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-members", projectId] });
      setIsAddMemberOpen(false);
      setNewMemberUsername("");
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: number) => projectApi.removeMember(projectId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-members", projectId] });
      setRemovingMember(null);
    },
  });

  const handleCreateSprint = () => {
    createSprintMutation.mutate({
      name: newSprint.name,
      goal: newSprint.goal || undefined,
      start_date: newSprint.start_date || undefined,
      end_date: newSprint.end_date || undefined,
    });
  };

  if (isNaN(projectId)) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-destructive">Invalid project ID</p>
      </div>
    );
  }

  if (projectLoading || sprintsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-destructive">Project not found</p>
        <StyledLink href="/dashboard/projects" variant="link" className="mt-2">
          Back to Projects
        </StyledLink>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <StyledLink href="/dashboard/projects" variant="ghost" size="icon">
          <ArrowLeft className="h-4 w-4" />
        </StyledLink>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
            <Badge variant="secondary" className="font-mono">
              {project.key}
            </Badge>
          </div>
          {project.description && (
            <p className="text-muted-foreground mt-1">{project.description}</p>
          )}
        </div>
        <EditProjectModal project={project} />
        <DeleteProjectButton
          project={project}
          onClick={() => setIsDeleteProjectOpen(true)}
        />
        <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
          <DialogTrigger render={<Button variant="outline" size="sm" />}>
            <Users className="mr-2 h-4 w-4" />
            Add Member
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Team Member</DialogTitle>
              <DialogDescription>
                Enter the username of the person you want to add to this project.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter username"
                  value={newMemberUsername}
                  onChange={(e) => setNewMemberUsername(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddMemberOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => addMemberMutation.mutate(newMemberUsername)}
                disabled={!newMemberUsername || addMemberMutation.isPending}
              >
                {addMemberMutation.isPending ? "Adding..." : "Add Member"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <LayoutGrid className="mr-2 h-4 w-4" />
            Board
          </Button>
          <StyledLink href={`/dashboard/projects/${projectId}/backlog`} variant="outline" size="sm">
            <List className="mr-2 h-4 w-4" />
            Backlog
          </StyledLink>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {members.slice(0, 5).map((member) => (
              <Avatar
                key={member.id}
                className="h-8 w-8 border-2 border-background"
              >
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {member.user?.full_name?.[0] || member.user?.username?.[0] || "?"}
                </AvatarFallback>
              </Avatar>
            ))}
            {members.length > 5 && (
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs border-2 border-background">
                +{members.length - 5}
              </div>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
                  <Users className="h-4 w-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-64">
              <div className="px-2 py-1.5 text-sm font-semibold">Team Members</div>
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between px-2 py-1.5 hover:bg-muted rounded-sm cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {member.user?.full_name?.[0] || member.user?.username?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm">
                        {member.user?.full_name || member.user?.username}
                      </span>
                      <span className="text-xs text-muted-foreground capitalize">
                        {member.role}
                      </span>
                    </div>
                  </div>
                  {member.role !== "owner" && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setRemovingMember(member)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <UserMinus className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Dialog open={isCreateSprintOpen} onOpenChange={setIsCreateSprintOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" />
            Create Sprint
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Sprint</DialogTitle>
              <DialogDescription>
                Create a new sprint to organize your tasks.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="sprint-name">Sprint Name</Label>
                <Input
                  id="sprint-name"
                  placeholder="Sprint 1"
                  value={newSprint.name}
                  onChange={(e) => setNewSprint({ ...newSprint, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sprint-goal">Sprint Goal</Label>
                <Textarea
                  id="sprint-goal"
                  placeholder="What do you want to achieve in this sprint?"
                  value={newSprint.goal}
                  onChange={(e) => setNewSprint({ ...newSprint, goal: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sprint-start">Start Date</Label>
                  <Input
                    id="sprint-start"
                    type="date"
                    value={newSprint.start_date}
                    onChange={(e) => setNewSprint({ ...newSprint, start_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sprint-end">End Date</Label>
                  <Input
                    id="sprint-end"
                    type="date"
                    value={newSprint.end_date}
                    onChange={(e) => setNewSprint({ ...newSprint, end_date: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateSprintOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateSprint}
                disabled={!newSprint.name || createSprintMutation.isPending}
              >
                Create Sprint
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Sprints</h2>
        {sprints.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-1">No sprints yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first sprint to start organizing tasks
              </p>
              <Button onClick={() => setIsCreateSprintOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Sprint
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sprints.map((sprint: Sprint) => (
              <Card key={sprint.id} className="group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-base">
                        <Link
                          href={`/dashboard/projects/${projectId}/sprints/${sprint.id}`}
                          className="hover:underline"
                        >
                          {sprint.name}
                        </Link>
                      </CardTitle>
                      <Badge
                        variant="secondary"
                        className={statusColors[sprint.status]}
                      >
                        {sprint.status}
                      </Badge>
                    </div>
                      <DropdownMenu>
                      <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setEditingSprint(sprint); }}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onSelect={(e) => { e.preventDefault(); setDeletingSprint(sprint); }}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  {sprint.goal && (
                    <p className="text-sm text-muted-foreground mb-4">
                      {sprint.goal}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {sprint.start_date && sprint.end_date ? (
                        <span>
                          {new Date(sprint.start_date).toLocaleDateString()} -{" "}
                          {new Date(sprint.end_date).toLocaleDateString()}
                        </span>
                      ) : (
                        <span>No dates set</span>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <StyledLink href={`/dashboard/projects/${projectId}/sprints/${sprint.id}`} variant="outline" size="sm">
                      Open Board
                    </StyledLink>
                    {sprint.status === "planning" && (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() =>
                          updateSprintStatusMutation.mutate({
                            sprintId: sprint.id,
                            status: "active",
                          })
                        }
                        disabled={updateSprintStatusMutation.isPending}
                      >
                        <Play className="mr-1 h-3 w-3" />
                        Start
                      </Button>
                    )}
                    {sprint.status === "active" && (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() =>
                          updateSprintStatusMutation.mutate({
                            sprintId: sprint.id,
                            status: "completed",
                          })
                        }
                        disabled={updateSprintStatusMutation.isPending}
                      >
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Complete
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {editingSprint && (
          <EditSprintModal
            sprint={editingSprint}
            projectId={projectId}
            onClose={() => setEditingSprint(null)}
          />
        )}

        {deletingSprint && (
          <DeleteSprintModal
            sprint={deletingSprint}
            projectId={projectId}
            onClose={() => setDeletingSprint(null)}
          />
        )}

        {isDeleteProjectOpen && project && (
          <DeleteProjectModal
            project={project}
            onClose={() => setIsDeleteProjectOpen(false)}
          />
        )}

        {removingMember && (
          <RemoveMemberModal
            member={removingMember}
            projectId={projectId}
            onClose={() => setRemovingMember(null)}
          />
        )}
      </div>
    </div>
  );
}