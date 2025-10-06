import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Clock, Camera, SprayCan } from "lucide-react";
import type { ServiceWithDetails } from "@shared/schema";

interface ServiceListProps {
  date: string;
}

export default function ServiceList({ date }: ServiceListProps) {
  const { data: services, isLoading } = useQuery({
    queryKey: ["/api/services", date],
  });

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}min` : ''}`;
    }
    return `${mins}min`;
  };

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case 'pix':
        return 'bg-success/10 text-success';
      case 'dinheiro':
        return 'bg-primary/10 text-primary';
      case 'cartao':
        return 'bg-secondary/10 text-secondary';
      case 'fiado':
        return 'bg-warning/10 text-warning';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'pix':
        return 'PIX';
      case 'dinheiro':
        return 'Dinheiro';
      case 'cartao':
        return 'Cartão';
      case 'fiado':
        return 'Fiado';
      default:
        return method;
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 pb-4 space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4 animate-pulse">
            <div className="h-4 bg-muted rounded mb-2"></div>
            <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-muted rounded w-1/2"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (!services || services.length === 0) {
    return (
      <div className="px-4 pb-4">
        <Card className="p-6 text-center">
          <SprayCan className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">Nenhum serviço registrado hoje</p>
          <p className="text-sm text-muted-foreground">
            Toque no botão + para adicionar o primeiro serviço
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="px-4 pb-4 space-y-3">
      {services.map((service: any) => (
        <Card key={service.services.id} className="service-card p-4 border border-border shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">
                {service.clients?.name || 'Cliente não encontrado'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {service.serviceTypes?.name || 'Serviço não encontrado'}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              getPaymentMethodColor(service.services.paymentMethod)
            }`}>
              {getPaymentMethodLabel(service.services.paymentMethod)}
            </span>
          </div>
          
          {service.services.observation && (
            <div className="flex items-center gap-2 mb-2">
              <SprayCan className="w-4 h-4 text-muted-foreground" />
              <p className="text-sm text-foreground">{service.services.observation}</p>
            </div>
          )}
          
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-muted-foreground text-xs">
                <Clock className="w-3 h-3" />
                <span>{formatDuration(service.services.duration)}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground text-xs">
                <Camera className="w-3 h-3" />
                <span>{service.services.photos?.length || 0} fotos</span>
              </div>
            </div>
            <p className="text-lg font-bold text-primary">
              R$ {parseFloat(service.services.value).toFixed(2).replace('.', ',')}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
