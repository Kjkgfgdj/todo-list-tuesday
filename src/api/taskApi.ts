import axios from "axios";
import type { Task } from "../types";

const api = axios.create({ baseURL: "/api" });

// ── Global error interceptor ────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with an error status
      const { status, data } = error.response;
      console.error(`[API ${status}]`, data?.message || data || error.message);
    } else if (error.request) {
      // Request was sent but no response received (network / server down)
      console.error("[API] No response from server – is the backend running?");
    } else {
      console.error("[API]", error.message);
    }
    return Promise.reject(error);
  }
);

export const taskApi = {
  getAll: () => 
    api.get<Task[]>("/tasks").then(r => r.data),

  create: (data: { name: string; starred: boolean; myDay: boolean; dueDate: string | null }) => 
    api.post<Task>("/tasks", data).then(r => r.data),

  update: (id: string, data: Partial<Task>) => 
    api.put<Task>(`/tasks/${id}`, data).then(r => r.data),

  delete: (id: string) => 
    api.delete(`/tasks/${id}`),

  addStep: (taskId: string, name: string) => 
    api.post<Task>(`/tasks/${taskId}/steps`, { name }).then(r => r.data),

  updateStep: (taskId: string, stepId: string, data: { name?: string; completed?: boolean }) => 
    api.put<Task>(`/tasks/${taskId}/steps/${stepId}`, data).then(r => r.data),

  deleteStep: (taskId: string, stepId: string) => 
    api.delete(`/tasks/${taskId}/steps/${stepId}`),

  search: (q: string) =>
    api.get<Task[]>("/tasks/search", { params: { q } }).then(r => r.data),
};