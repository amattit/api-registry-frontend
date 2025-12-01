import { useState, useEffect, useCallback } from 'react';
import { servicesApi } from '../services/servicesApi';
import { Service, CreateServiceRequest, UpdateServiceRequest, ApiError } from '../types/api';

// Хук для работы со списком сервисов
export const useServices = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}) => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await servicesApi.getServices(params);
      setServices(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err as ApiError);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const refetch = useCallback(() => {
    fetchServices();
  }, [fetchServices]);

  return {
    services,
    loading,
    error,
    pagination,
    refetch,
  };
};

// Хук для работы с отдельным сервисом
export const useService = (id: string | null) => {
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchService = useCallback(async () => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await servicesApi.getService(id);
      setService(response.data);
    } catch (err) {
      setError(err as ApiError);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchService();
  }, [fetchService]);

  const refetch = useCallback(() => {
    fetchService();
  }, [fetchService]);

  return {
    service,
    loading,
    error,
    refetch,
  };
};

// Хук для создания сервиса
export const useCreateService = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const createService = useCallback(async (data: CreateServiceRequest): Promise<Service | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await servicesApi.createService(data);
      return response.data;
    } catch (err) {
      setError(err as ApiError);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createService,
    loading,
    error,
  };
};

// Хук для обновления сервиса
export const useUpdateService = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const updateService = useCallback(async (id: string, data: UpdateServiceRequest): Promise<Service | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await servicesApi.updateService(id, data);
      return response.data;
    } catch (err) {
      setError(err as ApiError);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    updateService,
    loading,
    error,
  };
};

// Хук для удаления сервиса
export const useDeleteService = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const deleteService = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      await servicesApi.deleteService(id);
      return true;
    } catch (err) {
      setError(err as ApiError);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    deleteService,
    loading,
    error,
  };
};