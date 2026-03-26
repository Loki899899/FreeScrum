import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginPage from './page';
import { useAuthStore } from '@/stores/auth-store';

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		push: vi.fn(),
	}),
}));

vi.mock('@/stores/auth-store', () => ({
	useAuthStore: vi.fn(),
}));

const mockLogin = vi.fn();
const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;

describe('LoginPage', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseAuthStore.mockReturnValue({
			login: mockLogin,
			isLoading: false,
			error: null,
			clearError: vi.fn(),
		});
	});

	it('should render login form', () => {
		render(<LoginPage />);

		expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
		expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
	});

	it('should show validation errors for empty fields', async () => {
		render(<LoginPage />);

		const submitButton = screen.getByRole('button', { name: /sign in/i });
		fireEvent.click(submitButton);

		await waitFor(() => {
			expect(screen.getByText(/username is required/i)).toBeInTheDocument();
			expect(screen.getByText(/password is required/i)).toBeInTheDocument();
		});
	});

	it('should call login on submit', async () => {
		mockLogin.mockResolvedValueOnce(undefined);
		render(<LoginPage />);

		fireEvent.input(screen.getByLabelText(/username/i), {
			target: { value: 'testuser' },
		});
		fireEvent.input(screen.getByLabelText(/password/i), {
			target: { value: 'password123' },
		});

		const submitButton = screen.getByRole('button', { name: /sign in/i });
		fireEvent.click(submitButton);

		await waitFor(() => {
			expect(mockLogin).toHaveBeenCalledWith({
				username: 'testuser',
				password: 'password123',
			});
		});
	});

	it('should show error message on login failure', async () => {
		mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'));
		mockUseAuthStore.mockReturnValue({
			login: mockLogin,
			isLoading: false,
			error: null,
			clearError: vi.fn(),
		});

		render(<LoginPage />);

		fireEvent.input(screen.getByLabelText(/username/i), {
			target: { value: 'testuser' },
		});
		fireEvent.input(screen.getByLabelText(/password/i), {
			target: { value: 'wrongpassword' },
		});

		const submitButton = screen.getByRole('button', { name: /sign in/i });
		fireEvent.click(submitButton);

		await waitFor(() => {
			expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
		});
	});

	it('should show loading state when submitting', () => {
		mockUseAuthStore.mockReturnValue({
			login: mockLogin,
			isLoading: true,
			error: null,
			clearError: vi.fn(),
		});

		render(<LoginPage />);

		expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled();
	});

	it('should have link to register page', () => {
		render(<LoginPage />);

		const registerLink = screen.getByRole('link', { name: /sign up/i });
		expect(registerLink).toHaveAttribute('href', '/register');
	});
});
