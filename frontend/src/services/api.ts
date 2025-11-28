import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { ApiResponse, ApiError } from '../types/api';

// Базовый API клиент
class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string = process.env.REACT_APP_API_URL || 'http://localhost:8080') {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Добавляем токен авторизации если есть
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error: AxiosError) => {
        const apiError: ApiError = {
          message: 'Произошла ошибка при выполнении запроса',
          code: 'UNKNOWN_ERROR',
        };

        if (error.response) {
          // Сервер ответил с кодом ошибки
          const { status, data } = error.response;
          
          switch (status) {
            case 400:
              apiError.message = 'Неверные данные запроса';
              apiError.code = 'BAD_REQUEST';
              break;
            case 401:
              apiError.message = 'Необходима авторизация';
              apiError.code = 'UNAUTHORIZED';
              // Перенаправляем на страницу входа
              window.location.href = '/login';
              break;
            case 403:
              apiError.message = 'Недостаточно прав доступа';
              apiError.code = 'FORBIDDEN';
              break;
            case 404:
              apiError.message = 'Ресурс не найден';
              apiError.code = 'NOT_FOUND';
              break;
            case 500:
              apiError.message = 'Внутренняя ошибка сервера';
              apiError.code = 'INTERNAL_SERVER_ERROR';
              break;
            default:
              apiError.message = (data as any)?.message || 'Неизвестная ошибка сервера';
              apiError.code = (data as any)?.code || 'SERVER_ERROR';
          }

          if ((data as any)?.details) {
            apiError.details = (data as any).details;
          }
        } else if (error.request) {
          // Запрос был отправлен, но ответ не получен
          apiError.message = 'Сервер не отвечает. Проверьте подключение к интернету.';
          apiError.code = 'NETWORK_ERROR';
        }

        return Promise.reject(apiError);
      }
    );
  }

  // Базовые HTTP методы
  async get<T>(url: string, params?: any): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data);
    return response.data;
  }

  async patch<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.patch<ApiResponse<T>>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url);
    return response.data;
  }
}

// Экспортируем единственный экземпляр
export const apiClient = new ApiClient();
export default apiClient;