'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { MotionStyle } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Check,
  Trash2,
  Flag,
  Calendar,
  MoreHorizontal,
  GripVertical,
  Pencil,
} from 'lucide-react';
import clsx from 'clsx';
import { memo, useState, useRef, useEffect } from 'react';
import styles from './TaskCard.module.scss';
import type { Task, TaskPriority, TaskStatus } from '@/types/task';

interface TaskCardProps {
  task: Task;
  index: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onPriorityChange: (id: string, priority: TaskPriority) => void;
}

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; color: string; icon: React.ElementType }
> = {
  high: { label: 'Высокий', color: 'var(--danger)', icon: Flag },
  medium: { label: 'Средний', color: 'var(--warning)', icon: Flag },
  low: { label: 'Низкий', color: 'var(--success)', icon: Flag },
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'К выполнению',
  'in-progress': 'В работе',
  done: 'Выполнено',
};

function formatDueDate(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.ceil((d.getTime() - now.getTime()) / 86400000);

  if (diff < 0) return { text: 'Просрочено', urgent: true };
  if (diff === 0) return { text: 'Сегодня', urgent: true };
  if (diff === 1) return { text: 'Завтра', urgent: false };
  if (diff < 7) return { text: `${diff} дн.`, urgent: false };
  return {
    text: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    urgent: false,
  };
}

export const TaskCard = memo(function TaskCard({
  task,
  index,
  onToggle,
  onDelete,
  onUpdate,
  onStatusChange,
  onPriorityChange,
}: TaskCardProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  // Обёртка positioning для dnd — отдельно от framer-motion
  const wrapperStyle: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    position: 'relative',
    zIndex: isDragging ? 40 : 'auto',
    opacity: isDragging ? 0.6 : 1,
  };

  const done = task.status === 'done';
  const priority = PRIORITY_CONFIG[task.priority];
  const PriorityIcon = priority.icon;
  const due = formatDueDate(task.dueDate);

  const cardStyle = {
    '--priority-color': priority.color,
  } as MotionStyle;

  const nextStatus: TaskStatus =
    task.status === 'todo'
      ? 'in-progress'
      : task.status === 'in-progress'
      ? 'done'
      : 'todo';

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commitEdit = () => {
    const v = editValue.trim();
    if (v && v !== task.title) {
      onUpdate(task.id, { title: v });
    } else {
      setEditValue(task.title);
    }
    setEditing(false);
  };

  const cancelEdit = () => {
    setEditValue(task.title);
    setEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={wrapperStyle}
      className={clsx(isDragging && styles.dragging)}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: done ? 0.65 : 1, y: 0, scale: 1 }}
        whileHover={{ y: -2, transition: { duration: 0.2, delay: 0 } }}
        exit={{
          opacity: 0,
          x: -40,
          scale: 0.92,
          height: 0,
          paddingTop: 0,
          paddingBottom: 0,
          transition: { duration: 0.28, delay: 0, ease: 'easeInOut' },
        }}
        transition={{
          duration: 0.4,
          // Ограничиваем каскад входа: иначе при 40 задачах последняя
          // появляется только через 1.6 с
          delay: Math.min(index, 8) * 0.04,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={clsx(styles.card, done && styles.done)}
        style={cardStyle}
      >
        <div className={styles.priorityStripe} />

        <button
          className={styles.dragHandle}
          {...attributes}
          {...listeners}
          aria-label="Перетащить"
        >
          <GripVertical size={14} />
        </button>

        <button
          onClick={() => onToggle(task.id)}
          className={clsx(styles.checkbox, done && styles.checked)}
          role="checkbox"
          aria-checked={done}
          aria-label={`Отметить выполнение: ${task.title}`}
        >
          {done && <Check size={14} strokeWidth={3} />}
        </button>

        <div className={styles.content}>
          <div className={styles.topRow}>
            {editing ? (
              <input
                ref={inputRef}
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEdit();
                  if (e.key === 'Escape') cancelEdit();
                }}
                className={styles.editInput}
              />
            ) : (
              <h3
                className={styles.title}
                onDoubleClick={() => setEditing(true)}
              >
                {task.title}
              </h3>
            )}

            <div className={styles.actions}>
              <button
                className={styles.iconBtn}
                onClick={() => setEditing(true)}
                aria-label="Редактировать"
                title="Редактировать (или двойной клик)"
              >
                <Pencil size={14} />
              </button>
              <button
                className={styles.iconBtn}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Меню"
              >
                <MoreHorizontal size={16} />
              </button>
              <button
                className={clsx(styles.iconBtn, styles.danger)}
                onClick={() => onDelete(task.id)}
                aria-label="Удалить"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          {task.description && !editing && (
            <p className={styles.description}>{task.description}</p>
          )}

          <div className={styles.meta}>
            <div className={styles.tags}>
              {task.tags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  #{tag}
                </span>
              ))}
            </div>

            <div className={styles.rightMeta}>
              {due && (
                <div className={clsx(styles.due, due.urgent && styles.urgent)}>
                  <Calendar size={12} />
                  <span>{due.text}</span>
                </div>
              )}

              <button
                className={styles.priorityBadge}
                style={{ color: priority.color }}
                onClick={() => {
                  const order: TaskPriority[] = ['low', 'medium', 'high'];
                  const next =
                    order[(order.indexOf(task.priority) + 1) % order.length];
                  onPriorityChange(task.id, next);
                }}
                title="Изменить приоритет"
                aria-label={`Приоритет: ${priority.label}. Нажмите, чтобы изменить`}
              >
                <PriorityIcon size={12} fill="currentColor" />
                <span>{priority.label}</span>
              </button>

              <button
                className={styles.statusBadge}
                onClick={() => onStatusChange(task.id, nextStatus)}
                aria-label={`Статус: ${STATUS_LABELS[task.status]}. Нажмите, чтобы изменить`}
              >
                {STATUS_LABELS[task.status]}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Меню — вне карточки, чтобы overflow: hidden его не обрезал */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <div
              className={styles.menuBackdrop}
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: -4,
                transition: { duration: 0.15 },
              }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={styles.menu}
            >
              <button
                onClick={() => {
                  onStatusChange(task.id, 'todo');
                  setMenuOpen(false);
                }}
              >
                К выполнению
              </button>
              <button
                onClick={() => {
                  onStatusChange(task.id, 'in-progress');
                  setMenuOpen(false);
                }}
              >
                В работу
              </button>
              <button
                onClick={() => {
                  onStatusChange(task.id, 'done');
                  setMenuOpen(false);
                }}
              >
                Завершить
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
});
