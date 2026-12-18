'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Undo2 } from 'lucide-react';
import styles from './UndoToast.module.scss';

interface UndoToastProps {
  open: boolean;
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ open, message, onUndo, onDismiss }: UndoToastProps) {
  // Центрирование живёт на обёртке, чтобы translateX(-50%) не конфликтовал
  // с transform, который анимирует framer-motion.
  return (
    <div className={styles.wrapper}>
      <AnimatePresence>
        {open && (
          <motion.div
            role="status"
            aria-live="polite"
            className={styles.toast}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <span className={styles.message}>{message}</span>
            <button className={styles.undoBtn} onClick={onUndo}>
              <Undo2 size={14} />
              Отменить
            </button>
            <button
              className={styles.closeBtn}
              onClick={onDismiss}
              aria-label="Скрыть уведомление"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
