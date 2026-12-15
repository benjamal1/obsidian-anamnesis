# Example: ADHD-Friendly Dashboard with Focus Mode & Undo Toast

Use this example when designing or refactoring workspaces, task apps, editors, or dashboards.

## Key ADHD Patterns Demonstrated

1. **Focus Mode Toggle (`aria-pressed`):** Persists to `localStorage` and hides secondary analytics/sidebar chrome (`data-chrome="secondary"`) so users can isolate their active task list.
2. **One Clear Primary CTA:** `+ New task` is the sole filled primary button; secondary controls use subtle bordered styles.
3. **Calm Batched Notifications:** Replaces bright red unread badges with a quiet digest button (`3 updates`) that opens only when the user chooses.
4. **Forgiving Destructive Actions (Undo Toast):** Archiving or deleting a task immediately updates UI for speed, while keeping a calm 8-second **Undo** toast visible (`role="status"` / `aria-live="polite"`) before committing permanent deletion.
5. **Consistent Help Placement:** Help link sits in a fixed top-right slot across all views (WCAG 3.2.6).

```tsx
import React, { useEffect, useRef, useState } from "react";

interface Task {
  id: string;
  title: string;
  dueLabel: string;
}

const INITIAL_TASKS: Task[] = [
  { id: "1", title: "Review Q4 invoice draft", dueLabel: "Today, 3:00 PM" },
  { id: "2", title: "Send onboarding link to Maya", dueLabel: "Tomorrow" },
  { id: "3", title: "Update billing address", dueLabel: "Friday" },
];

export function CalmTaskDashboard() {
  const [focusMode, setFocusMode] = useState<boolean>(() => {
    return localStorage.getItem("adhd_focus_mode") === "true";
  });
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem("adhd_focus_mode", String(focusMode));
  }, [focusMode]);

  function handleDeleteTask(task: Task) {
    // Clear any previous timer before starting a new undo window
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }

    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    setPendingDelete(task);

    // Generous 8-second undo window for impulsive clicks
    undoTimerRef.current = window.setTimeout(() => {
      setPendingDelete(null);
      // Commit permanent delete API call here
    }, 8000);
  }

  function handleUndoDelete() {
    if (!pendingDelete) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setTasks((prev) => [pendingDelete, ...prev]);
    setPendingDelete(null);
  }

  return (
    <div
      data-focus-mode={focusMode ? "true" : "false"}
      className="min-h-screen bg-[#faf9f6] text-[#1c1f24]"
    >
      {/* Fixed height header with consistent Help placement (WCAG 3.2.6) */}
      <header className="sticky top-0 h-16 px-6 bg-white border-b flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="font-bold text-lg">FocusDesk</span>
          <button
            type="button"
            aria-pressed={focusMode}
            onClick={() => setFocusMode((prev) => !prev)}
            className="min-h-[44px] px-4 border rounded-lg text-sm font-medium"
          >
            {focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
          </button>
        </div>

        <nav aria-label="Utility navigation" className="flex items-center gap-3">
          {/* Calm batched updates button instead of pulsing red counter */}
          {!focusMode && (
            <button
              type="button"
              data-chrome="secondary"
              className="min-h-[44px] px-3 border rounded-lg text-sm"
            >
              Updates (3)
            </button>
          )}
          <a
            href="/help"
            className="min-h-[44px] px-3 inline-flex items-center underline text-sm"
          >
            Help
          </a>
        </nav>
      </header>

      <div className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Primary Task Workspace */}
        <main className={focusMode ? "md:col-span-3 max-w-2xl mx-auto w-full" : "md:col-span-2"}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Today&apos;s Priority Tasks</h1>
              <p className="text-sm text-slate-600 mt-1">
                Pick one task to start. Secondary panels can be hidden in Focus Mode.
              </p>
            </div>

            {/* Single clear Primary CTA */}
            <button
              type="button"
              className="min-h-[44px] px-5 bg-[#1d5fd6] text-white font-semibold rounded-lg"
            >
              + New task
            </button>
          </div>

          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="p-4 bg-white border rounded-lg flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold">{task.title}</p>
                  <p className="text-sm text-slate-600">Due: {task.dueLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteTask(task)}
                  className="min-h-[44px] px-4 border rounded-lg text-sm font-medium"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </main>

        {/* Secondary Sidebar hidden automatically in Focus Mode */}
        {!focusMode && (
          <aside
            data-chrome="secondary"
            aria-label="Weekly summary"
            className="p-5 bg-white border rounded-lg h-fit space-y-3"
          >
            <h2 className="font-semibold text-base">Weekly Progress</h2>
            <p className="text-sm text-slate-600">
              4 of 7 planned tasks completed this week.
            </p>
          </aside>
        )}
      </div>

      {/* Forgiving Undo Toast */}
      {pendingDelete && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1c1f24] text-white px-5 py-3 rounded-lg shadow-lg flex items-center gap-4"
        >
          <span>Removed &ldquo;{pendingDelete.title}&rdquo;.</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="min-h-[44px] px-3 underline font-semibold text-[#8ab8ff]"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
```
