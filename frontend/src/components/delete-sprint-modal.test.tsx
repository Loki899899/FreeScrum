import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DeleteSprintModal } from './delete-sprint-modal';
import type { Sprint } from '@/types/project';

vi.mock('@/lib/project-api', () => ({
  sprintApi: {
    delete: vi.fn(),
  },
}));

const mockSprint: Sprint = {
  id: 1,
  project_id: 1,
  name: 'Sprint 1',
  goal: 'Complete feature X',
  start_date: '2024-01-01T00:00:00',
  end_date: '2024-01-14T00:00:00',
  status: 'planning',
  created_at: '2024-01-01T00:00:00',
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

describe('DeleteSprintModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render confirmation message with sprint name', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByRole('heading', { name: /delete sprint/i })).toBeInTheDocument();
    expect(screen.getByText(/"Sprint 1"/)).toBeInTheDocument();
  });

  it('should have delete and cancel buttons', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete sprint/i })).toBeInTheDocument();
  });

  it('should call delete API when confirm is clicked', async () => {
    const { sprintApi } = await import('@/lib/project-api');
    const mockDelete = sprintApi.delete as ReturnType<typeof vi.fn>;
    mockDelete.mockResolvedValueOnce(undefined);

    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    const deleteButton = screen.getByRole('button', { name: /delete sprint/i });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith(1, 1);
    });
  });

  it('should call onClose after successful delete', async () => {
    const { sprintApi } = await import('@/lib/project-api');
    const mockDelete = sprintApi.delete as ReturnType<typeof vi.fn>;
    mockDelete.mockResolvedValueOnce(undefined);

    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    const deleteButton = screen.getByRole('button', { name: /delete sprint/i });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('should show warning about irreversible action', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <DeleteSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
  });
});
