import { 
  clients, 
  serviceTypes, 
  inventoryProducts, 
  services, 
  serviceProductUsage,
  type Client,
  type ServiceType, 
  type InventoryProduct, 
  type Service,
  type ServiceProductUsage,
  type InsertClient,
  type InsertServiceType,
  type InsertInventoryProduct,
  type InsertService,
  type InsertServiceProductUsage,
  type ServiceWithDetails,
  type ClientWithStats
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql, sum } from "drizzle-orm";

export interface IStorage {
  // Clientes
  getClients(): Promise<Client[]>;
  getClientsWithStats(): Promise<ClientWithStats[]>;
  getClient(id: number): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: number, client: Partial<InsertClient>): Promise<Client>;
  
  // Tipos de Serviços
  getServiceTypes(): Promise<ServiceType[]>;
  createServiceType(serviceType: InsertServiceType): Promise<ServiceType>;
  
  // Produtos de Estoque
  getInventoryProducts(): Promise<InventoryProduct[]>;
  createInventoryProduct(product: InsertInventoryProduct): Promise<InventoryProduct>;
  updateInventoryProduct(id: number, product: Partial<InsertInventoryProduct>): Promise<InventoryProduct>;
  
  // Serviços
  getServices(): Promise<ServiceWithDetails[]>;
  getServicesByDate(date: string): Promise<ServiceWithDetails[]>;
  getServicesByClient(clientId: number): Promise<ServiceWithDetails[]>;
  createService(service: InsertService): Promise<Service>;
  markServiceAsPaid(id: number): Promise<Service>;
  
  // Relatórios
  getDailyStats(date: string): Promise<{
    totalRevenue: string;
    serviceCount: number;
    cashInHand: string;
    creditAmount: string;
  }>;
  
  getRevenueByPeriod(startDate: string, endDate: string): Promise<{
    totalRevenue: string;
    averageTicket: string;
    serviceCount: number;
    paymentMethodStats: any[];
  }>;
}

export class DatabaseStorage implements IStorage {
  // Clientes
  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(clients.name);
  }

  async getClientsWithStats(): Promise<ClientWithStats[]> {
    const result = await db
      .select({
        id: clients.id,
        name: clients.name,
        group: clients.group,
        createdAt: clients.createdAt,
        totalSpent: sql<string>`COALESCE(SUM(CASE WHEN ${services.isPaid} = true THEN ${services.value} ELSE 0 END), 0)`,
        serviceCount: sql<number>`COUNT(${services.id})`,
        creditAmount: sql<string>`COALESCE(SUM(CASE WHEN ${services.isPaid} = false THEN ${services.value} ELSE 0 END), 0)`,
      })
      .from(clients)
      .leftJoin(services, eq(clients.id, services.clientId))
      .groupBy(clients.id, clients.name, clients.group, clients.createdAt)
      .orderBy(clients.name);

    return result;
  }

  async getClient(id: number): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async updateClient(id: number, client: Partial<InsertClient>): Promise<Client> {
    const [updatedClient] = await db.update(clients).set(client).where(eq(clients.id, id)).returning();
    return updatedClient;
  }

  // Tipos de Serviços
  async getServiceTypes(): Promise<ServiceType[]> {
    return await db.select().from(serviceTypes).orderBy(serviceTypes.name);
  }

  async createServiceType(serviceType: InsertServiceType): Promise<ServiceType> {
    const [newServiceType] = await db.insert(serviceTypes).values(serviceType).returning();
    return newServiceType;
  }

  // Produtos de Estoque
  async getInventoryProducts(): Promise<InventoryProduct[]> {
    return await db.select().from(inventoryProducts).orderBy(inventoryProducts.name);
  }

  async createInventoryProduct(product: InsertInventoryProduct): Promise<InventoryProduct> {
    const [newProduct] = await db.insert(inventoryProducts).values(product).returning();
    return newProduct;
  }

  async updateInventoryProduct(id: number, product: Partial<InsertInventoryProduct>): Promise<InventoryProduct> {
    const [updatedProduct] = await db.update(inventoryProducts).set(product).where(eq(inventoryProducts.id, id)).returning();
    return updatedProduct;
  }

  // Serviços
  async getServices(): Promise<ServiceWithDetails[]> {
    return await db
      .select()
      .from(services)
      .leftJoin(clients, eq(services.clientId, clients.id))
      .leftJoin(serviceTypes, eq(services.serviceTypeId, serviceTypes.id))
      .orderBy(desc(services.createdAt));
  }

  async getServicesByDate(date: string): Promise<ServiceWithDetails[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await db
      .select()
      .from(services)
      .leftJoin(clients, eq(services.clientId, clients.id))
      .leftJoin(serviceTypes, eq(services.serviceTypeId, serviceTypes.id))
      .where(and(
        gte(services.createdAt, startOfDay),
        lte(services.createdAt, endOfDay)
      ))
      .orderBy(desc(services.createdAt));
  }

  async getServicesByClient(clientId: number): Promise<ServiceWithDetails[]> {
    return await db
      .select()
      .from(services)
      .leftJoin(clients, eq(services.clientId, clients.id))
      .leftJoin(serviceTypes, eq(services.serviceTypeId, serviceTypes.id))
      .where(eq(services.clientId, clientId))
      .orderBy(desc(services.createdAt));
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values({
      ...service,
      isPaid: service.paymentMethod !== 'fiado'
    }).returning();
    return newService;
  }

  async markServiceAsPaid(id: number): Promise<Service> {
    const [updatedService] = await db
      .update(services)
      .set({ isPaid: true, paidAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    return updatedService;
  }

  // Relatórios
  async getDailyStats(date: string): Promise<{
    totalRevenue: string;
    serviceCount: number;
    cashInHand: string;
    creditAmount: string;
  }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const [result] = await db
      .select({
        totalRevenue: sql<string>`COALESCE(SUM(${services.value}), 0)`,
        serviceCount: sql<number>`COUNT(${services.id})`,
        cashInHand: sql<string>`COALESCE(SUM(CASE WHEN ${services.isPaid} = true THEN ${services.value} ELSE 0 END), 0)`,
        creditAmount: sql<string>`COALESCE(SUM(CASE WHEN ${services.isPaid} = false THEN ${services.value} ELSE 0 END), 0)`,
      })
      .from(services)
      .where(and(
        gte(services.createdAt, startOfDay),
        lte(services.createdAt, endOfDay)
      ));

    return result;
  }

  async getRevenueByPeriod(startDate: string, endDate: string): Promise<{
    totalRevenue: string;
    averageTicket: string;
    serviceCount: number;
    paymentMethodStats: any[];
  }> {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const [totalStats] = await db
      .select({
        totalRevenue: sql<string>`COALESCE(SUM(${services.value}), 0)`,
        serviceCount: sql<number>`COUNT(${services.id})`,
        averageTicket: sql<string>`COALESCE(AVG(${services.value}), 0)`,
      })
      .from(services)
      .where(and(
        gte(services.createdAt, start),
        lte(services.createdAt, end)
      ));

    const paymentMethodStats = await db
      .select({
        paymentMethod: services.paymentMethod,
        total: sql<string>`SUM(${services.value})`,
        count: sql<number>`COUNT(${services.id})`,
      })
      .from(services)
      .where(and(
        gte(services.createdAt, start),
        lte(services.createdAt, end)
      ))
      .groupBy(services.paymentMethod);

    return {
      ...totalStats,
      paymentMethodStats,
    };
  }
}

export const storage = new DatabaseStorage();
