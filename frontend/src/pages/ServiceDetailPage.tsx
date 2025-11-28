import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useService } from '../hooks/useServices';
import { Button } from '../components/ui/Button';
import { Modal, ModalFooter } from '../components/ui/Modal';
import { useDeleteService } from '../hooks/useServices';

export const ServiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { service, loading, error, refetch } = useService(id || null);
  const { deleteService, loading: deleteLoading } = useDeleteService();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleDelete = async () => {
    if (!id) return;
    
    const success = await deleteService(id);
    if (success) {
      navigate('/services');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Загрузка сервиса...</p>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {error?.code === 'NOT_FOUND' ? 'Сервис не найден' : 'Ошибка загрузки'}
          </h2>
          <p className="text-gray-600 mb-4">
            {error?.message || 'Не удалось загрузить информацию о сервисе'}
          </p>
          <div className="space-x-4">
            <Button onClick={() => refetch()}>
              Попробовать снова
            </Button>
            <Button variant="outline" asChild>
              <Link to="/services">Вернуться к списку</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const baseClasses = 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium';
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

  const getMethodBadge = (method: string) => {
    const baseClasses = 'inline-flex items-center px-2 py-1 rounded text-xs font-medium';
    switch (method.toLowerCase()) {
      case 'get':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'post':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'put':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'delete':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'patch':
        return `${baseClasses} bg-purple-100 text-purple-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button
              variant="ghost"
              asChild
              className="p-2"
              aria-label="Назад к списку сервисов"
            >
              <Link to="/services">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
            </Button>
            <div className="flex-1">
              <div className="flex items-center space-x-4">
                <h1 className="text-3xl font-bold text-gray-900">{service.name}</h1>
                <span className={getStatusBadge(service.status)}>
                  {getStatusText(service.status)}
                </span>
              </div>
              {service.description && (
                <p className="mt-2 text-gray-600">{service.description}</p>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" asChild>
                <Link to={`/services/${service.id}/edit`}>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Редактировать
                </Link>
              </Button>
              <Button
                variant="destructive"
                onClick={() => setShowDeleteModal(true)}
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Удалить
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Service Info */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Информация о сервисе</h2>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Версия</dt>
                    <dd className="mt-1 text-sm text-gray-900">{service.version}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Статус</dt>
                    <dd className="mt-1">
                      <span className={getStatusBadge(service.status)}>
                        {getStatusText(service.status)}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Создан</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(service.createdAt).toLocaleDateString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Обновлен</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(service.updatedAt).toLocaleDateString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Endpoints */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">
                  Эндпоинты ({service.endpoints?.length || 0})
                </h2>
                <Button size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Добавить эндпоинт
                </Button>
              </div>
              <div className="divide-y divide-gray-200">
                {service.endpoints && service.endpoints.length > 0 ? (
                  service.endpoints.map((endpoint) => (
                    <div key={endpoint.id} className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className={getMethodBadge(endpoint.method)}>
                            {endpoint.method}
                          </span>
                          <code className="text-sm font-mono text-gray-900">
                            {endpoint.path}
                          </code>
                          {endpoint.isPublic && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                              Публичный
                            </span>
                          )}
                        </div>
                        <Button variant="ghost" size="sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Button>
                      </div>
                      {endpoint.description && (
                        <p className="mt-2 text-sm text-gray-600">{endpoint.description}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-8 text-center">
                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Нет эндпоинтов</h3>
                    <p className="text-gray-600 mb-4">Добавьте первый эндпоинт для этого сервиса</p>
                    <Button>Добавить эндпоинт</Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Environments */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Окружения</h3>
              </div>
              <div className="px-6 py-4">
                {service.environments && service.environments.length > 0 ? (
                  <div className="space-y-3">
                    {service.environments.map((env) => (
                      <div key={env.id} className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900">{env.name}</span>
                            {env.isDefault && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                По умолчанию
                              </span>
                            )}
                          </div>
                          <a
                            href={env.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:text-blue-500"
                          >
                            {env.url}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">Окружения не настроены</p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Быстрые действия</h3>
              </div>
              <div className="px-6 py-4 space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Экспорт OpenAPI
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Просмотр зависимостей
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Мониторинг
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Удалить сервис"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Вы уверены, что хотите удалить сервис <strong>{service.name}</strong>?
            </p>
            <p className="text-sm text-red-600">
              Это действие нельзя отменить. Все связанные эндпоинты и зависимости также будут удалены.
            </p>
          </div>
          <ModalFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              disabled={deleteLoading}
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              loading={deleteLoading}
            >
              Удалить сервис
            </Button>
          </ModalFooter>
        </Modal>
      </div>
    </div>
  );
};