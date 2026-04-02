import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EditSprintModal } from './edit-sprint-modal';
import type { Sprint } from '@/types/project';

vi.mock('@/lib/project-api', () => ({
  sprintApi: {
    update: vi.fn(),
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

describe('EditSprintModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render with sprint data', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByLabelText('Sprint Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Sprint Goal')).toBeInTheDocument();
  });

  it('should pre-fill form with sprint data', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    expect((screen.getByLabelText('Sprint Name') as HTMLInputElement).value).toBe('Sprint 1');
  });

  it('should call update API when save is clicked', async () => {
    const { sprintApi } = await import('@/lib/project-api');
    const mockUpdate = sprintApi.update as ReturnType<typeof vi.fn>;
    mockUpdate.mockResolvedValueOnce(mockSprint);

    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    fireEvent.change(screen.getByLabelText('Sprint Name'), { target: { value: 'Updated Sprint' } });
    fireEvent.click(screen.getByText('Save Changes'));

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(1, 1, expect.objectContaining({
        name: 'Updated Sprint',
        goal: 'Complete feature X',
      }));
    });
  });

  it('should call onClose after successful save', async () => {
    const { sprintApi } = await import('@/lib/project-api');
    const mockUpdate = sprintApi.update as ReturnType<typeof vi.fn>;
    mockUpdate.mockResolvedValueOnce(mockSprint);

    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Save Changes'));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('should have cancel button', () => {
    const onClose = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditSprintModal sprint={mockSprint} projectId={1} onClose={onClose} />
      </Wrapper>
    );

    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });
});
