import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, ChevronDown, ChevronUp, Plus, AlertTriangle, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function InventorySection() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", quantity: "0", minQuantity: "5" });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: inventory } = useQuery({
    queryKey: ["/api/inventory"],
    enabled: isExpanded
  });

  const addProductMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/inventory", {
        name: data.name,
        quantity: parseInt(data.quantity),
        minQuantity: parseInt(data.minQuantity)
      });
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Produto adicionado ao estoque",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      setIsAddModalOpen(false);
      setNewProduct({ name: "", quantity: "0", minQuantity: "5" });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao adicionar produto",
        variant: "destructive",
      });
    }
  });

  const handleAddProduct = () => {
    if (!newProduct.name.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Informe o nome do produto",
        variant: "destructive",
      });
      return;
    }
    addProductMutation.mutate(newProduct);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader 
        className="p-4 border-b border-border bg-gradient-to-r from-secondary to-accent text-secondary-foreground cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package className="w-6 h-6" />
            <h2 className="text-lg font-semibold">Estoque</h2>
          </div>
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="p-4">
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="w-full bg-secondary text-secondary-foreground mb-3 hover:bg-secondary/90" data-testid="button-add-product">
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Produto
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Produto</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="productName">Nome do Produto</Label>
                  <Input
                    id="productName"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="Ex: Shampoo Automotivo"
                    data-testid="input-product-name"
                  />
                </div>
                <div>
                  <Label htmlFor="quantity">Quantidade Inicial</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={newProduct.quantity}
                    onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })}
                    data-testid="input-product-quantity"
                  />
                </div>
                <div>
                  <Label htmlFor="minQuantity">Quantidade Mínima (Alerta)</Label>
                  <Input
                    id="minQuantity"
                    type="number"
                    value={newProduct.minQuantity}
                    onChange={(e) => setNewProduct({ ...newProduct, minQuantity: e.target.value })}
                    data-testid="input-product-min-quantity"
                  />
                </div>
                <Button 
                  onClick={handleAddProduct} 
                  className="w-full"
                  disabled={addProductMutation.isPending}
                  data-testid="button-save-product"
                >
                  {addProductMutation.isPending ? "Salvando..." : "Salvar Produto"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          
          {inventory && inventory.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nenhum produto no estoque
            </p>
          ) : (
            inventory?.map((product: any) => {
              const isLowStock = product.quantity <= product.minQuantity;
              
              return (
                <div key={product.id} className="flex justify-between items-center p-3 bg-muted rounded-lg mb-2">
                  <div className="flex items-center gap-3">
                    <Package className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {product.lastUsed 
                          ? `Último uso: ${new Date(product.lastUsed).toLocaleDateString('pt-BR')}` 
                          : 'Nunca usado'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">
                      {product.quantity} unidades
                    </p>
                    <div className="flex items-center gap-1">
                      {isLowStock ? (
                        <>
                          <AlertTriangle className="w-3 h-3 text-destructive" />
                          <span className="text-xs text-destructive">Estoque Baixo!</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-3 h-3 text-success" />
                          <span className="text-xs text-success">Estoque OK</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      )}
    </Card>
  );
}
