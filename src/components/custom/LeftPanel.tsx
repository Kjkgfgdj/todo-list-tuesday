import {
    ResizablePanel,
} from "@/components/ui/resizable"

import { Search, Sun, Star, Calendar, House } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button"
import { useTaskStore } from "@/store";
import { isTodayOrBefore } from "@/lib/dateUtils";
import type { TabName } from "@/types";

function SearchField() {
    const { searchQuery, setSearchQuery, tasks } = useTaskStore();
    const totalTasks = tasks.filter((t) => !t.completed).length;

    return (
        <div className="relative w-full px-4 pt-4 pb-2">
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search"
                        className="pl-10 focus-visible:ring-blue-500 bg-[#d7d9d8]"
                        aria-label="Search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                {totalTasks > 0 && (
                    <span className="text-xs text-muted-foreground bg-gray-200 rounded-full px-2 py-0.5 min-w-5 text-center shrink-0">
                        {totalTasks}
                    </span>
                )}
            </div>
        </div>
    );
}

function NavItem({
    icon: Icon,
    label,
    iconColor,
    count,
    onClick,
}: {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement> & { className?: string }>;
    label: string;
    iconColor: string;
    count: number;
    onClick: () => void;
}) {
    return (
        <div className="relative w-full">
            <Icon className="absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: iconColor }} />
            <Button
                variant="ghost"
                className="pl-15 justify-start w-full focus:bg-gray-200 m-0 rounded-none cursor-pointer"
                onClick={onClick}
            >
                <span className="flex-1 text-left">{label}</span>
                {count > 0 && (
                    <span className="text-xs text-muted-foreground bg-gray-200 rounded-full px-2 py-0.5 min-w-5 text-center">
                        {count}
                    </span>
                )}
            </Button>
        </div>
    );
}

export default function LeftPanel({
    MydayIconColor,
    ImportantIconColor,
    PlannedIconColor,
    TasksIconColor,
    changeSelectedTab,
}: {
    MydayIconColor: string;
    ImportantIconColor: string;
    PlannedIconColor: string;
    TasksIconColor: string;
    changeSelectedTab: (tabName: TabName) => void;
}) {
    const { tasks } = useTaskStore();

    const myDayCount = tasks.filter(
        (t) => !t.completed && (t.myDay || (t.dueDate && isTodayOrBefore(t.dueDate)))
    ).length;

    const importantCount = tasks.filter((t) => !t.completed && t.starred).length;

    const plannedCount = tasks.filter((t) => !t.completed && t.dueDate).length;

    const totalCount = tasks.filter((t) => !t.completed).length;

    return (
        <ResizablePanel defaultSize={25} minSize={10} className="bg-[#f0f0f0]">
            <div className="flex flex-col h-full items-start">
                <SearchField />
                <NavItem
                    icon={Sun}
                    label="My Day"
                    iconColor={MydayIconColor}
                    count={myDayCount}
                    onClick={() => changeSelectedTab("myday")}
                />
                <NavItem
                    icon={Star}
                    label="Important"
                    iconColor={ImportantIconColor}
                    count={importantCount}
                    onClick={() => changeSelectedTab("important")}
                />
                <NavItem
                    icon={Calendar}
                    label="Planned"
                    iconColor={PlannedIconColor}
                    count={plannedCount}
                    onClick={() => changeSelectedTab("planned")}
                />
                <NavItem
                    icon={House}
                    label="Tasks"
                    iconColor={TasksIconColor}
                    count={totalCount}
                    onClick={() => changeSelectedTab("tasks")}
                />
            </div>
        </ResizablePanel>
    );
}