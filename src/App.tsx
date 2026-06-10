
import {
  ResizableHandle,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

import LeftPanel from "./components/custom/LeftPanel";
import MiddlePanel from "./components/custom/middlePanel";
import RightPanel from "./components/custom/RightPanel";
import { useState } from "react";
import { TaskStoreProvider, useTaskStore } from "./store";
import type { TabName } from "./types";

function ResizableLayout() {
  const [selectedTab, setSelectedTab] = useState<TabName>("myday");
  const { selectedTaskId, setSearchQuery } = useTaskStore();

  function changeSelectedTab(tabName: TabName) {
    setSearchQuery("");
    setSelectedTab(tabName);
  }

  const iconsAndBackgroundColors = ["#6377c6", "#a665a7", "#ca5575", "#cd5853", "#338a65", "#318a85", "#707e89"];

  // One color per tab (icon tint + middle-panel background)
  const [tabColors, setTabColors] = useState<Record<TabName, string>>({
    myday: iconsAndBackgroundColors[0],
    important: iconsAndBackgroundColors[1],
    planned: iconsAndBackgroundColors[2],
    tasks: iconsAndBackgroundColors[3],
  });

  function changeSelectedTabColor(tabName: TabName, color: string) {
    setTabColors((prev) => ({ ...prev, [tabName]: color }));
  }

  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-screen">
      <LeftPanel
        MydayIconColor={tabColors.myday}
        ImportantIconColor={tabColors.important}
        PlannedIconColor={tabColors.planned}
        TasksIconColor={tabColors.tasks}
        changeSelectedTab={changeSelectedTab}
      />
      <ResizableHandle />
      <MiddlePanel
        middlePanelBackgroundColors={tabColors[selectedTab]}
        tabName={selectedTab}
        changeSelectedTabColor={changeSelectedTabColor}
        iconsAndBackgroundColors={iconsAndBackgroundColors}
      />
      {selectedTaskId && (
        <>
          <ResizableHandle />
          <RightPanel />
        </>
      )}
    </ResizablePanelGroup>
  );
}

function App() {
  return (
    <TaskStoreProvider>
      <ResizableLayout />
    </TaskStoreProvider>
  );
}

export default App;