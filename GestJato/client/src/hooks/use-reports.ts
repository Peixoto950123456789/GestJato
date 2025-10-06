import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function useDailyStats(date: string) {
  return useQuery({
    queryKey: ["/api/reports/daily", date],
    enabled: !!date,
  });
}

export function usePeriodReport(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ["/api/reports/period", startDate, endDate],
    enabled: !!startDate && !!endDate,
  });
}

export function useCreateBackup() {
  return useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/backup", {});
    }
  });
}
