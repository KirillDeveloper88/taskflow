'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar/Sidebar';
import { Header } from '@/components/Header/Header';
import { TaskList } from '@/components/TaskList/TaskList';
import { AddTaskForm } from '@/components/AddTaskForm/AddTaskForm';
import { UndoToast } from '@/components/UndoToast/UndoToast';
import { useTasks } from '@/hooks/useTasks';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import type { FilterState, Task, TaskStatus } from '@/types/task';

export default function HomePage() {
  const {
    tasks,
    stats,
    filter,
    setFilter,
    addTask,
    removeTask,
    restoreTask,
    toggleStatus,
    updateTask,
    setPriority,
    reorderTasks,
  } = useTasks();

  const [modalOpen, setModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [undo, setUndo] = useState<{ task: Task; index: number } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const openModal = useCallback(() => {
    // Запоминаем кнопку-инициатор до того, как autoFocus в модалке
    // переведёт фокус на поле ввода
    openerRef.current = document.activeElement as HTMLElement | null;
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    openerRef.current?.focus();
    openerRef.current = null;
  }, []);
  const focusSearch = useCallback(() => searchRef.current?.focus(), []);

  // Удаление обратимо: храним снимок, пока тост не скрылся
  const handleDelete = useCallback(
    (id: string) => {
      const snapshot = removeTask(id);
      if (snapshot) setUndo(snapshot);
    },
    [removeTask]
  );

  const handleUndo = useCallback(() => {
    if (!undo) return;
    restoreTask(undo);
    setUndo(null);
  }, [undo, restoreTask]);

  const dismissUndo = useCallback(() => setUndo(null), []);

  // Тост живёт 6 секунд, Esc закрывает его раньше
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(timer);
  }, [undo]);

  useEffect(() => {
    if (!undo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modalOpen) setUndo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, modalOpen]);

  const handleStatusChange = useCallback(
    (id: string, status: TaskStatus) => updateTask(id, { status }),
    [updateTask]
  );

  const handleStatusFilter = useCallback(
    (s: TaskStatus | 'all') => {
      setFilter((prev) => ({ ...prev, status: s }));
      setMobileMenuOpen(false);
    },
    [setFilter]
  );

  const handleFilterChange = useCallback(
    (patch: Partial<FilterState>) => setFilter((prev) => ({ ...prev, ...patch })),
    [setFilter]
  );

  const toggleMobileMenu = useCallback(() => setMobileMenuOpen((v) => !v), []);

  useKeyboardShortcuts({
    onNewTask: openModal,
    onSearchFocus: focusSearch,
    onClose: closeModal,
    isModalOpen: modalOpen,
  });

  return (
    <div className="app-shell">
      <Sidebar
        currentStatus={filter.status}
        onStatusChange={handleStatusFilter}
        stats={stats}
        mobileOpen={mobileMenuOpen}
        onMobileToggle={toggleMobileMenu}
      />

      <main className="app-main">
        <Header
          ref={searchRef}
          filter={filter}
          onFilterChange={handleFilterChange}
          onAddClick={openModal}
        />

        <TaskList
          tasks={tasks}
          onToggle={toggleStatus}
          onDelete={handleDelete}
          onUpdate={updateTask}
          onStatusChange={handleStatusChange}
          onPriorityChange={setPriority}
          onReorder={reorderTasks}
        />
      </main>

      <AddTaskForm open={modalOpen} onClose={closeModal} onSubmit={addTask} />

      <UndoToast
        open={undo !== null}
        message={undo ? `Удалено: «${undo.task.title}»` : ''}
        onUndo={handleUndo}
        onDismiss={dismissUndo}
      />
    </div>
  );
}
