import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PieChart, ChevronDown, ChevronUp } from "lucide-react";

export default function ReportsSection() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [dateFilter, setDateFilter] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Início do ano
    endDate: new Date().toISOString().split('T')[0] // Hoje
  });

  const { data: periodReport } = useQuery({
    queryKey: ["/api/reports/period", dateFilter.startDate, dateFilter.endDate],
    enabled: isExpanded && dateFilter.startDate && dateFilter.endDate
  });

  const getPaymentMethodLabel = (method: string) => {
    const labels: { [key: string]: string } = {
      'pix': 'PIX',
      'dinheiro': 'Dinheiro',
      'cartao': 'Cartão',
      'fiado': 'Fiado'
    };
    return labels[method] || method;
  };

  const getPaymentMethodColor = (method: string) => {
    const colors: { [key: string]: string } = {
      'pix': 'bg-success',
      'dinheiro': 'bg-primary',
      'cartao': 'bg-secondary',
      'fiado': 'bg-warning'
    };
    return colors[method] || 'bg-muted-foreground';
  };

  const calculatePercentage = (value: string, total: string) => {
    const percentage = (parseFloat(value) / parseFloat(total)) * 100;
    return isNaN(percentage) ? 0 : Math.round(percentage);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader 
        className="p-4 border-b border-border bg-gradient-to-r from-accent to-primary text-accent-foreground cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PieChart className="w-6 h-6" />
            <h2 className="text-lg font-semibold">Relatórios</h2>
          </div>
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="p-4">
          {/* Filtro de Período */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <Label className="text-xs text-muted-foreground">De:</Label>
              <Input
                type="date"
                value={dateFilter.startDate}
                onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
                className="text-sm"
                data-testid="input-start-date"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Até:</Label>
              <Input
                type="date"
                value={dateFilter.endDate}
                onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
                className="text-sm"
                data-testid="input-end-date"
              />
            </div>
          </div>

          {/* Métricas */}
          <div className="space-y-3">
            <div className="bg-muted rounded-lg p-3">
              <p className="text-sm text-muted-foreground">💰 Receita Total</p>
              <p className="text-2xl font-bold text-primary">
                R$ {periodReport?.totalRevenue ? parseFloat(periodReport.totalRevenue).toFixed(2).replace('.', ',') : "0,00"}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Ticket Médio</p>
                <p className="text-xl font-bold text-foreground">
                  R$ {periodReport?.averageTicket ? parseFloat(periodReport.averageTicket).toFixed(2).replace('.', ',') : "0,00"}
                </p>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Total de Serviços</p>
                <p className="text-xl font-bold text-foreground">
                  {periodReport?.serviceCount || 0}
                </p>
              </div>
            </div>

            {/* Gráfico de Formas de Pagamento */}
            <div className="mt-4">
              <h3 className="font-semibold mb-2 text-foreground">Formas de Pagamento</h3>
              
              {periodReport?.paymentMethodStats && periodReport.paymentMethodStats.length > 0 ? (
                <div className="space-y-2">
                  {periodReport.paymentMethodStats.map((stat: any) => {
                    const percentage = calculatePercentage(stat.total, periodReport.totalRevenue);
                    
                    return (
                      <div key={stat.paymentMethod} className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getPaymentMethodColor(stat.paymentMethod)}`}></div>
                          <span className="text-sm">{getPaymentMethodLabel(stat.paymentMethod)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{percentage}%</span>
                          <span className="text-xs text-muted-foreground">
                            (R$ {parseFloat(stat.total).toFixed(2).replace('.', ',')})
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 bg-muted rounded-lg">
                  <div className="text-center text-muted-foreground">
                    <PieChart className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Nenhum dado para exibir</p>
                    <p className="text-xs">Ajuste o período do filtro</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
