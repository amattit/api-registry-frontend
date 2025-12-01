import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { useListNavigation } from '../../hooks/useHotkeys';
import { searchApi } from '../../services/servicesApi';
import { SearchResult } from '../../types/api';

interface Command {
  id: string;
  title: string;
  description?: string;
  action: () => void;
  icon?: React.ReactNode;
  category: 'navigation' | 'action' | 'search';
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Статические команды
  const staticCommands: Command[] = useMemo(() => [
    {
      id: 'nav-dashboard',
      title: 'Перейти к Dashboard',
      description: 'Главная страница с обзором',
      category: 'navigation',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
        </svg>
      ),
      action: () => {
        navigate('/dashboard');
        onClose();
      },
    },
    {
      id: 'nav-services',
      title: 'Перейти к Сервисам',
      description: 'Список всех сервисов',
      category: 'navigation',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      action: () => {
        navigate('/services');
        onClose();
      },
    },
    {
      id: 'action-new-service',
      title: 'Создать новый сервис',
      description: 'Добавить новый микросервис',
      category: 'action',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      ),
      action: () => {
        navigate('/services/new');
        onClose();
      },
    },
    {
      id: 'nav-dependencies',
      title: 'Перейти к Зависимостям',
      description: 'Граф зависимостей сервисов',
      category: 'navigation',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      action: () => {
        navigate('/dependencies');
        onClose();
      },
    },
    {
      id: 'nav-databases',
      title: 'Перейти к Базам данных',
      description: 'Управление базами данных',
      category: 'navigation',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
        </svg>
      ),
      action: () => {
        navigate('/databases');
        onClose();
      },
    },
  ], [navigate, onClose]);

  // Поиск по API
  useEffect(() => {
    const performSearch = async () => {
      if (query.length < 2) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const response = await searchApi.search(query, { limit: 10 });
        setSearchResults(response.data);
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const debounceTimer = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  // Фильтрация статических команд
  const filteredCommands = useMemo(() => {
    if (!query) return staticCommands;
    
    return staticCommands.filter(command =>
      command.title.toLowerCase().includes(query.toLowerCase()) ||
      command.description?.toLowerCase().includes(query.toLowerCase())
    );
  }, [staticCommands, query]);

  // Объединение результатов
  const allResults = useMemo(() => {
    const results: Array<Command | SearchResult> = [];
    
    // Добавляем отфильтрованные команды
    results.push(...filteredCommands);
    
    // Добавляем результаты поиска
    searchResults.forEach(result => {
      results.push({
        ...result,
        action: () => {
          navigate(result.url);
          onClose();
        },
      } as Command & SearchResult);
    });
    
    return results;
  }, [filteredCommands, searchResults, navigate, onClose]);

  // Навигация по клавиатуре
  const { selectedIndex, setSelectedIndex } = useListNavigation(
    allResults,
    (item, index) => {
      setSelectedIndex(index);
      if ('action' in item) {
        item.action();
      }
    },
    isOpen
  );

  // Сброс состояния при закрытии
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSearchResults([]);
      setSelectedIndex(-1);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'navigation':
        return (
          <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 7l5 5-5 5" />
          </svg>
        );
      case 'action':
        return (
          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case 'search':
        return (
          <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'service':
        return (
          <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        );
      case 'endpoint':
        return (
          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        );
      case 'database':
        return (
          <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      showCloseButton={false}
      className="mt-20"
    >
      <div className="p-4">
        {/* Search Input */}
        <Input
          placeholder="Поиск команд, сервисов, эндпоинтов..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={
            isSearching ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )
          }
          className="border-0 border-b border-gray-200 rounded-none focus:ring-0 focus:border-primary-500"
        />

        {/* Results */}
        <div className="mt-4 max-h-96 overflow-y-auto">
          {allResults.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {query ? 'Ничего не найдено' : 'Начните вводить для поиска...'}
            </div>
          ) : (
            <div className="space-y-1">
              {allResults.map((item, index) => {
                const isSelected = index === selectedIndex;
                const isCommand = 'category' in item;
                const isSearchResult = 'type' in item;

                return (
                  <button
                    key={isCommand ? item.id : `search-${item.id}`}
                    className={`w-full text-left px-3 py-2 rounded-md flex items-center space-x-3 transition-colors ${
                      isSelected
                        ? 'bg-primary-100 text-primary-900'
                        : 'hover:bg-gray-100 text-gray-900'
                    }`}
                    onClick={() => {
                      if ('action' in item) {
                        item.action();
                      }
                    }}
                  >
                    <div className="flex-shrink-0">
                      {isCommand && item.icon}
                      {isCommand && !item.icon && getCategoryIcon(item.category)}
                      {isSearchResult && getTypeIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{item.title}</div>
                      {item.description && (
                        <div className="text-sm text-gray-500 truncate">
                          {item.description}
                        </div>
                      )}
                    </div>
                    {isSearchResult && (
                      <div className="flex-shrink-0">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                          {item.type === 'service' ? 'Сервис' :
                           item.type === 'endpoint' ? 'Эндпоинт' :
                           item.type === 'database' ? 'БД' : item.type}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">↑↓</kbd>
              <span className="ml-1">навигация</span>
            </span>
            <span className="flex items-center">
              <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Enter</kbd>
              <span className="ml-1">выбрать</span>
            </span>
            <span className="flex items-center">
              <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Esc</kbd>
              <span className="ml-1">закрыть</span>
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
};