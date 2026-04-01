import { api } from "./api";
import type { User, LoginCredentials, RegisterData, Token } from "@/types/auth";

export const authApi = {
  login: (data: LoginCredentials) =>
    api.post<Token>("/api/v1/auth/login", data),

  register: (data: RegisterData) =>
    api.post<User>("/api/v1/auth/register", data),

  me: () => api.get<User>("/api/v1/auth/me"),
};