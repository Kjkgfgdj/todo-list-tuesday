import {
    ResizablePanel,
} from "@/components/ui/resizable"

import { useState } from "react";
import {
    Circle,
    CheckCircle2,
    Star,
    Plus,
    Calendar,
    ArrowRight,
    Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useTaskStore } from "@/store";
import { formatDueDate, dueDateColor } from "@/lib/dateUtils";

export default function RightPanel() {
    const {
        tasks,
        selectedTaskId,
        selectTask,
        toggleComplete,
        toggleStar,
        renameTask,
        deleteTask,
        setDueDate,
        addStep,
        toggleStepComplete,
        renameStep,
        deleteStep,
    } = useTaskStore();

    const task = tasks.find((t) => t.id === selectedTaskId);

    const [editingName, setEditingName] = useState(false);
    const [nameValue, setNameValue] = useState("");
    const [stepInput, setStepInput] = useState("");
    const [dueDateInput, setDueDateInput] = useState("");
    const [editingStepId, setEditingStepId] = useState<string | null>(null);
    const [editingStepValue, setEditingStepValue] = useState("");

    if (!task) {
        return (
            <ResizablePanel defaultSize={25} minSize={15} collapsible>
                <div className="flex h-full items-center justify-center p-6 bg-gray-50">
                    <span className="text-muted-foreground text-sm">Click a task to view details</span>
                </div>
            </ResizablePanel>
        );
    }

    const handleRenameSave = () => {
        if (nameValue.trim()) {
            renameTask(task.id, nameValue.trim());
        }
        setEditingName(false);
    };

    const handleAddStep = () => {
        if (!stepInput.trim()) return;
        addStep(task.id, stepInput.trim());
        setStepInput("");
    };

    const handleStepRenameSave = (stepId: string) => {
        if (editingStepValue.trim()) {
            renameStep(task.id, stepId, editingStepValue.trim());
        }
        setEditingStepId(null);
    };

    const handleSetDueDate = () => {
        if (dueDateInput) {
            setDueDate(task.id, dueDateInput);
            setDueDateInput("");
        }
    };
    
    const hasSteps = task.steps.length > 0;

    return (
        <ResizablePanel defaultSize={25} minSize={15} collapsible>
            <div className="flex flex-col h-full bg-gray-50">
                <ScrollArea className="flex-1 p-4">
                    {/* Task name + complete + star */}
                    <div className="flex items-center gap-3 mb-4">
                        <button onClick={() => toggleComplete(task.id)} className="shrink-0 cursor-pointer">
                            {task.completed ? (
                                <CheckCircle2 className="h-5 w-5 text-green-600 fill-green-100 hover:text-green-700" />
                            ) : (
                                <Circle className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                            )}
                        </button>

                        <div className="flex-1 min-w-0">
                            {editingName ? (
                                <Input
                                    autoFocus
                                    className="h-8 text-sm focus-visible:ring-1 focus-visible:ring-gray-300"
                                    value={nameValue}
                                    onChange={(e) => setNameValue(e.target.value)}
                                    onBlur={handleRenameSave}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleRenameSave();
                                        if (e.key === "Escape") setEditingName(false);
                                    }}
                                />
                            ) : (
                                <span
                                    className={`text-sm font-medium cursor-pointer ${task.completed ? "line-through text-gray-400" : "text-gray-900"}`}
                                    onDoubleClick={() => {
                                        setEditingName(true);
                                        setNameValue(task.name);
                                    }}
                                >
                                    {task.name}
                                </span>
                            )}
                        </div>

                        <button onClick={() => toggleStar(task.id)} className="shrink-0 cursor-pointer">
                            <Star
                                className="h-4 w-4"
                                style={{
                                    color: task.starred ? "#eab308" : "#9ca3af",
                                    fill: task.starred ? "#eab308" : "none",
                                }}
                            />
                        </button>
                    </div>

                    <Separator className="mb-4" />

                    {/* Steps */}
                    <div className="mb-4">
                        <div className="space-y-1">
                            {task.steps.map((step) => (
                                <div key={step.id} className="flex items-center gap-2 py-1 group">
                                    <button
                                        onClick={() => toggleStepComplete(task.id, step.id)}
                                        className="shrink-0 cursor-pointer"
                                    >
                                        {step.completed ? (
                                            <CheckCircle2 className="h-4 w-4 text-green-600 fill-green-100" />
                                        ) : (
                                            <Circle className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                                        )}
                                    </button>

                                    {editingStepId === step.id ? (
                                        <Input
                                            autoFocus
                                            className="h-7 text-xs flex-1"
                                            value={editingStepValue}
                                            onChange={(e) => setEditingStepValue(e.target.value)}
                                            onBlur={() => handleStepRenameSave(step.id)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") handleStepRenameSave(step.id);
                                                if (e.key === "Escape") setEditingStepId(null);
                                            }}
                                        />
                                    ) : (
                                        <span
                                            className={`text-sm flex-1 cursor-pointer ${step.completed ? "line-through text-gray-400" : "text-gray-700"}`}
                                            onDoubleClick={() => {
                                                setEditingStepId(step.id);
                                                setEditingStepValue(step.name);
                                            }}
                                        >
                                            {step.name}
                                        </span>
                                    )}

                                    <button
                                        onClick={() => deleteStep(task.id, step.id)}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    >
                                        <Trash2 className="h-3.5 w-3.5 text-gray-400 hover:text-red-500" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Add step input */}
                        <div className="flex items-center gap-2 mt-2">
                            <Plus className="h-4 w-4 text-blue-500 shrink-0" />
                            <Input
                                placeholder={hasSteps ? "Next step" : "Add step"}
                                className="h-8 text-sm border-0 border-b border-gray-200 rounded-none focus-visible:ring-0 focus-visible:border-blue-500 text-blue-600 placeholder:text-blue-400"
                                value={stepInput}
                                onChange={(e) => setStepInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleAddStep();
                                }}
                            />
                        </div>
                    </div>

                    <Separator className="mb-4" />

                    {/* Due Date */}
                    <div className="mb-4">
                        {task.dueDate ? (
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar
                                    className="h-4 w-4"
                                    style={{ color: dueDateColor(task.dueDate) }}
                                />
                                <span
                                    className="text-sm"
                                    style={{ color: dueDateColor(task.dueDate) }}
                                >
                                    {formatDueDate(task.dueDate)}
                                </span>
                                <button
                                    onClick={() => setDueDate(task.id, null)}
                                    className="ml-auto text-xs text-gray-400 hover:text-red-500 cursor-pointer"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : null}

                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                            <input
                                type="date"
                                className="text-sm border border-gray-200 rounded-md px-2 py-1.5 flex-1 focus:outline-none focus:border-blue-500"
                                value={dueDateInput}
                                onChange={(e) => setDueDateInput(e.target.value)}
                            />
                            <button
                                onClick={handleSetDueDate}
                                className="text-xs text-blue-500 hover:text-blue-700 font-medium cursor-pointer"
                            >
                                {task.dueDate ? "Update" : "Add"}
                            </button>
                        </div>
                    </div>
                </ScrollArea>

                {/* Footer: Close arrow + Delete */}
                <Separator />
                <div className="flex items-center justify-between px-4 py-3 shrink-0">
                    <button
                        onClick={() => selectTask(null)}
                        className="text-gray-500 hover:text-gray-700 cursor-pointer p-1 rounded hover:bg-gray-200 transition-colors"
                        aria-label="Close task detail"
                    >
                        <ArrowRight className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => {
                            deleteTask(task.id);
                            selectTask(null);
                        }}
                        className="text-gray-500 hover:text-red-600 cursor-pointer p-1 rounded hover:bg-gray-200 transition-colors"
                        aria-label="Delete task"
                    >
                        <Trash2 className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </ResizablePanel>
    );
}