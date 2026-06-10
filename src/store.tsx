import React, { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from "react";
import type { Task, TabName } from "./types";
import { taskApi } from "./api/taskApi";
import { todayStr } from "./lib/dateUtils";

interface TaskStoreContextType {
  tasks: Task[];
  selectedTaskId: string | null;
  selectTask: (id: string | null) => void;
  addTask: (name: string, tab: TabName) => void;
  toggleComplete: (id: string) => void;
  toggleStar: (id: string) => void;
  toggleMyDay: (id: string) => void;
  setDueDate: (id: string, date: string | null) => void;
  renameTask: (id: string, name: string) => void;
  deleteTask: (id: string) => void;
  addStep: (taskId: string, name: string) => void;
  toggleStepComplete: (taskId: string, stepId: string) => void;
  renameStep: (taskId: string, stepId: string, name: string) => void;
  deleteStep: (taskId: string, stepId: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const TaskStoreContext = createContext<TaskStoreContextType | null>(null);

export function useTaskStore(): TaskStoreContextType {
  const ctx = useContext(TaskStoreContext);
  if (!ctx) throw new Error("useTaskStore must be used within TaskStoreProvider");
  return ctx;
}

/** Helper: replace a single task in the array by id */
function replaceTask(tasks: Task[], updated: Task): Task[] {
  return tasks.map((t) => (t.id === updated.id ? updated : t));
}

export function TaskStoreProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // ── Load all tasks from the API on mount ──────────────────────────
  useEffect(() => {
    taskApi.getAll().then(setTasks).catch(console.error);
  }, []);

  // ── Debounced backend search ──────────────────────────────────────
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const q = searchQuery.trim();
      if (q) {
        taskApi.search(q).then(setTasks).catch(console.error);
      } else {
        taskApi.getAll().then(setTasks).catch(console.error);
      }
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchQuery]);

  const selectTask = useCallback((id: string | null) => setSelectedTaskId(id), []);

  // ── Task CRUD ─────────────────────────────────────────────────────

  const addTask = useCallback((name: string, tab: TabName) => {
    taskApi
      .create({
        name,
        starred: tab === "important",
        myDay: tab === "myday",
        dueDate: tab === "planned" || tab === "myday" ? todayStr() : null,
      })
      .then((created) => setTasks((prev) => [...prev, created]))
      .catch(console.error);
  }, []);

  /**
   * Optimistically toggle a boolean field on a task.
   * Flips the value immediately, calls the API, and reverts on failure.
   */
  const optimisticToggle = useCallback(
    (id: string, field: "completed" | "starred" | "myDay") => {
      setTasks((prev) => {
        const task = prev.find((t) => t.id === id);
        if (!task) return prev;
        const newValue = !task[field];
        const next = prev.map((t) => (t.id === id ? { ...t, [field]: newValue } : t));
        taskApi.update(id, { [field]: newValue }).catch((err) => {
          console.error(err);
          setTasks((p) => p.map((t) => (t.id === id ? { ...t, [field]: !newValue } : t)));
        });
        return next;
      });
    },
    []
  );

  const toggleComplete = useCallback((id: string) => optimisticToggle(id, "completed"), [optimisticToggle]);
  const toggleStar = useCallback((id: string) => optimisticToggle(id, "starred"), [optimisticToggle]);
  const toggleMyDay = useCallback((id: string) => optimisticToggle(id, "myDay"), [optimisticToggle]);

  const setDueDate = useCallback((id: string, date: string | null) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (!task) return prev;
      const oldDate = task.dueDate;
      const next = prev.map((t) => (t.id === id ? { ...t, dueDate: date } : t));
      taskApi.update(id, { dueDate: date }).catch((err) => {
        console.error(err);
        setTasks((p) => p.map((t) => (t.id === id ? { ...t, dueDate: oldDate } : t)));
      });
      return next;
    });
  }, []);

  const renameTask = useCallback((id: string, name: string) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (!task) return prev;
      const oldName = task.name;
      const next = prev.map((t) => (t.id === id ? { ...t, name } : t));
      taskApi.update(id, { name }).catch((err) => {
        console.error(err);
        setTasks((p) => p.map((t) => (t.id === id ? { ...t, name: oldName } : t)));
      });
      return next;
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const removed = prev.find((t) => t.id === id);
      const next = prev.filter((t) => t.id !== id);
      setSelectedTaskId((sel) => (sel === id ? null : sel));
      taskApi.delete(id).catch((err) => {
        console.error(err);
        // Revert: put the task back
        if (removed) setTasks((p) => [...p, removed]);
      });
      return next;
    });
  }, []);

  // ── Step CRUD ─────────────────────────────────────────────────────

  const addStep = useCallback((taskId: string, name: string) => {
    taskApi
      .addStep(taskId, name)
      .then((updatedTask) => setTasks((prev) => replaceTask(prev, updatedTask)))
      .catch(console.error);
  }, []);

  const toggleStepComplete = useCallback((taskId: string, stepId: string) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === taskId);
      if (!task) return prev;
      const step = task.steps.find((s) => s.id === stepId);
      if (!step) return prev;
      const newCompleted = !step.completed;
      // Optimistic update
      const next = prev.map((t) =>
        t.id === taskId
          ? { ...t, steps: t.steps.map((s) => (s.id === stepId ? { ...s, completed: newCompleted } : s)) }
          : t
      );
      taskApi.updateStep(taskId, stepId, { completed: newCompleted }).catch((err) => {
        console.error(err);
        setTasks((p) =>
          p.map((t) =>
            t.id === taskId
              ? { ...t, steps: t.steps.map((s) => (s.id === stepId ? { ...s, completed: !newCompleted } : s)) }
              : t
          )
        );
      });
      return next;
    });
  }, []);

  const renameStep = useCallback((taskId: string, stepId: string, name: string) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === taskId);
      if (!task) return prev;
      const step = task.steps.find((s) => s.id === stepId);
      if (!step) return prev;
      const oldName = step.name;
      const next = prev.map((t) =>
        t.id === taskId
          ? { ...t, steps: t.steps.map((s) => (s.id === stepId ? { ...s, name } : s)) }
          : t
      );
      taskApi.updateStep(taskId, stepId, { name }).catch((err) => {
        console.error(err);
        setTasks((p) =>
          p.map((t) =>
            t.id === taskId
              ? { ...t, steps: t.steps.map((s) => (s.id === stepId ? { ...s, name: oldName } : s)) }
              : t
          )
        );
      });
      return next;
    });
  }, []);

  const deleteStep = useCallback((taskId: string, stepId: string) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === taskId);
      if (!task) return prev;
      const removedStep = task.steps.find((s) => s.id === stepId);
      const next = prev.map((t) =>
        t.id === taskId ? { ...t, steps: t.steps.filter((s) => s.id !== stepId) } : t
      );
      taskApi.deleteStep(taskId, stepId).catch((err) => {
        console.error(err);
        if (removedStep) {
          setTasks((p) =>
            p.map((t) =>
              t.id === taskId ? { ...t, steps: [...t.steps, removedStep] } : t
            )
          );
        }
      });
      return next;
    });
  }, []);

  const value = useMemo<TaskStoreContextType>(
    () => ({
      tasks,
      selectedTaskId,
      selectTask,
      addTask,
      toggleComplete,
      toggleStar,
      toggleMyDay,
      setDueDate,
      renameTask,
      deleteTask,
      addStep,
      toggleStepComplete,
      renameStep,
      deleteStep,
      searchQuery,
      setSearchQuery,
    }),
    [
      tasks,
      selectedTaskId,
      selectTask,
      addTask,
      toggleComplete,
      toggleStar,
      toggleMyDay,
      setDueDate,
      renameTask,
      deleteTask,
      addStep,
      toggleStepComplete,
      renameStep,
      deleteStep,
      searchQuery,
      setSearchQuery,
    ]
  );

  return (
    <TaskStoreContext.Provider value={value}>
      {children}
    </TaskStoreContext.Provider>
  );
}
