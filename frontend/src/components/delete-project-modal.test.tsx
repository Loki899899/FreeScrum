import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DeleteProjectModal } from './delete-project-modal';
import type { Project } from '@/types/project';

vi.mock('@/lib/project-api', () => ({
  projectApi: {
    delete: vi.fn(),
  },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    refresh: vi.fn(),
  }),
}));

const mockProject: Project = {
  id: 1,
  name: 'Test Project',
  description: 'Test Description',
  key: 'TEST',
  owner_id: 1,
  created_at: new Date().toISOString(),
};

const createTestWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('DeleteProjectModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render confirmation dialog with project name', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteProjectModal project={mockProject} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByRole('heading', { name: /delete project/i })).toBeInTheDocument();
    expect(screen.getByText(/"Test Project"/)).toBeInTheDocument();
  });

  it('should show warning about irreversible action', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteProjectModal project={mockProject} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
    expect(screen.getByText(/permanently delete all sprints/i)).toBeInTheDocument();
  });

  it('should have cancel and delete buttons', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteProjectModal project={mockProject} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete project/i })).toBeInTheDocument();
  });

  it('should call delete API when confirm is clicked', async () => {
    const { projectApi } = await import('@/lib/project-api');
    const mockDelete = projectApi.delete as ReturnType<typeof vi.fn>;
    mockDelete.mockResolvedValueOnce(undefined);

    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteProjectModal project={mockProject} onClose={onClose} />
      </Wrapper>
    );

    const deleteButton = screen.getByRole('button', { name: /delete project/i });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith(1);
    });
  });

  it('should handle project with long name', () => {
    const longNameProject: Project = {
      ...mockProject,
      name: 'This is a very long project name that might need truncation or wrapping in the UI',
    };

    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteProjectModal project={longNameProject} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByText(/"This is a very long project name/i)).toBeInTheDocument();
  });

  it('should handle project without description', () => {
    const projectWithoutDesc: Project = {
      ...mockProject,
      description: null,
    };

    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteProjectModal project={projectWithoutDesc} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByRole('heading', { name: /delete project/i })).toBeInTheDocument();
  });
});
