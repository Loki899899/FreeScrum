import { api } from "./api";
import {
  Project,
  Sprint,
  Task,
  CreateProjectData,
  CreateSprintData,
  CreateTaskData,
  UpdateTaskData,
} from "@/types/project";

export const projectApi = {
  list: () => api.get<Project[]>("/api/v1/projects"),

  get: (id: number) => api.get<Project>(`/api/v1/projects/${id}`),

  create: (data: CreateProjectData) =>
    api.post<Project>("/api/v1/projects", data),

  delete: (id: number) =>
    api.delete(`/api/v1/projects/${id}`),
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