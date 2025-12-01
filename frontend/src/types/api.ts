// Базовые типы API
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Типы для сервисов
export interface Service {
  id: string;
  name: string;
  description?: string;
  version: string;
  status: 'active' | 'inactive' | 'deprecated';
  owner: string;
  tags: string[];
  serviceType: 'APPLICATION' | 'DATABASE' | 'QUEUE' | 'CACHE' | 'GATEWAY' | 'MONITORING';
  supportsDatabase: boolean;
  proxy: boolean;
  createdAt: string;
  updatedAt: string;
  environments: ServiceEnvironment[];
  endpoints: Endpoint[];
  dependencies: ServiceDependency[];
}

export interface ServiceEnvironment {
  id: string;
  serviceId: string;
  name: string;
  url: string;
  description?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// Типы для эндпоинтов
export interface Endpoint {
  id: string;
  serviceId: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description?: string;
  requestSchema?: JSONSchema;
  responseSchema?: JSONSchema;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JSONSchema {
  type: string;
  properties?: Record<string, any>;
  required?: string[];
  additionalProperties?: boolean;
  [key: string]: any;
}

// Типы для зависимостей
export interface ServiceDependency {
  id: string;
  serviceId: string;
  dependsOnServiceId: string;
  dependsOnService?: Service;
  type: 'sync' | 'async' | 'database';
  description?: string;
  createdAt: string;
}

// Типы для баз данных
export interface Database {
  id: string;
  name: string;
  type: 'postgresql' | 'mysql' | 'mongodb' | 'redis';
  host: string;
  port: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceDatabase {
  id: string;
  serviceId: string;
  databaseId: string;
  database?: Database;
  accessType: 'read' | 'write' | 'readwrite';
  description?: string;
  createdAt: string;
}

// Типы для форм
export interface CreateServiceRequest {
  name: string;
  description?: string;
  owner: string;
  tags: string[];
  serviceType: 'APPLICATION' | 'DATABASE' | 'QUEUE' | 'CACHE' | 'GATEWAY' | 'MONITORING';
  supportsDatabase: boolean;
  proxy: boolean;
}

export interface UpdateServiceRequest {
  name?: string;
  description?: string;
  version?: string;
  status?: 'active' | 'inactive' | 'deprecated';
  owner?: string;
  tags?: string[];
  serviceType?: 'APPLICATION' | 'DATABASE' | 'QUEUE' | 'CACHE' | 'GATEWAY' | 'MONITORING';
  supportsDatabase?: boolean;
  proxy?: boolean;
}

export interface CreateEndpointRequest {
  serviceId: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description?: string;
  requestSchema?: JSONSchema;
  responseSchema?: JSONSchema;
  isPublic: boolean;
}

export interface CreateEnvironmentRequest {
  serviceId: string;
  name: string;
  url: string;
  description?: string;
  isDefault: boolean;
}

// Типы для поиска
export interface SearchResult {
  type: 'service' | 'endpoint' | 'database';
  id: string;
  title: string;
  description?: string;
  url: string;
}

// Типы для ошибок
export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, any>;
}