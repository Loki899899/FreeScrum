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

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function loginRequest(credentials: LoginCredentials): Promise<Token> {
  const url = `${API_URL}/api/v1/auth/login`;
  const formData = new URLSearchParams();
  formData.append("username", credentials.username);
  formData.append("password", credentials.password);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Login failed" }));
    throw new Error(error.detail || `Login failed with status ${response.status}`);
  }

  return response.json();
}

export const authApi = {
  login: (data: LoginCredentials) => loginRequest(data),

  register: (data: RegisterData) =>
    fetch(`${API_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async (res) => {
      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: "Registration failed" }));
        throw new Error(error.detail || `Registration failed with status ${res.status}`);
      }
      return res.json();
    }),

  me: () =>
    fetch(`${API_URL}/api/v1/auth/me`, {
      headers: {
        Authorization: `Bearer ${typeof window !== "undefined" ? localStorage.getItem("access_token") : ""}`,
      },
    }).then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch user`);
      }
      return res.json();
    }),
};