import { describe, it, expect, beforeEach, vi } from "vitest";
import { useAuthStore } from "../stores/auth-store";

vi.mock("../lib/auth-api", () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    me: vi.fn(),
  },
}));

vi.mock("react-hook-form", () => ({
  useForm: () => ({
    register: vi.fn(),
    handleSubmit: vi.fn(),
    formState: { errors: {} },
  }),
}));

const mockAuthApi = await import("../lib/auth-api");

describe("auth-store", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("should have initial state", () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it("should login successfully", async () => {
    vi.mocked(mockAuthApi.authApi.login).mockResolvedValue({
      access_token: "test-token",
      token_type: "bearer",
    });
    vi.mocked(mockAuthApi.authApi.me).mockResolvedValue({
      id: 1,
      email: "test@example.com",
      username: "testuser",
      full_name: "Test User",
      is_active: true,
      is_superuser: false,
      created_at: "2024-01-01T00:00:00Z",
    });

    await useAuthStore.getState().login({
      username: "testuser",
      password: "password123",
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.username).toBe("testuser");
    expect(localStorage.getItem("access_token")).toBe("test-token");
  });

  it("should handle login error", async () => {
    vi.mocked(mockAuthApi.authApi.login).mockRejectedValue(
      new Error("Invalid credentials")
    );

    await expect(
      useAuthStore.getState().login({
        username: "testuser",
        password: "wrongpassword",
      })
    ).rejects.toThrow("Invalid credentials");

    const state = useAuthStore.getState();
    expect(state.error).toBe("Invalid credentials");
    expect(state.isAuthenticated).toBe(false);
  });

  it("should logout and clear state", async () => {
    localStorage.setItem("access_token", "test-token");
    useAuthStore.setState({
      user: {
        id: 1,
        email: "test@example.com",
        username: "testuser",
        full_name: "Test User",
        is_active: true,
        is_superuser: false,
        created_at: "2024-01-01T00:00:00Z",
      },
      isAuthenticated: true,
    });

    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(localStorage.getItem("access_token")).toBeNull();
  });

  it("should clear error", () => {
    useAuthStore.setState({ error: "Some error" });
    useAuthStore.getState().clearError();
    expect(useAuthStore.getState().error).toBeNull();
  });
});