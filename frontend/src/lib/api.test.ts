import { describe, it, expect, vi, beforeEach } from "vitest";
import { api, ApiError } from "../lib/api";

global.fetch = vi.fn();

describe("api", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe("GET", () => {
    it("should make GET request and return data", async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ id: 1, name: "Test" }),
      } as Response);

      const result = await api.get<{ id: number; name: string }>("/api/test");

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:8000/api/test",
        expect.objectContaining({
          method: "GET",
        })
      );
      expect(result).toEqual({ id: 1, name: "Test" });
    });

    it("should include auth token from localStorage", async () => {
      localStorage.setItem("access_token", "test-token");
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({}),
      } as Response);

      await api.get("/api/test");

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:8000/api/test",
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer test-token",
          }),
        })
      );
    });

    it("should throw ApiError on failed request", async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ detail: "Unauthorized" }),
      } as Response);

      await expect(api.get("/api/test")).rejects.toThrow(ApiError);
    });

    it("should handle query params", async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([]),
      } as Response);

      await api.get("/api/test", { params: { page: "1", limit: "10" } });

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:8000/api/test?page=1&limit=10",
        expect.any(Object)
      );
    });
  });

  describe("POST", () => {
    it("should make POST request with body", async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ id: 1 }),
      } as Response);

      const result = await api.post<{ id: number }>("/api/test", { name: "test" });

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:8000/api/test",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ name: "test" }),
        })
      );
      expect(result).toEqual({ id: 1 });
    });
  });

  describe("PUT", () => {
    it("should make PUT request with body", async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ id: 1, name: "updated" }),
      } as Response);

      const result = await api.put<{ id: number; name: string }>("/api/test/1", {
        name: "updated",
      });

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:8000/api/test/1",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({ name: "updated" }),
        })
      );
    });
  });

  describe("DELETE", () => {
    it("should make DELETE request", async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as Response);

      const result = await api.delete("/api/test/1");

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:8000/api/test/1",
        expect.objectContaining({
          method: "DELETE",
        })
      );
      expect(result).toEqual({});
    });
  });

  describe("ApiError", () => {
    it("should have correct name and status", () => {
      const error = new ApiError(401, "Unauthorized");
      expect(error.name).toBe("ApiError");
      expect(error.status).toBe(401);
      expect(error.message).toBe("Unauthorized");
    });
  });
});