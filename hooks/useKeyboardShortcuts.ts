'use client';

import { useEffect } from 'react';

interface Shortcuts {
  onNewTask: () => void;
  onSearchFocus: () => void;
  onClose: () => void;
  isModalOpen: boolean;
}

export function useKeyboardShortcuts({
  onNewTask,
  onSearchFocus,
  onClose,
  isModalOpen,
}: Shortcuts) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      // Esc всегда работает
      if (e.key === 'Escape') {
        if (isModalOpen) {
          e.preventDefault();
          onClose();
        }
        return;
      }

      // Остальные шорткаты — только если не печатаем
      if (isTyping) return;

      if (e.key === 'n' || e.key === 'N' || e.key === 'т' || e.key === 'Т') {
        e.preventDefault();
        onNewTask();
      }

      if (e.key === '/') {
        e.preventDefault();
        onSearchFocus();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onNewTask, onSearchFocus, onClose, isModalOpen]);
}