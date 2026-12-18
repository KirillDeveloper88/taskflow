'use client';

import {
  LayoutDashboard,
  ListTodo,
  PlayCircle,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Menu,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { USER_PROFILE } from '@/config/user';
import styles from './Sidebar.module.scss';
import type { TaskStatus } from '@/types/task';

interface SidebarProps {
  currentStatus: TaskStatus | 'all';
  onStatusChange: (status: TaskStatus | 'all') => void;
  stats: {
    total: number;
    todo: number;
    inProgress: number;
    done: number;
  };
  mobileOpen?: boolean;
  onMobileToggle?: () => void;
}

const NAV_ITEMS: {
  key: TaskStatus | 'all';
  label: string;
  icon: React.ElementType;
}[] = [
  { key: 'all', label: 'Все задачи', icon: LayoutDashboard },
  { key: 'todo', label: 'К выполнению', icon: ListTodo },
  { key: 'in-progress', label: 'В работе', icon: PlayCircle },
  { key: 'done', label: 'Выполнено', icon: CheckCircle2 },
];

export function Sidebar({
  currentStatus,
  onStatusChange,
  stats,
  mobileOpen = false,
  onMobileToggle,
}: SidebarProps) {
  const counts: Record<TaskStatus | 'all', number> = {
    all: stats.total,
    todo: stats.todo,
    'in-progress': stats.inProgress,
    done: stats.done,
  };

  const progress = stats.total
    ? Math.round((stats.done / stats.total) * 100)
    : 0;

  return (
    <>
      <button
        onClick={onMobileToggle}
        className={clsx(styles.mobileToggle, mobileOpen && styles.open)}
        aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && (
        <div
          className={styles.backdrop}
          onClick={onMobileToggle}
          aria-hidden="true"
        />
      )}

      <aside className={clsx(styles.sidebar, mobileOpen && styles.open)}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Sparkles size={20} />
          </div>
          <div className={styles.logoText}>
            <h1>TaskFlow</h1>
            <span>Планировщик задач</span>
          </div>
        </div>

        <nav className={styles.nav}>
          <div className={styles.navTitle}>Задачи</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentStatus === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onStatusChange(item.key)}
                className={clsx(styles.navItem, active && styles.active)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                <span className={styles.count}>{counts[item.key]}</span>
                {active && <span className={styles.activeIndicator} />}
              </button>
            );
          })}
        </nav>

        <div className={styles.progressCard}>
          <div className={styles.progressHeader}>
            <TrendingUp size={16} />
            <span>Прогресс</span>
          </div>
          <div className={styles.progressValue}>{progress}%</div>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className={styles.progressText}>
            {stats.done} из {stats.total} задач
          </div>
        </div>

        <div className={styles.footer}>
          <div className={styles.avatar}>{USER_PROFILE.initial}</div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>{USER_PROFILE.name}</div>
            <div className={styles.userRole}>{USER_PROFILE.plan}</div>
          </div>
        </div>
      </aside>
    </>
  );
}