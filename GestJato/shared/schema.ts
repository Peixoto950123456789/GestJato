import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, json, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Clientes
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  group: text("group").notNull(), // Particular, Empresa, Frota
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tipos de Serviços
export const serviceTypes = pgTable("service_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  defaultPrice: decimal("default_price", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Produtos de Estoque
export const inventoryProducts = pgTable("inventory_products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull().default(0),
  minQuantity: integer("min_quantity").notNull().default(5),
  lastUsed: timestamp("last_used"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Serviços
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  serviceTypeId: integer("service_type_id").notNull(),
  value: decimal("value", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").notNull(), // dinheiro, pix, cartao, fiado
  observation: text("observation"),
  duration: integer("duration_minutes").notNull(), // em minutos
  photos: json("photos").$type<string[]>().default([]),
  isPaid: boolean("is_paid").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
});

// Uso de Produtos em Serviços
export const serviceProductUsage = pgTable("service_product_usage", {
  id: serial("id").primaryKey(),
  serviceId: integer("service_id").notNull(),
  productId: integer("product_id").notNull(),
  quantityUsed: integer("quantity_used").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relações
export const clientsRelations = relations(clients, ({ many }) => ({
  services: many(services),
}));

export const serviceTypesRelations = relations(serviceTypes, ({ many }) => ({
  services: many(services),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  client: one(clients, {
    fields: [services.clientId],
    references: [clients.id],
  }),
  serviceType: one(serviceTypes, {
    fields: [services.serviceTypeId],
    references: [serviceTypes.id],
  }),
  productUsages: many(serviceProductUsage),
}));

export const inventoryProductsRelations = relations(inventoryProducts, ({ many }) => ({
  usages: many(serviceProductUsage),
}));

export const serviceProductUsageRelations = relations(serviceProductUsage, ({ one }) => ({
  service: one(services, {
    fields: [serviceProductUsage.serviceId],
    references: [services.id],
  }),
  product: one(inventoryProducts, {
    fields: [serviceProductUsage.productId],
    references: [inventoryProducts.id],
  }),
}));

// Schemas de inserção
export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true });
export const insertServiceTypeSchema = createInsertSchema(serviceTypes).omit({ id: true, createdAt: true });
export const insertInventoryProductSchema = createInsertSchema(inventoryProducts).omit({ id: true, createdAt: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true, createdAt: true });
export const insertServiceProductUsageSchema = createInsertSchema(serviceProductUsage).omit({ id: true, createdAt: true });

// Tipos
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type ServiceType = typeof serviceTypes.$inferSelect;
export type InsertServiceType = z.infer<typeof insertServiceTypeSchema>;
export type InventoryProduct = typeof inventoryProducts.$inferSelect;
export type InsertInventoryProduct = z.infer<typeof insertInventoryProductSchema>;
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type ServiceProductUsage = typeof serviceProductUsage.$inferSelect;
export type InsertServiceProductUsage = z.infer<typeof insertServiceProductUsageSchema>;

// Tipos extendidos para queries com relações
export type ServiceWithDetails = Service & {
  client: Client;
  serviceType: ServiceType;
};

export type ClientWithStats = Client & {
  totalSpent: string;
  serviceCount: number;
  creditAmount: string;
};
