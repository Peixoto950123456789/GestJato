import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function useClients() {
  return useQuery({
    queryKey: ["/api/clients"],
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { name: string; group: string }) => {
      return await apiRequest("POST", "/api/clients", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
    }
  });
}

export function useClientServices(clientId: number) {
  return useQuery({
    queryKey: ["/api/clients", clientId, "services"],
    enabled: !!clientId,
  });
}
