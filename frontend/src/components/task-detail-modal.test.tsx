import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TaskDetailModal } from './task-detail-modal';
import type { Task, TaskType, TaskStatus, TaskPriority } from '@/types/project';

vi.mock('@/lib/project-api', () => ({
  projectApi: {
    getMembers: vi.fn().mockResolvedValue([]),
  },
  taskApi: {
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockTask: Task = {
  id: 1,
  title: 'Test Task',
  description: 'Test description',
  task_type: 'task' as TaskType,
  status: 'todo' as TaskStatus,
  priority: 'medium' as TaskPriority,
  project_id: 1,
  story_points: 3,
  assignee_id: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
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

describe('TaskDetailModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render task details in modal', () => {
    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={mockTask}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    expect(screen.getByRole('heading', { name: 'Test Task' })).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toHaveValue('Test Task');
    expect(screen.getByLabelText(/description/i)).toHaveValue('Test description');
  });

  it('should render task type and status selectors', () => {
    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={mockTask}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    expect(screen.getByText('Type')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Priority')).toBeInTheDocument();
  });

  it('should have buttons in the modal', () => {
    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={mockTask}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('should update task when changes are made', async () => {
    const { taskApi } = await import('@/lib/project-api');
    const mockUpdate = taskApi.update as ReturnType<typeof vi.fn>;
    mockUpdate.mockResolvedValueOnce({ ...mockTask, title: 'Updated Task' });

    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={mockTask}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    const titleInput = screen.getByLabelText(/title/i);
    fireEvent.change(titleInput, { target: { value: 'Updated Task' } });

    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(1, 1, { title: 'Updated Task' });
    });
  });

  it('should display task ID', () => {
    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={mockTask}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    expect(screen.getByText(/task id: 1-1/i)).toBeInTheDocument();
  });

  it('should handle task without description', () => {
    const taskWithoutDesc = { ...mockTask, description: null };
    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={taskWithoutDesc}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    expect(screen.getByRole('heading', { name: 'Test Task' })).toBeInTheDocument();
  });

  it('should handle task with assignee', () => {
    const taskWithAssignee = { ...mockTask, assignee_id: 1 };
    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={taskWithAssignee}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    expect(screen.getByText('Assignee')).toBeInTheDocument();
  });

  it('should show story points field', () => {
    const onOpenChange = vi.fn();
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <TaskDetailModal
          task={mockTask}
          projectId={1}
          open={true}
          onOpenChange={onOpenChange}
        />
      </Wrapper>
    );

    expect(screen.getByLabelText(/story points/i)).toHaveValue(3);
  });
});