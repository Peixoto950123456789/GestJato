import { useState } from "react";
import BottomNavigation from "@/components/bottom-navigation";
import ServiceList from "@/components/service-list";
import ToolsTab from "@/components/tools-tab";
import ClientsTab from "@/components/clients-tab";
import NewServiceModal from "@/components/new-service-modal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { formatDate } from "@/lib/date-utils";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const [activeTab, setActiveTab] = useState("servicos");
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];

  const { data: dailyStats } = useQuery({
    queryKey: ["/api/reports/daily", today],
    enabled: activeTab === "servicos"
  });

  const renderTabContent = () => {
    switch (activeTab) {
      case "servicos":
        return (
          <div>
            {/* Header */}
            <header className="bg-primary text-primary-foreground p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-xl font-bold">Serviços do Dia</h1>
                  <p className="text-sm opacity-90">
                    {formatDate(new Date())}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-90">Total do Dia</p>
                  <p className="text-2xl font-bold">
                    R$ {dailyStats?.totalRevenue || "0,00"}
                  </p>
                </div>
              </div>
            </header>

            {/* Stats Cards */}
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-card rounded-lg p-3 border border-border">
                  <p className="text-xs text-muted-foreground">Serviços</p>
                  <p className="text-2xl font-bold text-foreground">
                    {dailyStats?.serviceCount || 0}
                  </p>
                </div>
                <div className="bg-card rounded-lg p-3 border border-border">
                  <p className="text-xs text-muted-foreground">Em Mãos</p>
                  <p className="text-2xl font-bold text-success">
                    R$ {dailyStats?.cashInHand || "0"}
                  </p>
                </div>
                <div className="bg-card rounded-lg p-3 border border-border">
                  <p className="text-xs text-muted-foreground">Fiado</p>
                  <p className="text-2xl font-bold text-warning">
                    R$ {dailyStats?.creditAmount || "0"}
                  </p>
                </div>
              </div>
            </div>

            <ServiceList date={today} />
          </div>
        );
      case "ferramentas":
        return <ToolsTab />;
      case "clientes":
        return <ClientsTab />;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-md mx-auto relative">
      {renderTabContent()}

      {/* FAB - Floating Action Button */}
      <Button
        className="fab w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center"
        onClick={() => setIsModalOpen(true)}
        data-testid="button-add-service"
      >
        <Plus className="w-6 h-6" />
      </Button>

      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <NewServiceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
