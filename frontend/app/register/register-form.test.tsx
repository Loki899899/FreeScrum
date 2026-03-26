import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import RegisterPage from "./page";
import { useAuthStore } from "@/stores/auth-store";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

vi.mock("@/stores/auth-store", () => ({
  useAuthStore: vi.fn(),
}));

const mockRegister = vi.fn();
const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuthStore.mockReturnValue({
      register: mockRegister,
      isLoading: false,
      error: null,
      clearError: vi.fn(),
    });
  });

  it("should render registration form", () => {
    render(<RegisterPage />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign up/i })).toBeInTheDocument();
  });

  it("should show validation errors for empty fields", async () => {
    render(<RegisterPage />);

    const submitButton = screen.getByRole("button", { name: /sign up/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/username is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
      expect(screen.getByText(/confirm your password/i)).toBeInTheDocument();
    });
  });

  it("should validate email format", async () => {
    render(<RegisterPage />);

    // Browser validates email type, so this tests the HTML5 validation message
    const emailInput = screen.getByLabelText(/email/i);
    fireEvent.input(emailInput, {
      target: { value: "invalid-email" },
    });

    const submitButton = screen.getByRole("button", { name: /sign up/i });
    fireEvent.click(submitButton);

    // Browser shows custom validity message for email
    await waitFor(() => {
      expect(emailInput.validity.valid).toBe(false);
    });
  });

  it("should validate password match", async () => {
    render(<RegisterPage />);

    fireEvent.input(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.input(screen.getByLabelText(/username/i), {
      target: { value: "testuser" },
    });
    fireEvent.input(screen.getByLabelText(/^password/i), {
      target: { value: "password123" },
    });
    fireEvent.input(screen.getByLabelText(/confirm password/i), {
      target: { value: "differentpassword" },
    });

    const submitButton = screen.getByRole("button", { name: /sign up/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    });
  });

  it("should validate username minimum length", async () => {
    render(<RegisterPage />);

    fireEvent.input(screen.getByLabelText(/username/i), {
      target: { value: "ab" },
    });

    const submitButton = screen.getByRole("button", { name: /sign up/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/at least 3 characters/i)).toBeInTheDocument();
    });
  });

  it("should call register on valid submit", async () => {
    mockRegister.mockResolvedValueOnce(undefined);
    render(<RegisterPage />);

    fireEvent.input(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.input(screen.getByLabelText(/username/i), {
      target: { value: "testuser" },
    });
    fireEvent.input(screen.getByLabelText(/^password/i), {
      target: { value: "password123" },
    });
    fireEvent.input(screen.getByLabelText(/confirm password/i), {
      target: { value: "password123" },
    });

    const submitButton = screen.getByRole("button", { name: /sign up/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        email: "test@example.com",
        username: "testuser",
        password: "password123",
        full_name: "",
      });
    });
  });

  it("should have link to login page", () => {
    render(<RegisterPage />);

    const loginLink = screen.getByRole("link", { name: /sign in/i });
    expect(loginLink).toHaveAttribute("href", "/login");
  });
});