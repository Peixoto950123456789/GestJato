import CashboxSection from "./cashbox-section";
import InventorySection from "./inventory-section";
import ReportsSection from "./reports-section";
import ManageSection from "./manage-section";

export default function ToolsTab() {
  return (
    <div>
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4">
        <h1 className="text-xl font-bold">Ferramentas</h1>
      </header>

      {/* Tools Menu */}
      <div className="p-4 space-y-3">
        <CashboxSection />
        <InventorySection />
        <ReportsSection />
        <ManageSection />
      </div>
    </div>
  );
}
