import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { X, Camera, DollarSign, CreditCard, QrCode, FileText, Banknote } from "lucide-react";

interface NewServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ServiceForm {
  clientId: string;
  serviceTypeId: string;
  value: string;
  paymentMethod: string;
  observation: string;
  hours: string;
  minutes: string;
  photos: File[];
}

export default function NewServiceModal({ isOpen, onClose }: NewServiceModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<ServiceForm>({
    clientId: "",
    serviceTypeId: "",
    value: "",
    paymentMethod: "",
    observation: "",
    hours: "0",
    minutes: "30",
    photos: []
  });

  const { data: clients } = useQuery({
    queryKey: ["/api/clients"],
    enabled: isOpen
  });

  const { data: serviceTypes } = useQuery({
    queryKey: ["/api/service-types"],
    enabled: isOpen
  });

  const createServiceMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return await apiRequest("POST", "/api/services", data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Serviço registrado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/daily"] });
      onClose();
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao registrar serviço",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setFormData({
      clientId: "",
      serviceTypeId: "",
      value: "",
      paymentMethod: "",
      observation: "",
      hours: "0",
      minutes: "30",
      photos: []
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.clientId || !formData.serviceTypeId || !formData.value || !formData.paymentMethod) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("clientId", formData.clientId);
    formDataToSend.append("serviceTypeId", formData.serviceTypeId);
    formDataToSend.append("value", formData.value);
    formDataToSend.append("paymentMethod", formData.paymentMethod);
    formDataToSend.append("observation", formData.observation);
    
    const totalMinutes = parseInt(formData.hours) * 60 + parseInt(formData.minutes);
    formDataToSend.append("duration", totalMinutes.toString());

    formData.photos.forEach((photo, index) => {
      formDataToSend.append("photos", photo);
    });

    createServiceMutation.mutate(formDataToSend);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const files = e.target.files;
    if (files && files[0]) {
      const newPhotos = [...formData.photos];
      newPhotos[index] = files[0];
      setFormData({ ...formData, photos: newPhotos });
    }
  };

  const paymentMethods = [
    { id: "dinheiro", label: "Dinheiro", icon: Banknote },
    { id: "pix", label: "PIX", icon: QrCode },
    { id: "cartao", label: "Cartão", icon: CreditCard },
    { id: "fiado", label: "Fiado", icon: FileText },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            Novo Serviço
            <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-modal">
              <X className="w-4 h-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cliente */}
          <div>
            <Label htmlFor="clientId">1. Cliente *</Label>
            <Select value={formData.clientId} onValueChange={(value) => setFormData({ ...formData, clientId: value })}>
              <SelectTrigger data-testid="select-client">
                <SelectValue placeholder="Selecione um cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients?.map((client: any) => (
                  <SelectItem key={client.id} value={client.id.toString()}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Serviço */}
          <div>
            <Label htmlFor="serviceTypeId">2. Serviço *</Label>
            <Select value={formData.serviceTypeId} onValueChange={(value) => setFormData({ ...formData, serviceTypeId: value })}>
              <SelectTrigger data-testid="select-service-type">
                <SelectValue placeholder="Selecione um serviço" />
              </SelectTrigger>
              <SelectContent>
                {serviceTypes?.map((serviceType: any) => (
                  <SelectItem key={serviceType.id} value={serviceType.id.toString()}>
                    {serviceType.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Valor */}
          <div>
            <Label htmlFor="value">3. Valor *</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="value"
                type="number"
                step="0.01"
                placeholder="0,00"
                className="pl-10"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                data-testid="input-value"
              />
            </div>
          </div>

          {/* Pagamento */}
          <div>
            <Label>4. Forma de Pagamento *</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = formData.paymentMethod === method.id;
                return (
                  <Button
                    key={method.id}
                    type="button"
                    variant="outline"
                    className={`py-6 px-4 flex flex-col items-center gap-2 ${
                      isSelected 
                        ? method.id === 'fiado' 
                          ? 'border-warning bg-warning/5 text-warning' 
                          : 'border-primary bg-primary/5 text-primary'
                        : 'border-border hover:border-primary hover:bg-primary/5'
                    }`}
                    onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                    data-testid={`button-payment-${method.id}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{method.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Observação */}
          <div>
            <Label htmlFor="observation">5. Observação (opcional)</Label>
            <Textarea
              id="observation"
              rows={3}
              placeholder="Ex: Cliente pediu atenção especial nos bancos..."
              value={formData.observation}
              onChange={(e) => setFormData({ ...formData, observation: e.target.value })}
              data-testid="textarea-observation"
            />
          </div>

          {/* Fotos */}
          <div>
            <Label>6. Fotos (até 2)</Label>
            <div className="grid grid-cols-2 gap-3 mt-2">
              {[0, 1].map((index) => (
                <div key={index}>
                  <Label 
                    htmlFor={`photo-${index}`}
                    className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-all min-h-24"
                  >
                    <input
                      id={`photo-${index}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoChange(e, index)}
                      data-testid={`input-photo-${index}`}
                    />
                    <Camera className="w-6 h-6 text-muted-foreground mb-1" />
                    <span className="text-sm text-muted-foreground">
                      {index === 0 ? 'Antes' : 'Depois'}
                    </span>
                    {formData.photos[index] && (
                      <span className="text-xs text-success mt-1">
                        {formData.photos[index].name}
                      </span>
                    )}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Tempo */}
          <div>
            <Label>7. Tempo Gasto</Label>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <Label htmlFor="hours" className="text-xs text-muted-foreground">Horas</Label>
                <Input
                  id="hours"
                  type="number"
                  min="0"
                  max="23"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  data-testid="input-hours"
                />
              </div>
              <div>
                <Label htmlFor="minutes" className="text-xs text-muted-foreground">Minutos</Label>
                <Input
                  id="minutes"
                  type="number"
                  min="0"
                  max="59"
                  value={formData.minutes}
                  onChange={(e) => setFormData({ ...formData, minutes: e.target.value })}
                  data-testid="input-minutes"
                />
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-primary text-primary-foreground py-6 text-lg font-semibold"
            disabled={createServiceMutation.isPending}
            data-testid="button-save-service"
          >
            {createServiceMutation.isPending ? "Salvando..." : "Salvar Serviço"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
