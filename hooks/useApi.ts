import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

export function useApiQuery<T>(
  key: any[],
  endpoint: string,
  options: {
    method?: "GET" | "POST";
    body?: any;
    params?: any;
    [key: string]: any;
  } = {},
) {
  const { method = "GET", body, params, ...queryOptions } = options;

  return useQuery<T>({
    queryKey: [...key, method, body, params],
    queryFn: async () => {
      try {
        const response =
          method === "POST"
            ? await api.post(endpoint, body)
            : await api.get(endpoint, { params });

        const finalData =
          response.data?.result || response.data?.data || response.data;

        return finalData;
      } catch (error: any) {
        throw error;
      }
    },
    ...queryOptions,
  });
}

/**
 * Hook generico para mutaciones (POST, PUT, DELETE)
 */
export function useApiMutation<T, B = any>(
  method: "post" | "put" | "delete",
  endpoint?: string,
  options: any = {},
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ url, body }: { url?: string; body?: B }) => {
      const targetUrl = url || endpoint;
      if (!targetUrl) throw new Error("No endpoint provided for mutation");

      const response =
        method === "delete"
          ? await api.delete(targetUrl)
          : await api[method](targetUrl, body);

      return response.data;
    },
    ...options,
    onSuccess: (...args: any[]) => {
      queryClient.invalidateQueries();
      if (options.onSuccess) options.onSuccess(...args);
    },
  });
}
