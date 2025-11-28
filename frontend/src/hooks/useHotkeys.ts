import { useEffect, useCallback, useRef } from 'react';

// Типы для горячих клавиш
export interface HotkeyConfig {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  meta?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  description?: string;
}

export interface HotkeyHandler {
  (event: KeyboardEvent): void;
}

// Хук для обработки горячих клавиш
export const useHotkeys = (
  hotkeys: Array<{ config: HotkeyConfig; handler: HotkeyHandler }>,
  deps: any[] = []
) => {
  const handlersRef = useRef<Array<{ config: HotkeyConfig; handler: HotkeyHandler }>>([]);

  // Обновляем обработчики при изменении зависимостей
  useEffect(() => {
    handlersRef.current = hotkeys;
  }, [hotkeys, deps]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    for (const { config, handler } of handlersRef.current) {
      if (isHotkeyMatch(event, config)) {
        if (config.preventDefault) {
          event.preventDefault();
        }
        if (config.stopPropagation) {
          event.stopPropagation();
        }
        handler(event);
        break; // Обрабатываем только первое совпадение
      }
    }
  }, []);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};

// Проверяет, соответствует ли событие клавиатуры конфигурации горячей клавиши
const isHotkeyMatch = (event: KeyboardEvent, config: HotkeyConfig): boolean => {
  // Проверяем основную клавишу
  if (event.key.toLowerCase() !== config.key.toLowerCase()) {
    return false;
  }

  // Проверяем модификаторы
  if (!!config.ctrl !== event.ctrlKey) return false;
  if (!!config.alt !== event.altKey) return false;
  if (!!config.shift !== event.shiftKey) return false;
  if (!!config.meta !== event.metaKey) return false;

  return true;
};

// Хук для глобальных горячих клавиш приложения
export const useGlobalHotkeys = (callbacks: {
  onOpenCommandPalette?: () => void;
  onSave?: () => void;
  onEscape?: () => void;
  onNewService?: () => void;
  onSearch?: () => void;
}) => {
  const hotkeys = [
    // Ctrl+K - Командная палитра
    {
      config: {
        key: 'k',
        ctrl: true,
        preventDefault: true,
        description: 'Открыть командную палитру',
      },
      handler: () => callbacks.onOpenCommandPalette?.(),
    },
    // Ctrl+S - Сохранить
    {
      config: {
        key: 's',
        ctrl: true,
        preventDefault: true,
        description: 'Сохранить',
      },
      handler: () => callbacks.onSave?.(),
    },
    // Escape - Закрыть модальные окна
    {
      config: {
        key: 'Escape',
        preventDefault: true,
        description: 'Закрыть модальное окно',
      },
      handler: () => callbacks.onEscape?.(),
    },
    // Ctrl+N - Новый сервис
    {
      config: {
        key: 'n',
        ctrl: true,
        preventDefault: true,
        description: 'Создать новый сервис',
      },
      handler: () => callbacks.onNewService?.(),
    },
    // Ctrl+/ - Поиск
    {
      config: {
        key: '/',
        ctrl: true,
        preventDefault: true,
        description: 'Поиск',
      },
      handler: () => callbacks.onSearch?.(),
    },
  ];

  useHotkeys(hotkeys, [callbacks]);
};

// Хук для навигации по списку с клавиатуры
export const useListNavigation = <T>(
  items: T[],
  onSelect: (item: T, index: number) => void,
  isActive: boolean = true
) => {
  const selectedIndexRef = useRef<number>(-1);

  const hotkeys = [
    // Стрелка вниз
    {
      config: {
        key: 'ArrowDown',
        preventDefault: true,
        description: 'Следующий элемент',
      },
      handler: () => {
        if (!isActive || items.length === 0) return;
        selectedIndexRef.current = Math.min(selectedIndexRef.current + 1, items.length - 1);
        onSelect(items[selectedIndexRef.current], selectedIndexRef.current);
      },
    },
    // Стрелка вверх
    {
      config: {
        key: 'ArrowUp',
        preventDefault: true,
        description: 'Предыдущий элемент',
      },
      handler: () => {
        if (!isActive || items.length === 0) return;
        selectedIndexRef.current = Math.max(selectedIndexRef.current - 1, 0);
        onSelect(items[selectedIndexRef.current], selectedIndexRef.current);
      },
    },
    // Enter - выбрать элемент
    {
      config: {
        key: 'Enter',
        preventDefault: true,
        description: 'Выбрать элемент',
      },
      handler: () => {
        if (!isActive || items.length === 0 || selectedIndexRef.current === -1) return;
        onSelect(items[selectedIndexRef.current], selectedIndexRef.current);
      },
    },
  ];

  useHotkeys(hotkeys, [items, onSelect, isActive]);

  // Сброс выбранного индекса при изменении списка
  useEffect(() => {
    selectedIndexRef.current = -1;
  }, [items]);

  return {
    selectedIndex: selectedIndexRef.current,
    setSelectedIndex: (index: number) => {
      selectedIndexRef.current = index;
    },
  };
};

// Утилита для форматирования горячих клавиш для отображения
export const formatHotkey = (config: HotkeyConfig): string => {
  const parts: string[] = [];
  
  if (config.ctrl) parts.push('Ctrl');
  if (config.alt) parts.push('Alt');
  if (config.shift) parts.push('Shift');
  if (config.meta) parts.push('Cmd');
  
  parts.push(config.key.toUpperCase());
  
  return parts.join('+');
};