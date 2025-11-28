import React, { useState } from 'react';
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
  version: yup
    .string()
    .required('Версия обязательна')
    .matches(/^\d+\.\d+\.\d+$/, 'Версия должна быть в формате X.Y.Z (например, 1.0.0)'),
});



export const CreateServicePage: React.FC = () => {
  const navigate = useNavigate();
  const { createService, loading, error } = useCreateService();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      description: '',
      version: '1.0.0',
    },
  });

  const onSubmit = async (data: any) => {
    setSubmitError(null);
    
    try {
      const createData: CreateServiceRequest = {
        name: data.name,
        description: data.description || undefined,
        version: data.version,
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

            {/* Version */}
            <Input
              label="Версия *"
              placeholder="1.0.0"
              error={errors.version?.message}
              helperText="Семантическая версия в формате MAJOR.MINOR.PATCH"
              {...register('version')}
            />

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
                disabled={!isValid || loading}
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
                  <li>Следуйте семантическому версионированию (SemVer)</li>
                  <li>Добавьте подробное описание функциональности</li>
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