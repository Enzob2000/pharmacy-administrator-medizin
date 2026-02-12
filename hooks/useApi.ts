import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/axios";

export function useApiQuery<T>(key: any[], endpoint: string, options = {}) {
  return useQuery<T>({
    queryKey: key,
    queryFn: async () => {
      try {
        const response = await api.get(endpoint);

        const finalData =
          response.data?.result || response.data?.data || response.data;

        return finalData;
      } catch (error: any) {
        throw error;
      }
    },
    ...options,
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
