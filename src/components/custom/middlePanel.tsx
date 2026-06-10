import {
    ResizablePanel,
} from "@/components/ui/resizable"

import React, { useState, useEffect, useRef } from "react";
import {
    Palette,
    Plus,
    Circle,
    CheckCircle2,
    Star,
    Sun,
    Calendar,
    CalendarX,
    CalendarCheck,
    CalendarClock,
    CalendarDays,
    CalendarArrowDown,
    ChevronDown,
    ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useTaskStore } from "@/store";
import { formatDueDate, dueDateColor, isTodayOrBefore, isOverdue, isToday, isTomorrow, isThisWeek, isLater } from "@/lib/dateUtils";
import type { Task, TabName, PlannedFilter } from "@/types";

/* ───── Task Row Component ───── */
function TaskRow({
    task,
    starColor,
    showMyDayBadge,
}: {
    task: Task;
    starColor: string;
    showMyDayBadge?: boolean;
}) {
    const { toggleComplete, toggleStar, renameTask, selectTask } = useTaskStore();
    const [editing, setEditing] = useState(false);
    const [editValue, setEditValue] = useState(task.name);

    const handleDoubleClick = () => {
        setEditing(true);
        setEditValue(task.name);
    };

    const handleRename = () => {
        if (editValue.trim()) {
            renameTask(task.id, editValue.trim());
        }
        setEditing(false);
    };

    const completedSteps = task.steps.filter((s) => s.completed).length;
    const totalSteps = task.steps.length;

    return (
        <div
            className="flex items-center gap-3 px-4 py-2.5 bg-white rounded-lg cursor-pointer group transition-colors hover:bg-white/90"
            onClick={() => selectTask(task.id)}
        >
            {/* Complete circle */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    toggleComplete(task.id);
                }}
                className="shrink-0 cursor-pointer"
            >
                {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-gray-500 fill-gray-200 hover:text-gray-600" />
                ) : (
                    <Circle className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                )}
            </button>

            {/* Task content */}
            <div className="flex-1 min-w-0">
                {editing ? (
                    <Input
                        autoFocus
                        className="h-7 bg-gray-100 border-0 text-gray-900 text-sm focus-visible:ring-1 focus-visible:ring-gray-300"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={handleRename}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleRename();
                            if (e.key === "Escape") setEditing(false);
                        }}
                    />
                ) : (
                    <div onDoubleClick={handleDoubleClick}>
                        <span
                            className={`text-sm text-gray-900 ${task.completed ? "line-through opacity-60" : ""}`}
                        >
                            {task.name}
                        </span>
                        {/* Badges row */}
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            {showMyDayBadge && task.myDay && (
                                <span className="flex items-center gap-1 text-xs text-gray-500">
                                    <Sun className="h-3 w-3" />
                                    My Day
                                </span>
                            )}
                            {task.dueDate && (
                                <span
                                    className="flex items-center gap-1 text-xs"
                                    style={{ color: dueDateColor(task.dueDate) }}
                                >
                                    <Calendar className="h-3 w-3" />
                                    {formatDueDate(task.dueDate)}
                                </span>
                            )}
                            {totalSteps > 0 && (
                                <span className="text-xs text-gray-500">
                                    {completedSteps}/{totalSteps} steps
                                </span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Star */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    toggleStar(task.id);
                }}
                className="shrink-0 cursor-pointer"
            >
                <Star
                    className="h-4 w-4 transition-colors"
                    style={{
                        color: task.starred ? starColor : "#9ca3af",
                        fill: task.starred ? starColor : "none",
                    }}
                />
            </button>
        </div>
    );
}

/* ───── Completed Section (collapsible) ───── */
function CompletedSection({
    tasks,
    starColor,
}: {
    tasks: Task[];
    starColor: string;
}) {
    const [open, setOpen] = useState(false);

    if (tasks.length === 0) return null;

    return (
        <div className="mt-2">
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-white/80 hover:text-white cursor-pointer"
            >
                {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                Completed ({tasks.length})
            </button>
            {open && (
                <div className="space-y-0.5">
                    {tasks.map((task) => (
                        <TaskRow key={task.id} task={task} starColor={starColor} />
                    ))}
                </div>
            )}
        </div>
    );
}

/* ───── Planned Filter Tabs ───── */
const plannedFilters: { key: PlannedFilter; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "all", label: "All Planned", Icon: Calendar },
    { key: "overdue", label: "Overdue", Icon: CalendarX },
    { key: "today", label: "Today", Icon: CalendarCheck },
    { key: "tomorrow", label: "Tomorrow", Icon: CalendarClock },
    { key: "thisweek", label: "This Week", Icon: CalendarDays },
    { key: "later", label: "Later", Icon: CalendarArrowDown },
];

function PlannedFilterBar({
    active,
    onChange,
}: {
    active: PlannedFilter;
    onChange: (f: PlannedFilter) => void;
}) {
    return (
        <div className="flex flex-wrap gap-1 px-4 pb-2">
            {plannedFilters.map(({ key, label, Icon }) => (
                <button
                    key={key}
                    onClick={() => onChange(key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
                        active === key
                            ? "bg-white/25 text-white"
                            : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
                    }`}
                >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                </button>
            ))}
        </div>
    );
}

/* ───── Constants ───── */

/** Slightly darker shade of each theme color, used for input backgrounds */
const INPUT_BG_MAP: Record<string, string> = {
    "#6377c6": "#5466af",
    "#a665a7": "#905592",
    "#ca5575": "#b14563",
    "#cd5853": "#b24843",
    "#338a65": "#267855",
    "#318a85": "#207671",
    "#707e89": "#5f6c76",
};

const TAB_LABELS: Record<string, string> = {
    myday: "My Day",
    important: "Important",
    planned: "Planned",
    tasks: "Tasks",
};

/* ───── Main Middle Panel ───── */
export default function MiddlePanel({
    middlePanelBackgroundColors,
    tabName,
    changeSelectedTabColor,
    iconsAndBackgroundColors,
}: {
    middlePanelBackgroundColors: string;
    tabName: string;
    changeSelectedTabColor: (tabName: TabName, color: string) => void;
    iconsAndBackgroundColors: string[];
}) {
    const inputBgColor = INPUT_BG_MAP[middlePanelBackgroundColors] ?? middlePanelBackgroundColors;

    const [currentDate, setCurrentDate] = useState(new Date());
    const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(currentDate);
    const day = new Intl.DateTimeFormat("en-GB", { day: "numeric" }).format(currentDate);
    const month = new Intl.DateTimeFormat("en-GB", { month: "long" }).format(currentDate);
    const formattedDate = `${weekday}, ${day} ${month}`;

    const [showThemePicker, setShowThemePicker] = useState(false);
    const themePickerRef = useRef<HTMLDivElement>(null);
    const [taskInput, setTaskInput] = useState("");
    const [plannedFilter, setPlannedFilter] = useState<PlannedFilter>("all");

    const { tasks, addTask, searchQuery } = useTaskStore();

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            if (now.getDate() !== currentDate.getDate()) {
                setCurrentDate(now);
            }
        }, 60000);
        return () => clearInterval(timer);
    }, [currentDate]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (themePickerRef.current && !themePickerRef.current.contains(event.target as Node)) {
                setShowThemePicker(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    /* ─── Filter tasks based on current tab ─── */
    const { active, completed } = (() => {
        // When searching, show ALL matching tasks (backend already filtered by query)
        if (searchQuery.trim()) {
            return {
                active: tasks.filter((t) => !t.completed),
                completed: tasks.filter((t) => t.completed),
            };
        }

        switch (tabName) {
            case "myday": {
                const myDayTasks = tasks.filter(
                    (t) => t.myDay || (t.dueDate && isTodayOrBefore(t.dueDate))
                );
                return {
                    active: myDayTasks.filter((t) => !t.completed),
                    completed: myDayTasks.filter((t) => t.completed),
                };
            }
            case "important": {
                const importantTasks = tasks.filter((t) => t.starred && !t.completed);
                return { active: importantTasks, completed: [] };
            }
            case "planned": {
                const withDueDate = tasks.filter((t) => t.dueDate && !t.completed);
                const filterFns: Record<PlannedFilter, (t: Task) => boolean> = {
                    all: () => true,
                    overdue: (t) => !!t.dueDate && isOverdue(t.dueDate),
                    today: (t) => !!t.dueDate && isToday(t.dueDate),
                    tomorrow: (t) => !!t.dueDate && isTomorrow(t.dueDate),
                    thisweek: (t) => !!t.dueDate && isThisWeek(t.dueDate),
                    later: (t) => !!t.dueDate && isLater(t.dueDate),
                };
                return { active: withDueDate.filter(filterFns[plannedFilter]), completed: [] };
            }
            case "tasks":
            default: {
                return {
                    active: tasks.filter((t) => !t.completed),
                    completed: tasks.filter((t) => t.completed),
                };
            }
        }
    })();

    const handleAddTask = () => {
        if (!taskInput.trim()) return;
        addTask(taskInput.trim(), tabName as TabName);
        setTaskInput("");
    };

    return (
        <ResizablePanel defaultSize={50} minSize={15} style={{ backgroundColor: middlePanelBackgroundColors }}>
            <div className="flex flex-col h-full w-full">
                {/* Header */}
                <div className="flex items-start justify-between w-full px-6 pt-6 shrink-0">
                    <div className="text-white">
                        <div className="text-lg font-semibold">{TAB_LABELS[tabName]}</div>
                        {tabName === "myday" && (
                            <div className="text-sm text-neutral-100">{formattedDate}</div>
                        )}
                    </div>

                    <div className="relative" ref={themePickerRef}>
                        <button
                            onClick={() => setShowThemePicker(!showThemePicker)}
                            className="text-white/80 hover:text-white transition-colors p-1.5 rounded-md hover:bg-white/10 cursor-pointer"
                            aria-label="Change theme"
                        >
                            <Palette className="h-5 w-5" />
                        </button>

                        {showThemePicker && (
                            <div className="absolute right-0 mt-2 bg-white rounded-lg shadow-lg p-3 z-50 flex gap-2">
                                {iconsAndBackgroundColors.map((color) => (
                                    <button
                                        key={color}
                                        onClick={() => {
                                            changeSelectedTabColor(tabName as TabName, color);
                                            setShowThemePicker(false);
                                        }}
                                        className="w-7 h-7 rounded-full cursor-pointer transition-transform hover:scale-110 border-2"
                                        style={{
                                            backgroundColor: color,
                                            borderColor:
                                                middlePanelBackgroundColors === color ? "white" : color,
                                            boxShadow:
                                                middlePanelBackgroundColors === color
                                                    ? `0 0 0 2px ${color}`
                                                    : "none",
                                        }}
                                        aria-label={`Select color ${color}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Planned filter tabs */}
                {tabName === "planned" && (
                    <div className="mt-3">
                        <PlannedFilterBar active={plannedFilter} onChange={setPlannedFilter} />
                    </div>
                )}

                {/* Task list */}
                <ScrollArea className="flex-1 px-2 mt-2">
                    <div className="space-y-0.5">
                        {active.map((task) => (
                            <TaskRow
                                key={task.id}
                                task={task}
                                starColor={inputBgColor}
                                showMyDayBadge={tabName === "important"}
                            />
                        ))}
                    </div>

                    {/* Completed section */}
                    {(tabName === "myday" || tabName === "tasks") && completed.length > 0 && (
                        <>
                            <Separator className="bg-white/20 my-2" />
                            <CompletedSection
                                tasks={completed}
                                starColor={inputBgColor}
                            />
                        </>
                    )}
                </ScrollArea>

                {/* Add task bar (always at bottom) */}
                <div className="w-full px-6 pb-6 pt-3 shrink-0">
                    <div className="relative w-full">
                        {taskInput ? (
                            <Circle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
                        ) : (
                            <Plus className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
                        )}
                        <Input
                            placeholder="Add a Task"
                            className="pl-10 w-full text-white border-0 placeholder:text-white/70 focus-visible:ring-0"
                            style={{ backgroundColor: inputBgColor }}
                            value={taskInput}
                            onChange={(e) => setTaskInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleAddTask();
                            }}
                        />
                    </div>
                </div>
            </div>
        </ResizablePanel>
    );
}