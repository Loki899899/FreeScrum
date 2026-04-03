import { api } from "./api";
import {
  Project,
  Sprint,
  Task,
  CreateProjectData,
  UpdateProjectData,
  CreateSprintData,
  CreateTaskData,
  UpdateTaskData,
} from "@/types/project";
import type { User } from "@/types/auth";

export const projectApi = {
  list: () => api.get<Project[]>("/api/v1/projects"),

  get: (id: number) => api.get<Project>(`/api/v1/projects/${id}`),

  create: (data: CreateProjectData) =>
    api.post<Project>("/api/v1/projects", data),

  update: (id: number, data: UpdateProjectData) =>
    api.put<Project>(`/api/v1/projects/${id}`, data),

  delete: (id: number) =>
    api.delete(`/api/v1/projects/${id}`),

  getMembers: (id: number) =>
    api.get<{ id: number; project_id: number; user_id: number; role: string; user: User }[]>(
      `/api/v1/projects/${id}/members`
    ),

  addMember: (id: number, username: string) =>
    api.post<{ id: number; project_id: number; user_id: number; role: string; user: User }>(
      `/api/v1/projects/${id}/members`,
      { username }
    ),

  removeMember: (id: number, memberId: number) =>
    api.delete(`/api/v1/projects/${id}/members/${memberId}`),
};

export const sprintApi = {
  list: (projectId: number) =>
    api.get<Sprint[]>(`/api/v1/projects/${projectId}/sprints`),

  get: (projectId: number, sprintId: number) =>
    api.get<Sprint>(`/api/v1/projects/${projectId}/sprints/${sprintId}`),

  create: (projectId: number, data: CreateSprintData) =>
    api.post<Sprint>(`/api/v1/projects/${projectId}/sprints`, data),

  update: (projectId: number, sprintId: number, data: CreateSprintData) =>
    api.put<Sprint>(`/api/v1/projects/${projectId}/sprints/${sprintId}`, data),

  updateStatus: (projectId: number, sprintId: number, status: string) =>
    api.put<Sprint>(`/api/v1/projects/${projectId}/sprints/${sprintId}/status`, { status }),

  delete: (projectId: number, sprintId: number) =>
    api.delete(`/api/v1/projects/${projectId}/sprints/${sprintId}`),
};

export const taskApi = {
  list: (projectId: number, sprintId?: number) => {
    const params = sprintId ? { sprint_id: sprintId.toString() } : undefined;
    return api.get<Task[]>(`/api/v1/projects/${projectId}/tasks`, { params });
  },

  get: (projectId: number, taskId: number) =>
    api.get<Task>(`/api/v1/projects/${projectId}/tasks/${taskId}`),

  create: (projectId: number, data: CreateTaskData) =>
    api.post<Task>(`/api/v1/projects/${projectId}/tasks`, data),

  update: (projectId: number, taskId: number, data: UpdateTaskData) =>
    api.put<Task>(`/api/v1/projects/${projectId}/tasks/${taskId}`, data),

  delete: (projectId: number, taskId: number) =>
    api.delete(`/api/v1/projects/${projectId}/tasks/${taskId}`),

  updateStatus: (projectId: number, taskId: number, status: string) =>
    api.put<Task>(`/api/v1/projects/${projectId}/tasks/${taskId}/status`, { status }),
};