export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string | null;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  full_name?: string;
}

export interface AuthResponse {
  user: User;
  token: Token;
}

import { api } from "./api";

export const authApi = {
  login: (data: LoginCredentials) =>
    api.post<Token>("/api/v1/auth/login", data),

  register: (data: RegisterData) =>
    api.post<User>("/api/v1/auth/register", data),

  me: () => api.get<User>("/api/v1/auth/me"),
};