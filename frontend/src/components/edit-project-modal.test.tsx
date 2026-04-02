import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EditProjectModal } from './edit-project-modal';
import type { Project } from '@/types/project';

vi.mock('@/lib/project-api', () => ({
  projectApi: {
    update: vi.fn(),
  },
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

describe('EditProjectModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the edit button', () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    expect(screen.getByText('Edit Project')).toBeInTheDocument();
  });

  it('should open dialog when edit button is clicked', async () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    const editButton = screen.getByRole('button', { name: /edit project/i });
    fireEvent.click(editButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Project Name')).toBeInTheDocument();
      expect(screen.getByLabelText('Project Key')).toBeInTheDocument();
    });
  });

  it('should pre-fill form with current project data', async () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      expect((screen.getByLabelText('Project Name') as HTMLInputElement).value).toBe('Test Project');
      expect((screen.getByLabelText('Project Key') as HTMLInputElement).value).toBe('TEST');
      expect((screen.getByLabelText('Description') as HTMLTextAreaElement).value).toBe('Test Description');
    });
  });

  it('should allow editing project name', async () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      const nameInput = screen.getByLabelText('Project Name') as HTMLInputElement;
      fireEvent.change(nameInput, { target: { value: 'Updated Project' } });
      expect(nameInput.value).toBe('Updated Project');
    });
  });

  it('should allow editing project key', async () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      const keyInput = screen.getByLabelText('Project Key') as HTMLInputElement;
      fireEvent.change(keyInput, { target: { value: 'new' } });
      expect(keyInput.value).toBe('NEW');
    });
  });

  it('should allow editing description', async () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      const descInput = screen.getByLabelText('Description') as HTMLTextAreaElement;
      fireEvent.change(descInput, { target: { value: 'New Description' } });
      expect(descInput.value).toBe('New Description');
    });
  });

  it('should call update API when save is clicked', async () => {
    const { projectApi } = await import('@/lib/project-api');
    const mockUpdate = projectApi.update as ReturnType<typeof vi.fn>;
    mockUpdate.mockResolvedValueOnce(mockProject);

    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      const nameInput = screen.getByLabelText('Project Name') as HTMLInputElement;
      fireEvent.change(nameInput, { target: { value: 'Updated Name' } });
    });

    fireEvent.click(screen.getByText('Save Changes'));

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(1, {
        name: 'Updated Name',
        description: 'Test Description',
        key: 'TEST',
      });
    });
  });

  it('should close dialog after successful save', async () => {
    const { projectApi } = await import('@/lib/project-api');
    const mockUpdate = projectApi.update as ReturnType<typeof vi.fn>;
    mockUpdate.mockResolvedValueOnce(mockProject);

    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      expect(screen.getByLabelText('Project Name')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Save Changes'));

    await waitFor(() => {
      expect(screen.queryByLabelText('Project Name')).not.toBeInTheDocument();
    });
  });

  it('should show cancel button', async () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={mockProject} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      expect(screen.getByText('Cancel')).toBeInTheDocument();
    });
  });

  it('should handle project without description', async () => {
    const projectWithoutDesc: Project = {
      ...mockProject,
      description: null,
    };

    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <EditProjectModal project={projectWithoutDesc} />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('Edit Project'));

    await waitFor(() => {
      expect((screen.getByLabelText('Description') as HTMLTextAreaElement).value).toBe('');
    });
  });
});
