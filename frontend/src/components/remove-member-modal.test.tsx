import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RemoveMemberModal } from "@/components/remove-member-modal";
import type { ProjectMember } from "@/types/project";

vi.mock("@/lib/project-api", () => ({
  projectApi: {
    removeMember: vi.fn().mockResolvedValue({}),
  },
}));

const mockMember: ProjectMember = {
  id: 1,
  project_id: 1,
  user_id: 2,
  role: "member",
  created_at: "2024-01-01T00:00:00",
  user: {
    id: 2,
    username: "testuser",
    email: "test@example.com",
    full_name: "Test User",
  },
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

describe("RemoveMemberModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders modal with member name", () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <RemoveMemberModal
          member={mockMember}
          projectId={1}
          onClose={vi.fn()}
        />
      </Wrapper>
    );

    expect(screen.getByRole("heading", { name: "Remove Member" })).toBeInTheDocument();
    expect(screen.getByText(/Test User/)).toBeInTheDocument();
    expect(screen.getByText(/They will no longer have access/)).toBeInTheDocument();
  });

  it("renders modal with username when full_name is not available", () => {
    const memberWithoutFullName: ProjectMember = {
      ...mockMember,
      user: {
        id: 2,
        username: "testuser",
        email: "test@example.com",
        full_name: null,
      },
    };

    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <RemoveMemberModal
          member={memberWithoutFullName}
          projectId={1}
          onClose={vi.fn()}
        />
      </Wrapper>
    );

    expect(screen.getByText(/testuser/)).toBeInTheDocument();
  });

  it("renders Cancel and Remove Member buttons", () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <RemoveMemberModal
          member={mockMember}
          projectId={1}
          onClose={vi.fn()}
        />
      </Wrapper>
    );

    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Member" })).toBeInTheDocument();
  });

  it("renders Cancel and Remove buttons", () => {
    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <RemoveMemberModal
          member={mockMember}
          projectId={1}
          onClose={vi.fn()}
        />
      </Wrapper>
    );

    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Member" })).toBeInTheDocument();
  });

  it("calls removeMember API when Remove Member is clicked", async () => {
    const { projectApi } = await import("@/lib/project-api");

    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <RemoveMemberModal
          member={mockMember}
          projectId={1}
          onClose={vi.fn()}
        />
      </Wrapper>
    );

    fireEvent.click(screen.getByRole("button", { name: "Remove Member" }));

    await waitFor(() => {
      expect(projectApi.removeMember).toHaveBeenCalledWith(1, 1);
    });
  });

  it("disables button and shows loading text when pending", async () => {
    const { projectApi } = await import("@/lib/project-api");
    vi.mocked(projectApi.removeMember).mockImplementation(
      () => new Promise(() => {})
    );

    const Wrapper = createTestWrapper();
    render(
      <Wrapper>
        <RemoveMemberModal
          member={mockMember}
          projectId={1}
          onClose={vi.fn()}
        />
      </Wrapper>
    );

    fireEvent.click(screen.getByRole("button", { name: "Remove Member" }));

    await waitFor(() => {
      const button = screen.getByText("Removing...");
      expect(button).toBeDisabled();
    });
  });
});
