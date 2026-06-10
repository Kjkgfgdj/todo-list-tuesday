export interface Step {
  id: string;
  name: string;
  completed: boolean;
}

export interface Task {
  id: string;
  name: string;
  completed: boolean;
  starred: boolean;
  myDay: boolean;
  dueDate: string | null; // ISO date string (YYYY-MM-DD) or null
  steps: Step[];
  createdAt: string; // ISO date string
}

export type TabName = "myday" | "important" | "planned" | "tasks";

export type PlannedFilter = "all" | "overdue" | "today" | "tomorrow" | "thisweek" | "later";
