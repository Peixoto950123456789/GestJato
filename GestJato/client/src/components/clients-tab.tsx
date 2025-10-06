import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, User, ChevronRight } from "lucide-react";

export default function ClientsTab() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: clients, isLoading } = useQuery({
    queryKey: ["/api/clients"]
  });

  const filteredClients = clients?.filter((client: any) =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const getGroupColor = (group: string) => {
    switch (group) {
      case 'Particular':
        return 'bg-secondary/10 text-secondary';
      case 'Empresa':
        return 'bg-accent/10 text-accent';
      case 'Frota':
        return 'bg-warning/10 text-warning';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div>
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4">
        <h1 className="text-xl font-bold">Clientes</h1>
        <p className="text-sm opacity-90">
          {clients?.length || 0} clientes cadastrados
        </p>
      </header>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar cliente..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-clients"
          />
        </div>
      </div>

      {/* Client List */}
      <div className="px-4 pb-4 space-y-3">
        {isLoading ? (
          // Loading skeleton
          [1, 2, 3].map((i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-muted"></div>
                  <div>
                    <div className="h-4 bg-muted rounded w-24 mb-1"></div>
                    <div className="h-3 bg-muted rounded w-16"></div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border">
                <div className="h-8 bg-muted rounded"></div>
                <div className="h-8 bg-muted rounded"></div>
                <div className="h-8 bg-muted rounded"></div>
              </div>
            </Card>
          ))
        ) : filteredClients.length === 0 ? (
          <Card className="p-6 text-center">
            <User className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">
              {searchQuery ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
            </p>
            <p className="text-sm text-muted-foreground">
              {searchQuery ? "Tente outro termo de busca" : "Adicione clientes através das ferramentas"}
            </p>
          </Card>
        ) : (
          filteredClients.map((client: any) => {
            const initials = client.name
              .split(' ')
              .map((word: string) => word[0])
              .join('')
              .substring(0, 2)
              .toUpperCase();

            return (
              <Card key={client.id} className="p-4 border border-border shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-xl font-bold text-primary">{initials}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{client.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getGroupColor(client.group)}`}>
                        {client.group}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
                
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Gasto</p>
                    <p className="text-sm font-bold text-primary">
                      R$ {parseFloat(client.totalSpent || 0).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Serviços</p>
                    <p className="text-sm font-bold text-foreground">
                      {client.serviceCount || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fiado</p>
                    <p className={`text-sm font-bold ${
                      parseFloat(client.creditAmount || 0) > 0 ? 'text-warning' : 'text-success'
                    }`}>
                      R$ {parseFloat(client.creditAmount || 0).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
