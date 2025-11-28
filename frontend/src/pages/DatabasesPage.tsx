import React, { useState, useMemo } from 'react';
import { Database, Plus, Search, Server, Users, Calendar, Settings, Trash2, Edit } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { useForm } from 'react-hook-form';

interface DatabaseConnection {
  id: string;
  name: string;
  type: 'postgresql' | 'mysql' | 'mongodb' | 'redis' | 'elasticsearch';
  host: string;
  port: number;
  database: string;
  username: string;
  status: 'connected' | 'disconnected' | 'error';
  connectedServices: string[];
  description: string;
  createdAt: string;
  lastConnected?: string;
  connectionPool?: {
    max: number;
    current: number;
  };
}

interface DatabaseFormData {
  name: string;
  type: string;
  host: string;
  port: string;
  database: string;
  username: string;
  password: string;
  description: string;
}

const mockDatabases: DatabaseConnection[] = [
  {
    id: '1',
    name: 'main-postgres',
    type: 'postgresql',
    host: 'postgres.internal',
    port: 5432,
    database: 'main_db',
    username: 'app_user',
    status: 'connected',
    connectedServices: ['user-service', 'auth-service', 'order-service'],
    description: 'Основная база данных для пользователей и заказов',
    createdAt: '2024-01-10',
    lastConnected: '2024-01-28 14:30',
    connectionPool: { max: 20, current: 8 }
  },
  {
    id: '2',
    name: 'cache-redis',
    type: 'redis',
    host: 'redis.internal',
    port: 6379,
    database: '0',
    username: 'default',
    status: 'connected',
    connectedServices: ['auth-service', 'session-service'],
    description: 'Кэш для сессий и временных данных',
    createdAt: '2024-01-15',
    lastConnected: '2024-01-28 14:25',
    connectionPool: { max: 10, current: 3 }
  },
  {
    id: '3',
    name: 'analytics-mongo',
    type: 'mongodb',
    host: 'mongo.internal',
    port: 27017,
    database: 'analytics',
    username: 'analytics_user',
    status: 'disconnected',
    connectedServices: ['analytics-service'],
    description: 'База данных для аналитики и логов',
    createdAt: '2024-01-20',
    lastConnected: '2024-01-27 10:15'
  },
  {
    id: '4',
    name: 'search-elastic',
    type: 'elasticsearch',
    host: 'elasticsearch.internal',
    port: 9200,
    database: 'search_index',
    username: 'elastic_user',
    status: 'error',
    connectedServices: ['search-service'],
    description: 'Поисковый индекс для полнотекстового поиска',
    createdAt: '2024-01-25',
    lastConnected: '2024-01-26 16:45'
  }
];

const databaseTypes = [
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'mongodb', label: 'MongoDB' },
  { value: 'redis', label: 'Redis' },
  { value: 'elasticsearch', label: 'Elasticsearch' }
];

const statusOptions = [
  { value: 'all', label: 'Все статусы' },
  { value: 'connected', label: 'Подключено' },
  { value: 'disconnected', label: 'Отключено' },
  { value: 'error', label: 'Ошибка' }
];

const typeOptions = [
  { value: 'all', label: 'Все типы' },
  ...databaseTypes
];

const getStatusColor = (status: DatabaseConnection['status']) => {
  switch (status) {
    case 'connected': return 'green';
    case 'disconnected': return 'gray';
    case 'error': return 'red';
    default: return 'gray';
  }
};

const getTypeIcon = (type: DatabaseConnection['type']) => {
  switch (type) {
    case 'postgresql':
    case 'mysql':
      return <Database className="w-4 h-4" />;
    case 'mongodb':
      return <Server className="w-4 h-4" />;
    case 'redis':
      return <Settings className="w-4 h-4" />;
    case 'elasticsearch':
      return <Search className="w-4 h-4" />;
    default:
      return <Database className="w-4 h-4" />;
  }
};

export const DatabasesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDatabase, setEditingDatabase] = useState<DatabaseConnection | null>(null);
  const [deletingDatabase, setDeletingDatabase] = useState<DatabaseConnection | null>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<DatabaseFormData>();

  const filteredDatabases = useMemo(() => {
    return mockDatabases.filter(db => {
      const matchesSearch = searchQuery === '' || 
        db.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        db.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        db.host.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || db.status === statusFilter;
      const matchesType = typeFilter === 'all' || db.type === typeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [searchQuery, statusFilter, typeFilter]);

  const handleAddDatabase = (data: DatabaseFormData) => {
    console.log('Adding database:', data);
    setIsAddModalOpen(false);
    reset();
  };

  const handleEditDatabase = (data: DatabaseFormData) => {
    console.log('Editing database:', data);
    setEditingDatabase(null);
    reset();
  };

  const openEditModal = (database: DatabaseConnection) => {
    setEditingDatabase(database);
    setValue('name', database.name);
    setValue('type', database.type);
    setValue('host', database.host);
    setValue('port', database.port.toString());
    setValue('database', database.database);
    setValue('username', database.username);
    setValue('description', database.description);
  };

  const handleDeleteDatabase = (database: DatabaseConnection) => {
    setDeletingDatabase(database);
  };

  const confirmDeleteDatabase = () => {
    if (deletingDatabase) {
      console.log('Deleting database:', deletingDatabase.id);
      // Здесь будет вызов API для удаления базы данных
      setDeletingDatabase(null);
    }
  };

  const handleTestConnection = (id: string) => {
    console.log('Testing connection for database:', id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Database className="w-6 h-6" />
            Базы данных
          </h1>
          <p className="text-gray-600 mt-1">
            Управление подключениями к базам данных
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Добавить БД
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              leftIcon={<Search className="w-4 h-4" />}
              placeholder="Поиск по названию, описанию или хосту..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {typeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-6 mt-4 text-sm text-gray-600">
          <span>
            Найдено: <strong>{filteredDatabases.length}</strong> подключений
          </span>
          <span>
            Активных: <strong>{filteredDatabases.filter(db => db.status === 'connected').length}</strong>
          </span>
        </div>
      </div>

      {/* Database List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  База данных
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Тип
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Статус
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Подключение
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Сервисы
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Пул соединений
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="sr-only">Действия</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDatabases.map((database) => (
                <tr key={database.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(database.type)}
                        <div className="font-medium text-gray-900">{database.name}</div>
                      </div>
                      <div className="text-sm text-gray-500 mt-1">{database.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant="outline">
                      {databaseTypes.find(t => t.value === database.type)?.label}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={getStatusColor(database.status)}>
                      {database.status === 'connected' && 'Подключено'}
                      {database.status === 'disconnected' && 'Отключено'}
                      {database.status === 'error' && 'Ошибка'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="text-gray-900">{database.host}:{database.port}</div>
                      <div className="text-gray-500">DB: {database.database}</div>
                      {database.lastConnected && (
                        <div className="text-gray-400 text-xs mt-1">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {database.lastConnected}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-900">{database.connectedServices.length}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {database.connectedServices.slice(0, 2).join(', ')}
                      {database.connectedServices.length > 2 && ` +${database.connectedServices.length - 2}`}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {database.connectionPool && (
                      <div className="text-sm">
                        <div className="text-gray-900">
                          {database.connectionPool.current}/{database.connectionPool.max}
                        </div>
                        <div className="w-16 bg-gray-200 rounded-full h-1.5 mt-1">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full" 
                            style={{ 
                              width: `${(database.connectionPool.current / database.connectionPool.max) * 100}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleTestConnection(database.id)}
                      >
                        Тест
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(database)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteDatabase(database)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Database Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          reset();
        }}
        title="Добавить базу данных"
      >
        <form onSubmit={handleSubmit(handleAddDatabase)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Название
              </label>
              <Input
                {...register('name', { required: 'Название обязательно' })}
                placeholder="main-postgres"
                error={errors.name?.message}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Тип БД
              </label>
              <select
                {...register('type', { required: 'Тип обязателен' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Выберите тип</option>
                {databaseTypes.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Хост
              </label>
              <Input
                {...register('host', { required: 'Хост обязателен' })}
                placeholder="localhost"
                error={errors.host?.message}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Порт
              </label>
              <Input
                {...register('port', { required: 'Порт обязателен' })}
                placeholder="5432"
                type="number"
                error={errors.port?.message}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                База данных
              </label>
              <Input
                {...register('database', { required: 'Название БД обязательно' })}
                placeholder="main_db"
                error={errors.database?.message}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Пользователь
              </label>
              <Input
                {...register('username', { required: 'Пользователь обязателен' })}
                placeholder="app_user"
                error={errors.username?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Пароль
            </label>
            <Input
              {...register('password', { required: 'Пароль обязателен' })}
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Описание
            </label>
            <Input
              {...register('description')}
              placeholder="Описание подключения к базе данных..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false);
                reset();
              }}
            >
              Отмена
            </Button>
            <Button type="submit">
              Добавить
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Database Modal */}
      <Modal
        isOpen={!!editingDatabase}
        onClose={() => {
          setEditingDatabase(null);
          reset();
        }}
        title="Редактировать базу данных"
      >
        <form onSubmit={handleSubmit(handleEditDatabase)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Название
              </label>
              <Input
                {...register('name', { required: 'Название обязательно' })}
                placeholder="main-postgres"
                error={errors.name?.message}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Тип БД
              </label>
              <select
                {...register('type', { required: 'Тип обязателен' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Выберите тип</option>
                {databaseTypes.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Хост
              </label>
              <Input
                {...register('host', { required: 'Хост обязателен' })}
                placeholder="localhost"
                error={errors.host?.message}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Порт
              </label>
              <Input
                {...register('port', { required: 'Порт обязателен' })}
                placeholder="5432"
                type="number"
                error={errors.port?.message}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                База данных
              </label>
              <Input
                {...register('database', { required: 'Название БД обязательно' })}
                placeholder="main_db"
                error={errors.database?.message}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Пользователь
              </label>
              <Input
                {...register('username', { required: 'Пользователь обязателен' })}
                placeholder="app_user"
                error={errors.username?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Пароль
            </label>
            <Input
              {...register('password')}
              type="password"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Описание
            </label>
            <Input
              {...register('description')}
              placeholder="Описание подключения к базе данных..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditingDatabase(null);
                reset();
              }}
            >
              Отмена
            </Button>
            <Button type="submit">
              Сохранить
            </Button>
          </div>
        </form>
      </Modal>

      {/* Info Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Database className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-blue-900 mb-2">О подключениях к базам данных</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>PostgreSQL/MySQL</strong> - реляционные базы данных для основных данных</li>
              <li>• <strong>MongoDB</strong> - документо-ориентированная база для гибких схем</li>
              <li>• <strong>Redis</strong> - кэш в памяти для быстрого доступа к данным</li>
              <li>• <strong>Elasticsearch</strong> - поисковая система для полнотекстового поиска</li>
              <li>• Мониторьте пулы соединений для оптимальной производительности</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingDatabase}
        onClose={() => setDeletingDatabase(null)}
        title="Подтверждение удаления"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Вы уверены, что хотите удалить базу данных{' '}
            <strong className="text-gray-900">{deletingDatabase?.name}</strong>?
          </p>
          <p className="text-sm text-red-600">
            Это действие нельзя отменить. Все связанные сервисы потеряют доступ к этой базе данных.
          </p>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeletingDatabase(null)}
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteDatabase}
            >
              Удалить
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};