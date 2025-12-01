import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { useServices } from '../hooks/useServices';
import { ServiceDependency } from '../types/api';

// Моковые данные для демонстрации
const mockDependencies: ServiceDependency[] = [
  {
    id: '1',
    serviceId: 'user-service',
    dependsOnServiceId: 'auth-service',
    type: 'sync',
    description: 'Аутентификация пользователей',
    createdAt: '2024-01-15T10:00:00Z',
    dependsOnService: {
      id: 'auth-service',
      name: 'auth-service',
      description: 'Сервис аутентификации',
      version: '1.2.0',
      status: 'active',
      owner: 'backend-team',
      tags: ['authentication', 'security'],
      serviceType: 'APPLICATION',
      supportsDatabase: true,
      proxy: false,
      createdAt: '2024-01-10T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      environments: [],
      endpoints: [],
      dependencies: [],
    },
  },
  {
    id: '2',
    serviceId: 'order-service',
    dependsOnServiceId: 'user-service',
    type: 'async',
    description: 'Получение информации о пользователе',
    createdAt: '2024-01-20T10:00:00Z',
    dependsOnService: {
      id: 'user-service',
      name: 'user-service',
      description: 'Сервис управления пользователями',
      version: '2.1.0',
      status: 'active',
      owner: 'backend-team',
      tags: ['users', 'management'],
      serviceType: 'APPLICATION',
      supportsDatabase: true,
      proxy: false,
      createdAt: '2024-01-05T10:00:00Z',
      updatedAt: '2024-01-20T10:00:00Z',
      environments: [],
      endpoints: [],
      dependencies: [],
    },
  },
  {
    id: '3',
    serviceId: 'notification-service',
    dependsOnServiceId: 'email-service',
    type: 'async',
    description: 'Отправка email уведомлений',
    createdAt: '2024-01-25T10:00:00Z',
    dependsOnService: {
      id: 'email-service',
      name: 'email-service',
      description: 'Сервис отправки email',
      version: '1.0.0',
      status: 'active',
      owner: 'infrastructure-team',
      tags: ['email', 'notifications'],
      serviceType: 'APPLICATION',
      supportsDatabase: false,
      proxy: true,
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-25T10:00:00Z',
      environments: [],
      endpoints: [],
      dependencies: [],
    },
  },
  {
    id: '4',
    serviceId: 'order-service',
    dependsOnServiceId: 'payment-service',
    type: 'sync',
    description: 'Обработка платежей',
    createdAt: '2024-01-30T10:00:00Z',
    dependsOnService: {
      id: 'payment-service',
      name: 'payment-service',
      description: 'Сервис обработки платежей',
      version: '1.5.0',
      status: 'active',
      owner: 'payment-team',
      tags: ['payments', 'finance'],
      serviceType: 'APPLICATION',
      supportsDatabase: true,
      proxy: true,
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-30T10:00:00Z',
      environments: [],
      endpoints: [],
      dependencies: [],
    },
  },
];

export const DependenciesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [dependencies] = useState<ServiceDependency[]>(mockDependencies);
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);

  // Получаем список сервисов для выпадающих списков
  const { services } = useServices();

  // Фильтрация зависимостей
  const filteredDependencies = dependencies.filter(dep => {
    const matchesSearch = 
      dep.dependsOnService?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dep.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedType === 'all' || dep.type === selectedType;
    
    return matchesSearch && matchesType;
  });

  const getTypeBadge = (type: string) => {
    const baseClasses = 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium';
    switch (type) {
      case 'sync':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'async':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'database':
        return `${baseClasses} bg-purple-100 text-purple-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'sync':
        return 'Синхронная';
      case 'async':
        return 'Асинхронная';
      case 'database':
        return 'База данных';
      default:
        return type;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium';
    switch (status) {
      case 'active':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'inactive':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      case 'deprecated':
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Активный';
      case 'inactive':
        return 'Неактивный';
      case 'deprecated':
        return 'Устаревший';
      default:
        return status;
    }
  };

  // Группировка зависимостей по сервисам
  const groupedDependencies = filteredDependencies.reduce((acc, dep) => {
    if (!acc[dep.serviceId]) {
      acc[dep.serviceId] = [];
    }
    acc[dep.serviceId].push(dep);
    return acc;
  }, {} as Record<string, ServiceDependency[]>);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Зависимости сервисов</h1>
              <p className="mt-2 text-gray-600">
                Граф зависимостей между микросервисами
              </p>
            </div>
            <Button onClick={() => setShowAddModal(true)}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Добавить зависимость
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="md:col-span-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <Input
                    placeholder="Поиск по названию сервиса или описанию..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Type Filter */}
              <div>
                <select
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  <option value="all">Все типы</option>
                  <option value="sync">Синхронные</option>
                  <option value="async">Асинхронные</option>
                  <option value="database">База данных</option>
                </select>
              </div>
            </div>

            {/* Stats */}
            <div className="mt-4 flex items-center space-x-6 text-sm text-gray-600">
              <span>Найдено: <strong>{filteredDependencies.length}</strong> зависимостей</span>
              <span>Сервисов: <strong>{Object.keys(groupedDependencies).length}</strong></span>
            </div>
          </div>
        </div>

        {/* Dependencies List */}
        {loading ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Загрузка зависимостей...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="rounded-md bg-red-50 p-4 max-w-md mx-auto">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Ошибка загрузки</h3>
                  <div className="mt-2 text-sm text-red-700">{error}</div>
                </div>
              </div>
            </div>
          </div>
        ) : filteredDependencies.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Зависимости не найдены</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery || selectedType !== 'all' 
                ? 'Попробуйте изменить критерии поиска'
                : 'Пока нет зависимостей между сервисами'
              }
            </p>
            {!searchQuery && selectedType === 'all' && (
              <Button onClick={() => setShowAddModal(true)}>
                Добавить первую зависимость
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedDependencies).map(([serviceId, serviceDeps]) => (
              <div key={serviceId} className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    Сервис: <Link to={`/services/${serviceId}`} className="text-primary-600 hover:text-primary-700">{serviceId}</Link>
                  </h3>
                  <p className="text-sm text-gray-600">Зависит от {serviceDeps.length} сервисов</p>
                </div>
                <div className="overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Зависимый сервис
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Тип
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Статус
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Описание
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Создано
                        </th>
                        <th className="relative px-6 py-3">
                          <span className="sr-only">Действия</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {serviceDeps.map((dep) => (
                        <tr key={dep.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                <Link 
                                  to={`/services/${dep.dependsOnServiceId}`}
                                  className="text-primary-600 hover:text-primary-700"
                                >
                                  {dep.dependsOnService?.name || dep.dependsOnServiceId}
                                </Link>
                              </div>
                              <div className="text-sm text-gray-500">
                                v{dep.dependsOnService?.version}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getTypeBadge(dep.type)}>
                              {getTypeText(dep.type)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadge(dep.dependsOnService?.status || 'unknown')}>
                              {getStatusText(dep.dependsOnService?.status || 'unknown')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">
                              {dep.description || 'Без описания'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(dep.createdAt).toLocaleDateString('ru-RU')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                // TODO: Implement delete dependency
                                console.log('Delete dependency', dep.id);
                              }}
                              className="text-red-600 hover:text-red-700"
                            >
                              Удалить
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Dependency Modal */}
        <Modal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Добавить зависимость"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Сервис
              </label>
              <select className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm">
                <option value="">Выберите сервис</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>{service.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Зависит от сервиса
              </label>
              <select className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm">
                <option value="">Выберите зависимый сервис</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>{service.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Тип зависимости
              </label>
              <select className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm">
                <option value="sync">Синхронная</option>
                <option value="async">Асинхронная</option>
                <option value="database">База данных</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Описание
              </label>
              <textarea
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                rows={3}
                placeholder="Описание зависимости..."
              />
            </div>
          </div>

          <ModalFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddModal(false)}
            >
              Отмена
            </Button>
            <Button
              onClick={() => {
                // TODO: Implement add dependency
                setShowAddModal(false);
              }}
            >
              Добавить
            </Button>
          </ModalFooter>
        </Modal>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                О зависимостях сервисов
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>Синхронные</strong> - прямые HTTP вызовы между сервисами</li>
                  <li><strong>Асинхронные</strong> - взаимодействие через очереди сообщений</li>
                  <li><strong>База данных</strong> - общие базы данных между сервисами</li>
                  <li>Отслеживайте зависимости для понимания архитектуры системы</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};