import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function useServices(date?: string) {
  return useQuery({
    queryKey: date ? ["/api/services", date] : ["/api/services"],
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: FormData) => {
      return await apiRequest("POST", "/api/services", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/daily"] });
    }
  });
}

export function useMarkServiceAsPaid() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (serviceId: number) => {
      return await apiRequest("PATCH", `/api/services/${serviceId}/pay`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/daily"] });
    }
  });
}
