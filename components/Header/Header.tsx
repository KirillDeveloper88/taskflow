'use client';

import { forwardRef } from 'react';
import { Search, Sun, Moon, Plus, Filter, Command } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { USER_PROFILE } from '@/config/user';
import styles from './Header.module.scss';
import type { FilterState, TaskPriority } from '@/types/task';

interface HeaderProps {
  filter: FilterState;
  onFilterChange: (patch: Partial<FilterState>) => void;
  onAddClick: () => void;
}

const PRIORITY_OPTIONS: { value: TaskPriority | 'all'; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'high', label: 'Высокий' },
  { value: 'medium', label: 'Средний' },
  { value: 'low', label: 'Низкий' },
];

export const Header = forwardRef<HTMLInputElement, HeaderProps>(
  function Header({ filter, onFilterChange, onAddClick }, ref) {
    const { theme, toggleTheme } = useTheme();

    const greeting = () => {
      const h = new Date().getHours();
      if (h < 6) return 'Доброй ночи';
      if (h < 12) return 'Доброе утро';
      if (h < 18) return 'Добрый день';
      return 'Добрый вечер';
    };

    const today = new Date().toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });

    return (
      <header className={styles.header}>
        <div className={styles.greeting}>
          <h2>{greeting()}, {USER_PROFILE.name} 👋</h2>
          <p className={styles.date}>{today}</p>
        </div>

        <div className={styles.controls}>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              ref={ref}
              type="text"
              placeholder="Поиск задач..."
              value={filter.search}
              onChange={(e) => onFilterChange({ search: e.target.value })}
              className={styles.searchInput}
            />
            <kbd className={styles.searchHint}>/</kbd>
          </div>

          <div className={styles.filterGroup}>
            <Filter size={14} />
            <select
              value={filter.priority}
              onChange={(e) =>
                onFilterChange({
                  priority: e.target.value as TaskPriority | 'all',
                })
              }
              className={styles.select}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={toggleTheme}
            className={styles.themeBtn}
            aria-label="Переключить тему"
          >
            <div className={styles.themeIconWrap}>
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </div>
          </button>

          <button onClick={onAddClick} className={styles.addBtn}>
            <Plus size={16} />
            <span>Новая задача</span>
            <kbd className={styles.addBtnHint}>
              <Command size={10} /> N
            </kbd>
          </button>
        </div>
      </header>
    );
  }
);