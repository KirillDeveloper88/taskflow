'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Tag, Flag } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import clsx from 'clsx';
import styles from './AddTaskForm.module.scss';
import type { TaskPriority } from '@/types/task';

interface AddTaskFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueDate?: string;
    tags: string[];
  }) => void;
}

const PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Низкий', color: 'var(--success)' },
  { value: 'medium', label: 'Средний', color: 'var(--warning)' },
  { value: 'high', label: 'Высокий', color: 'var(--danger)' },
];

export function AddTaskForm({ open, onClose, onSubmit }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);

  // Простой focus-trap: Tab не выходит за пределы модалки
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const root = modalRef.current;
    if (!root) return;
    const focusable = root.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  useEffect(() => {
    if (open) return;
    // Сбрасываем поля после анимации закрытия, но отменяем таймер, если
    // модалку успели открыть снова — иначе свежий ввод будет стёрт.
    const timer = setTimeout(() => {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setTags([]);
      setTagInput('');
    }, 300);
    return () => clearTimeout(timer);
  }, [open]);

  const handleAddTag = () => {
    const t = tagInput.trim().replace(/^#/, '');
    if (t && !tags.includes(t) && tags.length < 5) {
      setTags([...tags, t]);
      setTagInput('');
    }
  };

  const handleTagKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      tags,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={styles.backdrop}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-task-title"
            ref={modalRef}
            onKeyDown={handleKeyDown}
          >
            <div className={styles.header}>
              <h2 id="add-task-title">Новая задача</h2>
              <button
                onClick={onClose}
                className={styles.closeBtn}
                aria-label="Закрыть"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label>Название</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Что нужно сделать?"
                  autoFocus
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Описание</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Детали задачи..."
                  rows={3}
                />
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label>
                    <Calendar size={14} /> Срок
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className={styles.field}>
                  <label>
                    <Flag size={14} /> Приоритет
                  </label>
                  <div className={styles.priorityGroup}>
                    {PRIORITIES.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPriority(p.value)}
                        style={{
                          '--p-color': p.color,
                        } as React.CSSProperties}
                        className={clsx(
                          styles.priorityBtn,
                          priority === p.value && styles.active
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.field}>
                <label>
                  <Tag size={14} /> Теги
                </label>
                <div className={styles.tagInput}>
                  <div className={styles.tagList}>
                    {tags.map((t) => (
                      <span key={t} className={styles.tagChip}>
                        #{t}
                        <button
                          type="button"
                          onClick={() => setTags(tags.filter((x) => x !== t))}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKey}
                    placeholder="Введите тег и нажмите Enter"
                  />
                </div>
              </div>

              <div className={styles.footer}>
                <button
                  type="button"
                  onClick={onClose}
                  className={styles.cancelBtn}
                >
                  Отмена
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Создать задачу
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}