import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useCreateService } from '../hooks/useServices';
import { CreateServiceRequest } from '../types/api';

// Схема валидации
const schema = yup.object({
  name: yup
    .string()
    .required('Название сервиса обязательно')
    .min(2, 'Название должно содержать минимум 2 символа')
    .max(100, 'Название не должно превышать 100 символов')
    .matches(/^[a-zA-Z0-9-_\s]+$/, 'Название может содержать только буквы, цифры, дефисы и подчеркивания'),
  description: yup
    .string()
    .optional(),
  owner: yup
    .string()
    .required('Владелец сервиса обязателен')
    .min(2, 'Владелец должен содержать минимум 2 символа')
    .max(100, 'Владелец не должен превышать 100 символов'),
  tags: yup
    .array()
    .of(yup.string().required())
    .min(1, 'Необходимо указать хотя бы один тег')
    .required('Теги обязательны'),
  serviceType: yup
    .string()
    .oneOf(['APPLICATION', 'DATABASE', 'QUEUE', 'CACHE', 'GATEWAY', 'MONITORING'], 'Выберите корректный тип сервиса')
    .required('Тип сервиса обязателен'),
  supportsDatabase: yup
    .boolean()
    .required(),
  proxy: yup
    .boolean()
    .required(),
});



export const CreateServicePage: React.FC = () => {
  const navigate = useNavigate();
  const { createService, loading, error } = useCreateService();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      description: '',
      owner: '',
      tags: [],
      serviceType: 'APPLICATION' as const,
      supportsDatabase: false,
      proxy: false,
    },
  });

  // Watch form values for validation
  const watchedValues = watch();
  const isFormValid = Boolean(
    watchedValues.name?.trim() && 
    watchedValues.owner?.trim() && 
    watchedValues.tags?.length > 0 && 
    Object.keys(errors).length === 0
  );

  // Debug logging
  console.log('Form validation debug:', {
    name: watchedValues.name,
    owner: watchedValues.owner,
    tagsLength: tags.length,
    watchedTags: watchedValues.tags,
    errorsCount: Object.keys(errors).length,
    errors: errors,
    isFormValid
  });

  // Синхронизируем теги с формой при инициализации
  useEffect(() => {
    setValue('tags', tags);
  }, [tags]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = async (data: any) => {
    setSubmitError(null);
    
    try {
      const createData: CreateServiceRequest = {
        name: data.name,
        description: data.description || undefined,
        owner: data.owner,
        tags: tags,
        serviceType: data.serviceType,
        supportsDatabase: data.supportsDatabase,
        proxy: data.proxy,
      };
      const newService = await createService(createData);
      if (newService) {
        // Успешно создан - перенаправляем на страницу сервиса
        navigate(`/services/${newService.id}`);
      } else {
        setSubmitError('Не удалось создать сервис. Попробуйте еще раз.');
      }
    } catch (err) {
      setSubmitError('Произошла ошибка при создании сервиса');
    }
  };

  const handleCancel = () => {
    navigate('/services');
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      const newTags = [...tags, tagInput.trim()];
      setTags(newTags);
      setValue('tags', newTags);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    setValue('tags', newTags);
  };

  const handleTagInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button
              variant="ghost"
              onClick={handleCancel}
              className="p-2"
              aria-label="Назад к списку сервисов"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Новый сервис</h1>
              <p className="mt-2 text-gray-600">
                Создайте новый микросервис в API Registry
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Service Name */}
            <Input
              label="Название сервиса *"
              placeholder="Например: user-service"
              error={errors.name?.message}
              helperText="Уникальное название для идентификации сервиса"
              {...register('name')}
            />

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Описание
              </label>
              <textarea
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
                rows={4}
                placeholder="Краткое описание функциональности сервиса..."
                {...register('description')}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Опишите основную функциональность и назначение сервиса
              </p>
            </div>

            {/* Owner */}
            <Input
              label="Владелец *"
              placeholder="Например: backend-team"
              error={errors.owner?.message}
              helperText="Команда или разработчик, ответственный за сервис"
              {...register('owner')}
            />

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Теги *
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-primary-400 hover:bg-primary-200 hover:text-primary-500 focus:outline-none focus:bg-primary-200 focus:text-primary-500"
                    >
                      <svg className="w-2 h-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
                        <path strokeLinecap="round" strokeWidth="1.5" d="m1 1 6 6m0-6L1 7" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={handleTagInputKeyPress}
                  placeholder="Добавить тег..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-4 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                >
                  Добавить
                </button>
              </div>
              {errors.tags && (
                <p className="mt-1 text-sm text-red-600">{errors.tags.message}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Добавьте теги для категоризации сервиса (например: users, authentication, api)
              </p>
            </div>

            {/* Service Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Тип сервиса *
              </label>
              <select
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
                {...register('serviceType')}
              >
                <option value="APPLICATION">Приложение</option>
                <option value="DATABASE">База данных</option>
                <option value="QUEUE">Очередь сообщений</option>
                <option value="CACHE">Кэш</option>
                <option value="GATEWAY">Шлюз</option>
                <option value="MONITORING">Мониторинг</option>
              </select>
              {errors.serviceType && (
                <p className="mt-1 text-sm text-red-600">{errors.serviceType.message}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Выберите тип сервиса для правильной категоризации
              </p>
            </div>

            {/* Supports Database */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="supportsDatabase"
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                {...register('supportsDatabase')}
              />
              <label htmlFor="supportsDatabase" className="ml-2 block text-sm text-gray-900">
                Поддерживает базу данных
              </label>
            </div>

            {/* Proxy */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="proxy"
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                {...register('proxy')}
              />
              <label htmlFor="proxy" className="ml-2 block text-sm text-gray-900">
                Использует прокси
              </label>
            </div>

            {/* Error Display */}
            {(error || submitError) && (
              <div className="rounded-md bg-red-50 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Ошибка создания сервиса
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      {error?.message || submitError}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={loading}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={!isFormValid || loading}
              >
                Создать сервис
              </Button>
            </div>
          </form>
        </div>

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
                Рекомендации по созданию сервиса
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Используйте понятные и описательные названия сервисов</li>
                  <li>Укажите команду или разработчика, ответственного за сервис</li>
                  <li>Добавьте релевантные теги для упрощения поиска и категоризации</li>
                  <li>Выберите правильный тип сервиса для корректной классификации</li>
                  <li>Отметьте, если сервис работает с базой данных или использует прокси</li>
                  <li>После создания не забудьте добавить эндпоинты и настроить окружения</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};