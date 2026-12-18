'use client';

import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Inbox } from 'lucide-react';
import { TaskCard } from '@/components/TaskCard/TaskCard';
import styles from './TaskList.module.scss';
import type { Task, TaskPriority, TaskStatus } from '@/types/task';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onPriorityChange: (id: string, priority: TaskPriority) => void;
  onReorder: (activeId: string, overId: string) => void;
}

export const TaskList = memo(function TaskList({
  tasks,
  onToggle,
  onDelete,
  onUpdate,
  onStatusChange,
  onPriorityChange,
  onReorder,
}: TaskListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorder(String(active.id), String(over.id));
    }
  };

  if (tasks.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className={styles.empty}
      >
        <div className={styles.emptyIcon}>
          <Inbox size={40} />
        </div>
        <h3>Задач не найдено</h3>
        <p>Попробуйте изменить фильтры или создайте новую задачу</p>
        <div className={styles.hints}>
          <div className={styles.hint}>
            <kbd>N</kbd> Новая задача
          </div>
          <div className={styles.hint}>
            <kbd>/</kbd> Поиск
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className={styles.list}>
          <AnimatePresence>
            {tasks.map((task, i) => (
              <TaskCard
                key={task.id}
                task={task}
                index={i}
                onToggle={onToggle}
                onDelete={onDelete}
                onUpdate={onUpdate}
                onStatusChange={onStatusChange}
                onPriorityChange={onPriorityChange}
              />
            ))}
          </AnimatePresence>
        </div>
      </SortableContext>
    </DndContext>
  );
});
