'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Task, TaskPriority, TaskStatus, FilterState } from '@/types/task';

const STORAGE_KEY = 'taskflow-tasks';

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Разработать дизайн главной страницы',
    description: 'Создать макет в Figma с учётом мобильной версии',
    priority: 'high',
    status: 'in-progress',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    tags: ['дизайн', 'UI'],
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Настроить CI/CD',
    description: 'GitHub Actions + деплой на Vercel',
    priority: 'medium',
    status: 'todo',
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
    tags: ['devops'],
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Написать unit-тесты',
    priority: 'low',
    status: 'done',
    tags: ['тесты'],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    completedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Встреча с командой',
    description: 'Обсудить roadmap на Q1',
    priority: 'medium',
    status: 'todo',
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    tags: ['встреча'],
    createdAt: new Date().toISOString(),
  },
];

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function loadTasks(): Task[] {
  if (typeof window === 'undefined') return INITIAL_TASKS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Task[]) : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

/**
 * Синхронизация между вкладками: сравниваем строки, чтобы отличать
 * собственные записи (их уже применили к состоянию) от чужих.
 */
function parseTasks(raw: string | null): Task[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Task[]) : null;
  } catch {
    return null;
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<FilterState>({
    status: 'all',
    priority: 'all',
    search: '',
  });
  // Актуальный список для операций, которым нужен доступ вне updater-а.
  // Записываем в эффекте, а не во время рендера — так безопаснее при
  // конкурентном рендеринге.
  const tasksRef = useRef<Task[]>(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  // Загрузка только на клиенте
  useEffect(() => {
    setTasks(loadTasks());
    setHydrated(true);
  }, []);

  // Сохранение — только после гидратации, чтобы не затереть данные пустым массивом
  useEffect(() => {
    if (!hydrated) return;
    const raw = JSON.stringify(tasks);
    try {
      localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      // квота/приватный режим — молча пропускаем
    }
  }, [tasks, hydrated]);

  // Изменения из другой вкладки — подхватываем, иначе вкладки затирают друг друга
  useEffect(() => {
    if (!hydrated) return;

    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || e.newValue === null) return;
      const next = parseTasks(e.newValue);
      if (!next) return;
      // Не перезаписываем состояние, если содержимое уже такое же
      setTasks((prev) =>
        JSON.stringify(prev) === e.newValue ? prev : next
      );
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [hydrated]);

  const addTask = useCallback(
    (data: Omit<Task, 'id' | 'createdAt' | 'status'>) => {
      const newTask: Task = {
        ...data,
        id: createId(),
        status: 'todo',
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
    },
    []
  );

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /**
   * Удаление с возможностью отмены: запоминаем задачу и её позицию.
   * Возвращает снимок для restoreTask.
   */
  const removeTask = useCallback((id: string) => {
    const current = tasksRef.current;
    const index = current.findIndex((t) => t.id === id);
    if (index === -1) return null;
    const snapshot = { task: current[index], index };
    setTasks((prev) => prev.filter((t) => t.id !== id));
    return snapshot;
  }, []);

  const restoreTask = useCallback(
    (snapshot: { task: Task; index: number }) => {
      setTasks((prev) => {
        // Не дублируем, если задачу уже вернули
        if (prev.some((t) => t.id === snapshot.task.id)) return prev;
        const index = Math.min(snapshot.index, prev.length);
        return [
          ...prev.slice(0, index),
          snapshot.task,
          ...prev.slice(index),
        ];
      });
    },
    []
  );

  const toggleStatus = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus: TaskStatus = t.status === 'done' ? 'todo' : 'done';
        return {
          ...t,
          status: nextStatus,
          completedAt:
            nextStatus === 'done' ? new Date().toISOString() : undefined,
        };
      })
    );
  }, []);

  const setPriority = useCallback(
    (id: string, priority: TaskPriority) => {
      updateTask(id, { priority });
    },
    [updateTask]
  );

  const reorderTasks = useCallback((activeId: string, overId: string) => {
    setTasks((prev) => {
      const oldIndex = prev.findIndex((t) => t.id === activeId);
      const newIndex = prev.findIndex((t) => t.id === overId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(oldIndex, 1);
      next.splice(newIndex, 0, moved);
      return next;
    });
  }, []);

  // Фильтрация
  const filteredTasks = useMemo(
    () =>
      tasks.filter((t) => {
        if (filter.status !== 'all' && t.status !== filter.status) return false;
        if (filter.priority !== 'all' && t.priority !== filter.priority)
          return false;
        if (filter.search) {
          const q = filter.search.toLowerCase();
          const inTitle = t.title.toLowerCase().includes(q);
          const inDesc = (t.description ?? '').toLowerCase().includes(q);
          const inTags = t.tags.some((tag) => tag.toLowerCase().includes(q));
          if (!inTitle && !inDesc && !inTags) return false;
        }
        return true;
      }),
    [tasks, filter]
  );

  // Статистика
  const stats = useMemo(() => {
    let todo = 0;
    let inProgress = 0;
    let done = 0;
    for (const t of tasks) {
      if (t.status === 'todo') todo += 1;
      else if (t.status === 'in-progress') inProgress += 1;
      else if (t.status === 'done') done += 1;
    }
    return { total: tasks.length, todo, inProgress, done };
  }, [tasks]);

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    stats,
    filter,
    setFilter,
    addTask,
    updateTask,
    deleteTask,
    removeTask,
    restoreTask,
    toggleStatus,
    setPriority,
    reorderTasks,
  };
}