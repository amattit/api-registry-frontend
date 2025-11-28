import { apiClient } from './api';
import {
  Service,
  CreateServiceRequest,
  UpdateServiceRequest,
  PaginatedResponse,
  ServiceEnvironment,
  CreateEnvironmentRequest,
  Endpoint,
  CreateEndpointRequest,
  ServiceDependency,
  Database,
  ServiceDatabase,
  SearchResult,
} from '../types/api';

// API для работы с сервисами
export const servicesApi = {
  // Получить список сервисов
  getServices: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) => {
    return apiClient.get<PaginatedResponse<Service>>('/services', params);
  },

  // Получить сервис по ID
  getService: async (id: string) => {
    return apiClient.get<Service>(`/services/${id}`);
  },

  // Создать новый сервис
  createService: async (data: CreateServiceRequest) => {
    return apiClient.post<Service>('/services', data);
  },

  // Обновить сервис
  updateService: async (id: string, data: UpdateServiceRequest) => {
    return apiClient.put<Service>(`/services/${id}`, data);
  },

  // Удалить сервис
  deleteService: async (id: string) => {
    return apiClient.delete(`/services/${id}`);
  },

  // Получить окружения сервиса
  getServiceEnvironments: async (serviceId: string) => {
    return apiClient.get<ServiceEnvironment[]>(`/services/${serviceId}/environments`);
  },

  // Создать окружение для сервиса
  createServiceEnvironment: async (data: CreateEnvironmentRequest) => {
    return apiClient.post<ServiceEnvironment>(`/services/${data.serviceId}/environments`, data);
  },

  // Обновить окружение
  updateServiceEnvironment: async (serviceId: string, environmentId: string, data: Partial<CreateEnvironmentRequest>) => {
    return apiClient.put<ServiceEnvironment>(`/services/${serviceId}/environments/${environmentId}`, data);
  },

  // Удалить окружение
  deleteServiceEnvironment: async (serviceId: string, environmentId: string) => {
    return apiClient.delete(`/services/${serviceId}/environments/${environmentId}`);
  },
};

// API для работы с эндпоинтами
export const endpointsApi = {
  // Получить эндпоинты сервиса
  getServiceEndpoints: async (serviceId: string) => {
    return apiClient.get<Endpoint[]>(`/services/${serviceId}/endpoints`);
  },

  // Получить эндпоинт по ID
  getEndpoint: async (serviceId: string, endpointId: string) => {
    return apiClient.get<Endpoint>(`/services/${serviceId}/endpoints/${endpointId}`);
  },

  // Создать эндпоинт
  createEndpoint: async (data: CreateEndpointRequest) => {
    return apiClient.post<Endpoint>(`/services/${data.serviceId}/endpoints`, data);
  },

  // Обновить эндпоинт
  updateEndpoint: async (serviceId: string, endpointId: string, data: Partial<CreateEndpointRequest>) => {
    return apiClient.put<Endpoint>(`/services/${serviceId}/endpoints/${endpointId}`, data);
  },

  // Удалить эндпоинт
  deleteEndpoint: async (serviceId: string, endpointId: string) => {
    return apiClient.delete(`/services/${serviceId}/endpoints/${endpointId}`);
  },
};

// API для работы с зависимостями
export const dependenciesApi = {
  // Получить зависимости сервиса
  getServiceDependencies: async (serviceId: string) => {
    return apiClient.get<ServiceDependency[]>(`/services/${serviceId}/dependencies`);
  },

  // Добавить зависимость
  addServiceDependency: async (serviceId: string, data: {
    dependsOnServiceId: string;
    type: 'sync' | 'async' | 'database';
    description?: string;
  }) => {
    return apiClient.post<ServiceDependency>(`/services/${serviceId}/dependencies`, data);
  },

  // Удалить зависимость
  removeServiceDependency: async (serviceId: string, dependencyId: string) => {
    return apiClient.delete(`/services/${serviceId}/dependencies/${dependencyId}`);
  },

  // Получить граф зависимостей
  getDependencyGraph: async () => {
    return apiClient.get<{
      nodes: Array<{ id: string; name: string; type: string }>;
      edges: Array<{ from: string; to: string; type: string }>;
    }>('/dependencies/graph');
  },
};

// API для работы с базами данных
export const databasesApi = {
  // Получить список баз данных
  getDatabases: async () => {
    return apiClient.get<Database[]>('/databases');
  },

  // Создать базу данных
  createDatabase: async (data: {
    name: string;
    type: 'postgresql' | 'mysql' | 'mongodb' | 'redis';
    host: string;
    port: number;
    description?: string;
  }) => {
    return apiClient.post<Database>('/databases', data);
  },

  // Получить связи сервиса с БД
  getServiceDatabases: async (serviceId: string) => {
    return apiClient.get<ServiceDatabase[]>(`/services/${serviceId}/databases`);
  },

  // Связать сервис с БД
  linkServiceDatabase: async (serviceId: string, data: {
    databaseId: string;
    accessType: 'read' | 'write' | 'readwrite';
    description?: string;
  }) => {
    return apiClient.post<ServiceDatabase>(`/services/${serviceId}/databases`, data);
  },

  // Удалить связь сервиса с БД
  unlinkServiceDatabase: async (serviceId: string, linkId: string) => {
    return apiClient.delete(`/services/${serviceId}/databases/${linkId}`);
  },
};

// API для поиска
export const searchApi = {
  // Глобальный поиск
  search: async (query: string, filters?: {
    types?: Array<'service' | 'endpoint' | 'database'>;
    limit?: number;
  }) => {
    return apiClient.get<SearchResult[]>('/search', { query, ...filters });
  },
};

// API для генерации OpenAPI
export const openApiApi = {
  // Генерировать OpenAPI спецификацию для сервиса
  generateOpenApiSpec: async (serviceId: string) => {
    return apiClient.get<any>(`/services/${serviceId}/openapi`);
  },

  // Экспортировать OpenAPI спецификацию
  exportOpenApiSpec: async (serviceId: string, format: 'json' | 'yaml' = 'json') => {
    return apiClient.get<string>(`/services/${serviceId}/openapi/export`, { format });
  },
};