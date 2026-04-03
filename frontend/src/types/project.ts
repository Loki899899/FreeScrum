export interface Project {
  id: number;
  name: string;
  description: string | null;
  key: string;
  owner_id: number;
  created_at: string;
  updated_at?: string;
}

export interface ProjectMember {
  id: number;
  project_id: number;
  user_id: number;
  role: string;
  created_at?: string;
  user?: {
    id: number;
    username: string;
    email: string;
    full_name: string | null;
  };
}

export interface Sprint {
  id: number;
  project_id: number;
  name: string;
  goal: string | null;
  start_date: string | null;
  end_date: string | null;
  status: SprintStatus;
  created_at: string;
  updated_at?: string;
}

export type SprintStatus = "planning" | "active" | "completed" | "cancelled";

export interface Task {
  id: number;
  project_id: number;
  sprint_id: number | null;
  title: string;
  description: string | null;
  task_type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  story_points: number | null;
  assignee_id: number | null;
  created_at: string;
  updated_at?: string;
}

export type TaskType = "task" | "bug" | "story" | "epic";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "critical";

export interface CreateProjectData {
  name: string;
  description?: string;
  key: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string | null;
  key?: string;
}

export interface CreateSprintData {
  name: string;
  goal?: string;
  start_date?: string;
  end_date?: string;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  task_type?: TaskType;
  status?: TaskStatus;
  priority?: TaskPriority;
  story_points?: number;
  sprint_id?: number | null;
  assignee_id?: number | null;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  task_type?: TaskType;
  status?: TaskStatus;
  priority?: TaskPriority;
  story_points?: number | null;
  sprint_id?: number | null;
  assignee_id?: number | null;
}