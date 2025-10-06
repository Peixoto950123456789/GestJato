import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, ChevronDown, ChevronUp, Users, List, ChevronRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ManageSection() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", group: "Particular" });
  const [newServiceType, setNewServiceType] = useState({ name: "", defaultPrice: "" });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addClientMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/clients", data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Cliente adicionado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      setIsClientModalOpen(false);
      setNewClient({ name: "", group: "Particular" });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao adicionar cliente",
        variant: "destructive",
      });
    }
  });

  const addServiceTypeMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/service-types", {
        name: data.name,
        defaultPrice: data.defaultPrice ? parseFloat(data.defaultPrice) : null
      });
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Tipo de serviço adicionado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/service-types"] });
      setIsServiceModalOpen(false);
      setNewServiceType({ name: "", defaultPrice: "" });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao adicionar tipo de serviço",
        variant: "destructive",
      });
    }
  });

  const handleAddClient = () => {
    if (!newClient.name.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Informe o nome do cliente",
        variant: "destructive",
      });
      return;
    }
    addClientMutation.mutate(newClient);
  };

  const handleAddServiceType = () => {
    if (!newServiceType.name.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Informe o nome do serviço",
        variant: "destructive",
      });
      return;
    }
    addServiceTypeMutation.mutate(newServiceType);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader 
        className="p-4 border-b border-border bg-gradient-to-r from-muted-foreground to-foreground text-background cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6" />
            <h2 className="text-lg font-semibold">Gerenciar</h2>
          </div>
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="p-4 space-y-2">
          {/* Gerenciar Clientes */}
          <Dialog open={isClientModalOpen} onOpenChange={setIsClientModalOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-full flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80"
                data-testid="button-manage-clients"
              >
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">Gerenciar Clientes</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Cliente</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="clientName">Nome do Cliente</Label>
                  <Input
                    id="clientName"
                    value={newClient.name}
                    onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    placeholder="Ex: João Silva"
                    data-testid="input-client-name"
                  />
                </div>
                <div>
                  <Label htmlFor="clientGroup">Grupo</Label>
                  <Select value={newClient.group} onValueChange={(value) => setNewClient({ ...newClient, group: value })}>
                    <SelectTrigger data-testid="select-client-group">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Particular">Particular</SelectItem>
                      <SelectItem value="Empresa">Empresa</SelectItem>
                      <SelectItem value="Frota">Frota</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  onClick={handleAddClient} 
                  className="w-full"
                  disabled={addClientMutation.isPending}
                  data-testid="button-save-client"
                >
                  {addClientMutation.isPending ? "Salvando..." : "Salvar Cliente"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Gerenciar Serviços */}
          <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-full flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80"
                data-testid="button-manage-services"
              >
                <div className="flex items-center gap-3">
                  <List className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">Gerenciar Serviços</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Tipo de Serviço</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="serviceName">Nome do Serviço</Label>
                  <Input
                    id="serviceName"
                    value={newServiceType.name}
                    onChange={(e) => setNewServiceType({ ...newServiceType, name: e.target.value })}
                    placeholder="Ex: Lavagem Completa"
                    data-testid="input-service-name"
                  />
                </div>
                <div>
                  <Label htmlFor="servicePrice">Preço Padrão (opcional)</Label>
                  <Input
                    id="servicePrice"
                    type="number"
                    step="0.01"
                    value={newServiceType.defaultPrice}
                    onChange={(e) => setNewServiceType({ ...newServiceType, defaultPrice: e.target.value })}
                    placeholder="Ex: 50.00"
                    data-testid="input-service-price"
                  />
                </div>
                <Button 
                  onClick={handleAddServiceType} 
                  className="w-full"
                  disabled={addServiceTypeMutation.isPending}
                  data-testid="button-save-service-type"
                >
                  {addServiceTypeMutation.isPending ? "Salvando..." : "Salvar Serviço"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      )}
    </Card>
  );
}
