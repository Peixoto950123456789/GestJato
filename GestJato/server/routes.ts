import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertClientSchema, insertServiceTypeSchema, insertInventoryProductSchema, insertServiceSchema } from "@shared/schema";
import { uploadPhotoToDrive, createBackupFile } from "./googleDriveClient";
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Clientes
  app.get("/api/clients", async (req, res) => {
    try {
      const clients = await storage.getClientsWithStats();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ error: "Erro ao buscar clientes" });
    }
  });

  app.post("/api/clients", async (req, res) => {
    try {
      const clientData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(clientData);
      res.json(client);
    } catch (error) {
      res.status(400).json({ error: "Dados inválidos para cliente" });
    }
  });

  app.get("/api/clients/:id/services", async (req, res) => {
    try {
      const clientId = parseInt(req.params.id);
      const services = await storage.getServicesByClient(clientId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Erro ao buscar serviços do cliente" });
    }
  });

  // Tipos de Serviços
  app.get("/api/service-types", async (req, res) => {
    try {
      const serviceTypes = await storage.getServiceTypes();
      res.json(serviceTypes);
    } catch (error) {
      res.status(500).json({ error: "Erro ao buscar tipos de serviços" });
    }
  });

  app.post("/api/service-types", async (req, res) => {
    try {
      const serviceTypeData = insertServiceTypeSchema.parse(req.body);
      const serviceType = await storage.createServiceType(serviceTypeData);
      res.json(serviceType);
    } catch (error) {
      res.status(400).json({ error: "Dados inválidos para tipo de serviço" });
    }
  });

  // Produtos de Estoque
  app.get("/api/inventory", async (req, res) => {
    try {
      const products = await storage.getInventoryProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Erro ao buscar produtos do estoque" });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const productData = insertInventoryProductSchema.parse(req.body);
      const product = await storage.createInventoryProduct(productData);
      res.json(product);
    } catch (error) {
      res.status(400).json({ error: "Dados inválidos para produto" });
    }
  });

  app.patch("/api/inventory/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const product = await storage.updateInventoryProduct(id, updates);
      res.json(product);
    } catch (error) {
      res.status(400).json({ error: "Erro ao atualizar produto" });
    }
  });

  // Serviços
  app.get("/api/services", async (req, res) => {
    try {
      const date = req.query.date as string;
      let services;
      
      if (date) {
        services = await storage.getServicesByDate(date);
      } else {
        services = await storage.getServices();
      }
      
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Erro ao buscar serviços" });
    }
  });

  app.post("/api/services", upload.array('photos', 2), async (req, res) => {
    try {
      const serviceData = insertServiceSchema.parse({
        ...req.body,
        value: parseFloat(req.body.value),
        clientId: parseInt(req.body.clientId),
        serviceTypeId: parseInt(req.body.serviceTypeId),
        duration: parseInt(req.body.duration)
      });

      // Upload das fotos para o Google Drive
      const photoUrls: string[] = [];
      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files) {
          const filename = `servico-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${file.mimetype.split('/')[1]}`;
          const photoId = await uploadPhotoToDrive(file.buffer, filename, file.mimetype);
          photoUrls.push(`https://drive.google.com/file/d/${photoId}/view`);
        }
      }

      const service = await storage.createService({
        ...serviceData,
        photos: photoUrls
      });

      res.json(service);
    } catch (error) {
      console.error("Erro ao criar serviço:", error);
      res.status(400).json({ error: "Erro ao criar serviço" });
    }
  });

  app.patch("/api/services/:id/pay", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const service = await storage.markServiceAsPaid(id);
      res.json(service);
    } catch (error) {
      res.status(400).json({ error: "Erro ao marcar serviço como pago" });
    }
  });

  // Relatórios
  app.get("/api/reports/daily/:date", async (req, res) => {
    try {
      const date = req.params.date;
      const stats = await storage.getDailyStats(date);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Erro ao gerar relatório diário" });
    }
  });

  app.get("/api/reports/period", async (req, res) => {
    try {
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;
      
      if (!startDate || !endDate) {
        return res.status(400).json({ error: "Datas de início e fim são obrigatórias" });
      }
      
      const report = await storage.getRevenueByPeriod(startDate, endDate);
      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Erro ao gerar relatório por período" });
    }
  });

  // Backup
  app.post("/api/backup", async (req, res) => {
    try {
      const clients = await storage.getClients();
      const services = await storage.getServices();
      const serviceTypes = await storage.getServiceTypes();
      const inventory = await storage.getInventoryProducts();
      
      const backupData = {
        timestamp: new Date().toISOString(),
        clients,
        services,
        serviceTypes,
        inventory
      };
      
      const backupId = await createBackupFile(backupData);
      res.json({ success: true, backupId });
    } catch (error) {
      console.error("Erro ao criar backup:", error);
      res.status(500).json({ error: "Erro ao criar backup" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
