import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScanBarcode, ChevronDown, ChevronUp } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function CashboxSection() {
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const today = new Date().toISOString().split('T')[0];

  const { data: dailyStats } = useQuery({
    queryKey: ["/api/reports/daily", today]
  });

  const { data: services } = useQuery({
    queryKey: ["/api/services", today]
  });

  const markAsPaidMutation = useMutation({
    mutationFn: async (serviceId: number) => {
      return await apiRequest("PATCH", `/api/services/${serviceId}/pay`, {});
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Serviço marcado como pago",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/daily"] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao marcar serviço como pago",
        variant: "destructive",
      });
    }
  });

  const unpaidServices = services?.filter((service: any) => 
    service.services.paymentMethod === 'fiado' && !service.services.isPaid
  ) || [];

  return (
    <Card className="overflow-hidden">
      <CardHeader 
        className="p-4 border-b border-border bg-gradient-to-r from-primary to-secondary text-primary-foreground cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ScanBarcode className="w-6 h-6" />
            <h2 className="text-lg font-semibold">Caixa</h2>
          </div>
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="p-4 space-y-3">
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <div>
              <p className="text-sm text-muted-foreground">💵 Em Mãos</p>
              <p className="text-xl font-bold text-success">
                R$ {dailyStats?.cashInHand || "0,00"}
              </p>
              <p className="text-xs text-muted-foreground">Dinheiro + PIX + Cartão</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">🧾 Fiado</p>
              <p className="text-xl font-bold text-warning">
                R$ {dailyStats?.creditAmount || "0,00"}
              </p>
            </div>
          </div>
          
          <div className="bg-muted rounded-lg p-3">
            <p className="text-sm text-muted-foreground">📊 Total Geral</p>
            <p className="text-2xl font-bold text-primary">
              R$ {dailyStats?.totalRevenue || "0,00"}
            </p>
          </div>
          
          {/* Lista de Fiados */}
          <div className="pt-2">
            <h3 className="font-semibold mb-2 text-foreground">Fiados Pendentes</h3>
            {unpaidServices.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhum fiado pendente
              </p>
            ) : (
              unpaidServices.map((service: any) => (
                <div key={service.services.id} className="flex justify-between items-center p-3 bg-muted rounded-lg mb-2">
                  <div>
                    <p className="font-medium text-foreground">
                      {service.clients?.name || 'Cliente não encontrado'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(service.services.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-warning">
                      R$ {parseFloat(service.services.value).toFixed(2).replace('.', ',')}
                    </p>
                    <Button
                      size="sm"
                      variant="link"
                      className="text-xs text-success hover:underline p-0 h-auto"
                      onClick={() => markAsPaidMutation.mutate(service.services.id)}
                      disabled={markAsPaidMutation.isPending}
                      data-testid={`button-mark-paid-${service.services.id}`}
                    >
                      {markAsPaidMutation.isPending ? "Marcando..." : "Marcar Pago"}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
