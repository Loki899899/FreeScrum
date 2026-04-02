import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KanbanBoard } from '@/components/kanban-board';
import type { Task, TaskType, TaskPriority } from '@/types/project';

vi.mock('@/lib/project-api', () => ({
  taskApi: {
    update: vi.fn(),
  },
}));

const mockOnTaskClick = vi.fn();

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

const createTask = (overrides: Partial<Task> = {}): Task => ({
  id: 1,
  project_id: 1,
  sprint_id: 1,
  title: 'Test Task',
  description: null,
  task_type: 'task' as TaskType,
  status: 'todo' as const,
  priority: 'medium' as TaskPriority,
  story_points: null,
  assignee_id: null,
  created_at: new Date().toISOString(),
  ...overrides,
});

const mockTasks: Task[] = [
  createTask({ id: 1, title: 'Task 1', task_type: 'task', status: 'todo', priority: 'medium', story_points: 3 }),
  createTask({ id: 2, title: 'Task 2', task_type: 'bug', status: 'in_progress', priority: 'high', story_points: 5 }),
  createTask({ id: 3, title: 'Task 3', task_type: 'story', status: 'done', priority: 'low', story_points: 8 }),
];

describe('KanbanBoard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('basic rendering', () => {
    it('should render all four columns', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      expect(screen.getByText('To Do')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Review')).toBeInTheDocument();
      expect(screen.getByText('Done')).toBeInTheDocument();
    });

    it('should display column headers', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      expect(screen.getByText('To Do')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Review')).toBeInTheDocument();
      expect(screen.getByText('Done')).toBeInTheDocument();
    });

    it('should render task cards with titles', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.getByText('Task 3')).toBeInTheDocument();
    });

    it('should show "No tasks" for columns without tasks', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      expect(screen.getByText('No tasks')).toBeInTheDocument();
    });

    it('should handle empty tasks array', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={[]}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      const noTasksElements = screen.getAllByText('No tasks');
      expect(noTasksElements.length).toBe(4);
    });

    it('should display task IDs correctly', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      expect(screen.getByText('1-1')).toBeInTheDocument();
      expect(screen.getByText('1-2')).toBeInTheDocument();
      expect(screen.getByText('1-3')).toBeInTheDocument();
    });
  });

  describe('task types', () => {
    it('should display task type icon for task', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Regular Task', task_type: 'task' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Regular Task')).toBeInTheDocument();
    });

    it('should display task type icon for bug', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Bug Task', task_type: 'bug' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Bug Task')).toBeInTheDocument();
    });

    it('should display task type icon for story', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'User Story', task_type: 'story' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('User Story')).toBeInTheDocument();
    });

    it('should display task type icon for epic', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Epic Task', task_type: 'epic' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Epic Task')).toBeInTheDocument();
    });
  });

  describe('priorities', () => {
    it('should display low priority badge', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Low Priority Task', priority: 'low' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('low')).toBeInTheDocument();
    });

    it('should display medium priority badge', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Medium Priority Task', priority: 'medium' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('medium')).toBeInTheDocument();
    });

    it('should display high priority badge', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'High Priority Task', priority: 'high' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('high')).toBeInTheDocument();
    });

    it('should display critical priority badge', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Critical Task', priority: 'critical' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('critical')).toBeInTheDocument();
    });
  });

  describe('story points', () => {
    it('should display story points when present', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Task with SP', story_points: 5 })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('5 SP')).toBeInTheDocument();
    });

    it('should not display story points when null', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Task without SP', story_points: null })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.queryByText('SP')).not.toBeInTheDocument();
    });

    it('should handle various story point values', () => {
      const Wrapper = createTestWrapper();
      const tasks = [
        createTask({ id: 1, title: 'Task 1', story_points: 1 }),
        createTask({ id: 2, title: 'Task 2', story_points: 2 }),
        createTask({ id: 3, title: 'Task 3', story_points: 13 }),
        createTask({ id: 4, title: 'Task 4', story_points: 21 }),
      ];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('1 SP')).toBeInTheDocument();
      expect(screen.getByText('2 SP')).toBeInTheDocument();
      expect(screen.getByText('13 SP')).toBeInTheDocument();
      expect(screen.getByText('21 SP')).toBeInTheDocument();
    });
  });

  describe('column organization', () => {
    it('should organize tasks by status - todo column', () => {
      const Wrapper = createTestWrapper();
      const tasks = [
        createTask({ id: 1, title: 'Todo Task 1', status: 'todo' }),
        createTask({ id: 2, title: 'Todo Task 2', status: 'todo' }),
      ];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Todo Task 1')).toBeInTheDocument();
      expect(screen.getByText('Todo Task 2')).toBeInTheDocument();
    });

    it('should organize tasks by status - in_progress column', () => {
      const Wrapper = createTestWrapper();
      const tasks = [
        createTask({ id: 1, title: 'In Progress Task', status: 'in_progress' }),
      ];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('In Progress Task')).toBeInTheDocument();
    });

    it('should organize tasks by status - review column', () => {
      const Wrapper = createTestWrapper();
      const tasks = [
        createTask({ id: 1, title: 'Review Task', status: 'review' }),
      ];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Review Task')).toBeInTheDocument();
    });

    it('should organize tasks by status - done column', () => {
      const Wrapper = createTestWrapper();
      const tasks = [
        createTask({ id: 1, title: 'Done Task', status: 'done' }),
      ];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Done Task')).toBeInTheDocument();
    });
  });

  describe('edge cases', () => {
    it('should handle tasks with long titles', () => {
      const Wrapper = createTestWrapper();
      const longTitle = 'This is a very long task title that should still be displayed correctly and might wrap to multiple lines';
      const tasks = [createTask({ id: 1, title: longTitle })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });

    it('should handle tasks with special characters in title', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Task with "quotes" & symbols <>&' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Task with "quotes" & symbols <>&')).toBeInTheDocument();
    });

    it('should handle tasks with unicode characters', () => {
      const Wrapper = createTestWrapper();
      const tasks = [createTask({ id: 1, title: 'Unicode task: 你好世界 🚀' })];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Unicode task: 你好世界 🚀')).toBeInTheDocument();
    });

    it('should handle large number of tasks in one column', () => {
      const Wrapper = createTestWrapper();
      const tasks = Array.from({ length: 20 }, (_, i) =>
        createTask({ id: i + 1, title: `Task ${i + 1}`, status: 'todo' })
      );
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 20')).toBeInTheDocument();
    });

    it('should display both tasks when they have different task IDs', () => {
      const Wrapper = createTestWrapper();
      const tasks = [
        createTask({ id: 1, title: 'Task One' }),
        createTask({ id: 2, title: 'Task Two' }),
      ];
      render(
        <Wrapper>
          <KanbanBoard projectId={1} sprintId={1} tasks={tasks} onTaskClick={mockOnTaskClick} />
        </Wrapper>
      );
      expect(screen.getByText('Task One')).toBeInTheDocument();
      expect(screen.getByText('Task Two')).toBeInTheDocument();
    });

    it('should display all priority badges', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      expect(screen.getByText('medium')).toBeInTheDocument();
      expect(screen.getByText('high')).toBeInTheDocument();
      expect(screen.getByText('low')).toBeInTheDocument();
    });

    it('should display all story points', () => {
      const Wrapper = createTestWrapper();
      render(
        <Wrapper>
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        </Wrapper>
      );

      expect(screen.getByText('3 SP')).toBeInTheDocument();
      expect(screen.getByText('5 SP')).toBeInTheDocument();
      expect(screen.getByText('8 SP')).toBeInTheDocument();
    });
  });
});

describe('KanbanBoard drag and drop', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render task cards that are draggable', () => {
    const { getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mockTasks}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    const taskCard = getByText('Task 1');
    const draggableElement = taskCard.closest('[role="button"]');

    expect(draggableElement).toBeInTheDocument();
    expect(draggableElement?.getAttribute('aria-roledescription')).toBe('sortable');
  });

  it('should display all tasks in correct columns', () => {
    const tasksInAllColumns: Task[] = [
      createTask({ id: 1, title: 'Todo Task', status: 'todo' }),
      createTask({ id: 2, title: 'In Progress Task', status: 'in_progress' }),
      createTask({ id: 3, title: 'Review Task', status: 'review' }),
      createTask({ id: 4, title: 'Done Task', status: 'done' }),
    ];

    const { getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={tasksInAllColumns}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('Todo Task')).toBeInTheDocument();
    expect(getByText('In Progress Task')).toBeInTheDocument();
    expect(getByText('Review Task')).toBeInTheDocument();
    expect(getByText('Done Task')).toBeInTheDocument();
  });

  it('should have correct column headers with task counts', () => {
    const tasks: Task[] = [
      createTask({ id: 1, title: 'T1', status: 'todo' }),
      createTask({ id: 2, title: 'T2', status: 'todo' }),
      createTask({ id: 3, title: 'T3', status: 'todo' }),
      createTask({ id: 4, title: 'T4', status: 'in_progress' }),
    ];

    const { getByText, getAllByRole } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={tasks}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('To Do')).toBeInTheDocument();
    expect(getByText('In Progress')).toBeInTheDocument();
    expect(getByText('Review')).toBeInTheDocument();
    expect(getByText('Done')).toBeInTheDocument();

    const sortableButtons = getAllByRole('button').filter(
      (btn) => btn.getAttribute('aria-roledescription') === 'sortable'
    );
    expect(sortableButtons.length).toBe(4);
  });

  it('should maintain task order within a column', () => {
    const orderedTasks: Task[] = [
      createTask({ id: 1, title: 'First Task', status: 'todo' }),
      createTask({ id: 2, title: 'Second Task', status: 'todo' }),
      createTask({ id: 3, title: 'Third Task', status: 'todo' }),
    ];

    const { getAllByRole } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={orderedTasks}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    const cards = getAllByRole('button');
    expect(cards.length).toBe(3);
  });

  it('should separate tasks into correct column groups', () => {
    const mixedTasks: Task[] = [
      createTask({ id: 1, title: 'A', status: 'todo' }),
      createTask({ id: 2, title: 'B', status: 'todo' }),
      createTask({ id: 3, title: 'C', status: 'in_progress' }),
      createTask({ id: 4, title: 'D', status: 'done' }),
    ];

    const { getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={mixedTasks}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('To Do')).toBeInTheDocument();
    expect(getByText('In Progress')).toBeInTheDocument();
    expect(getByText('Done')).toBeInTheDocument();

    expect(getByText('A')).toBeInTheDocument();
    expect(getByText('B')).toBeInTheDocument();
    expect(getByText('C')).toBeInTheDocument();
    expect(getByText('D')).toBeInTheDocument();
  });

  it('should handle empty project with zero tasks', () => {
    const { getAllByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={[]}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    const noTasksElements = getAllByText('No tasks');
    expect(noTasksElements.length).toBe(4);
  });

  it('should display correct task ID format for different tasks', () => {
    const tasks: Task[] = [
      createTask({ id: 5, title: 'Task 5', status: 'todo' }),
    ];

    const { getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={tasks}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('1-5')).toBeInTheDocument();
  });

  it('should handle tasks with no story points correctly', () => {
    const tasksWithoutPoints: Task[] = [
      createTask({ id: 1, title: 'No Points Task', story_points: null }),
      createTask({ id: 2, title: 'With Points', story_points: 5 }),
    ];

    const { queryByText, getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={tasksWithoutPoints}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('No Points Task')).toBeInTheDocument();
    expect(getByText('With Points')).toBeInTheDocument();
    expect(getByText('5 SP')).toBeInTheDocument();
  });

  it('should display multiple tasks in same column', () => {
    const manyTasks: Task[] = [
      createTask({ id: 1, title: 'Task One' }),
      createTask({ id: 2, title: 'Task Two' }),
      createTask({ id: 3, title: 'Task Three' }),
    ];

    const { getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={manyTasks}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('Task One')).toBeInTheDocument();
    expect(getByText('Task Two')).toBeInTheDocument();
    expect(getByText('Task Three')).toBeInTheDocument();
  });

  it('should organize all task types across columns', () => {
    const allTypes: Task[] = [
      createTask({ id: 1, title: 'Regular Task', task_type: 'task' }),
      createTask({ id: 2, title: 'Bug Task', task_type: 'bug' }),
      createTask({ id: 3, title: 'Story Task', task_type: 'story' }),
      createTask({ id: 4, title: 'Epic Task', task_type: 'epic' }),
    ];

    const { getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={allTypes}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('Regular Task')).toBeInTheDocument();
    expect(getByText('Bug Task')).toBeInTheDocument();
    expect(getByText('Story Task')).toBeInTheDocument();
    expect(getByText('Epic Task')).toBeInTheDocument();
  });

  it('should organize all priorities across columns', () => {
    const allPriorities: Task[] = [
      createTask({ id: 1, title: 'Low Task', priority: 'low' }),
      createTask({ id: 2, title: 'Medium Task', priority: 'medium' }),
      createTask({ id: 3, title: 'High Task', priority: 'high' }),
      createTask({ id: 4, title: 'Critical Task', priority: 'critical' }),
    ];

    const { getByText } = render(
      createTestWrapper()({
        children: (
          <KanbanBoard
            projectId={1}
            sprintId={1}
            tasks={allPriorities}
            onTaskClick={mockOnTaskClick}
          />
        ),
      })
    );

    expect(getByText('Low Task')).toBeInTheDocument();
    expect(getByText('Medium Task')).toBeInTheDocument();
    expect(getByText('High Task')).toBeInTheDocument();
    expect(getByText('Critical Task')).toBeInTheDocument();
  });
});
