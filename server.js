import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import xlsx from 'xlsx';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// File upload configuration
const upload = multer({ dest: 'uploads/' });

// In-memory database (replace with PostgreSQL in production)
let database = {
  users: [
    {
      id: 1,
      email: 'admin@electrolyte.com',
      password: bcrypt.hashSync('admin123', 10), // Plain: admin123
      name: 'Admin User',
      role: 'Admin'
    }
  ],
  components: [
    {
      id: 1,
      name: '10µF Capacitor',
      partNumber: 'CAP-10UF-001',
      currentStock: 1000,
      monthlyRequired: 500,
      category: 'Capacitor',
      value: '10µF',
      package: 'SMD-0805',
      lowStockThreshold: 100,
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      name: '100nF Capacitor',
      partNumber: 'CAP-100NF-002',
      currentStock: 50,
      monthlyRequired: 300,
      category: 'Capacitor',
      value: '100nF',
      package: 'SMD-0603',
      lowStockThreshold: 60,
      createdAt: new Date().toISOString()
    },
    {
      id: 3,
      name: '1kΩ Resistor',
      partNumber: 'RES-1K-003',
      currentStock: 800,
      monthlyRequired: 400,
      category: 'Resistor',
      value: '1kΩ',
      package: 'SMD-0805',
      lowStockThreshold: 80,
      createdAt: new Date().toISOString()
    }
  ],
  pcbs: [
    {
      id: 1,
      name: 'PCB-A',
      description: 'Main control board',
      components: [
        { componentId: 1, quantity: 2 },
        { componentId: 2, quantity: 4 },
        { componentId: 3, quantity: 6 }
      ],
      createdAt: new Date().toISOString()
    }
  ],
  productions: [],
  procurementTriggers: [],
  consumptionHistory: []
};

let nextId = {
  components: 4,
  pcbs: 2,
  productions: 1,
  procurementTriggers: 1,
  consumptionHistory: 1
};

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// AUTH ROUTES
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  const user = database.users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});

// COMPONENT ROUTES
app.get('/api/components', authenticateToken, (req, res) => {
  res.json(database.components);
});

app.get('/api/components/:id', authenticateToken, (req, res) => {
  const component = database.components.find(c => c.id === parseInt(req.params.id));
  if (!component) {
    return res.status(404).json({ message: 'Component not found' });
  }
  res.json(component);
});

app.post('/api/components', authenticateToken, (req, res) => {
  const { name, partNumber, currentStock, monthlyRequired, category, value, packageType } = req.body;

  if (!name || !partNumber || currentStock === undefined || monthlyRequired === undefined) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const lowStockThreshold = Math.ceil(monthlyRequired * 0.2);

  const newComponent = {
    id: nextId.components++,
    name,
    partNumber,
    currentStock: parseInt(currentStock),
    monthlyRequired: parseInt(monthlyRequired),
    category: category || 'General',
    value: value || '',
    package: packageType || '',
    lowStockThreshold,
    createdAt: new Date().toISOString()
  };

  database.components.push(newComponent);

  // Check if procurement trigger needed
  checkProcurementTrigger(newComponent);

  res.status(201).json(newComponent);
});

app.patch('/api/components/:id', authenticateToken, (req, res) => {
  const component = database.components.find(c => c.id === parseInt(req.params.id));
  if (!component) {
    return res.status(404).json({ message: 'Component not found' });
  }

  Object.keys(req.body).forEach(key => {
    if (req.body[key] !== undefined) {
      component[key] = req.body[key];
    }
  });

  checkProcurementTrigger(component);

  res.json(component);
});

app.delete('/api/components/:id', authenticateToken, (req, res) => {
  const index = database.components.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: 'Component not found' });
  }

  database.components.splice(index, 1);
  res.json({ message: 'Component deleted successfully' });
});

// PCB ROUTES
app.get('/api/pcbs', authenticateToken, (req, res) => {
  const pcbsWithDetails = database.pcbs.map(pcb => ({
    ...pcb,
    components: pcb.components.map(pc => ({
      ...pc,
      component: database.components.find(c => c.id === pc.componentId)
    }))
  }));
  res.json(pcbsWithDetails);
});

app.post('/api/pcbs', authenticateToken, (req, res) => {
  const { name, description, components } = req.body;

  if (!name || !components || components.length === 0) {
    return res.status(400).json({ message: 'Name and components are required' });
  }

  const newPCB = {
    id: nextId.pcbs++,
    name,
    description: description || '',
    components,
    createdAt: new Date().toISOString()
  };

  database.pcbs.push(newPCB);
  res.status(201).json(newPCB);
});

// PRODUCTION ROUTES
app.post('/api/productions', authenticateToken, (req, res) => {
  const { pcbId, quantity, date } = req.body;

  if (!pcbId || !quantity) {
    return res.status(400).json({ message: 'PCB ID and quantity are required' });
  }

  const pcb = database.pcbs.find(p => p.id === parseInt(pcbId));
  if (!pcb) {
    return res.status(404).json({ message: 'PCB not found' });
  }

  // Check stock availability
  const insufficientStock = [];
  for (const pc of pcb.components) {
    const component = database.components.find(c => c.id === pc.componentId);
    const requiredQty = pc.quantity * quantity;
    if (component.currentStock < requiredQty) {
      insufficientStock.push({
        component: component.name,
        required: requiredQty,
        available: component.currentStock
      });
    }
  }

  if (insufficientStock.length > 0) {
    return res.status(400).json({
      message: 'Insufficient stock',
      insufficientStock
    });
  }

  // Deduct stock and record consumption
  pcb.components.forEach(pc => {
    const component = database.components.find(c => c.id === pc.componentId);
    const consumedQty = pc.quantity * quantity;
    component.currentStock -= consumedQty;

    // Record consumption history
    database.consumptionHistory.push({
      id: nextId.consumptionHistory++,
      componentId: component.id,
      componentName: component.name,
      pcbId: pcb.id,
      pcbName: pcb.name,
      quantity: consumedQty,
      date: date || new Date().toISOString(),
      productionId: nextId.productions
    });

    // Check procurement trigger
    checkProcurementTrigger(component);
  });

  const newProduction = {
    id: nextId.productions++,
    pcbId,
    pcbName: pcb.name,
    quantity,
    date: date || new Date().toISOString(),
    status: 'Completed'
  };

  database.productions.push(newProduction);

  res.status(201).json({
    production: newProduction,
    message: 'Production recorded successfully'
  });
});

app.get('/api/productions', authenticateToken, (req, res) => {
  res.json(database.productions);
});

// PROCUREMENT TRIGGERS
app.get('/api/procurement-triggers', authenticateToken, (req, res) => {
  res.json(database.procurementTriggers);
});

app.patch('/api/procurement-triggers/:id', authenticateToken, (req, res) => {
  const trigger = database.procurementTriggers.find(t => t.id === parseInt(req.params.id));
  if (!trigger) {
    return res.status(404).json({ message: 'Procurement trigger not found' });
  }

  trigger.status = req.body.status || trigger.status;
  trigger.resolvedAt = req.body.status === 'Resolved' ? new Date().toISOString() : trigger.resolvedAt;

  res.json(trigger);
});

// CONSUMPTION HISTORY
app.get('/api/consumption-history', authenticateToken, (req, res) => {
  res.json(database.consumptionHistory);
});

// ANALYTICS
app.get('/api/analytics/summary', authenticateToken, (req, res) => {
  const totalComponents = database.components.length;
  const lowStockComponents = database.components.filter(c => 
    c.currentStock < c.lowStockThreshold
  ).length;
  const totalProductions = database.productions.length;
  const activeTriggers = database.procurementTriggers.filter(t => t.status === 'Pending').length;
  
  const topConsumed = database.consumptionHistory
    .reduce((acc, curr) => {
      const existing = acc.find(a => a.componentId === curr.componentId);
      if (existing) {
        existing.totalConsumed += curr.quantity;
      } else {
        acc.push({
          componentId: curr.componentId,
          componentName: curr.componentName,
          totalConsumed: curr.quantity
        });
      }
      return acc;
    }, [])
    .sort((a, b) => b.totalConsumed - a.totalConsumed)
    .slice(0, 5);

  res.json({
    totalComponents,
    lowStockComponents,
    totalProductions,
    activeTriggers,
    topConsumed,
    components: database.components,
    consumptionHistory: database.consumptionHistory
  });
});

// EXCEL IMPORT/EXPORT
app.post('/api/components/import', authenticateToken, upload.single('file'), (req, res) => {
  try {
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    let imported = 0;
    data.forEach(row => {
      if (row.name && row.partNumber && row.currentStock !== undefined && row.monthlyRequired !== undefined) {
        const lowStockThreshold = Math.ceil(row.monthlyRequired * 0.2);
        
        database.components.push({
          id: nextId.components++,
          name: row.name,
          partNumber: row.partNumber,
          currentStock: parseInt(row.currentStock),
          monthlyRequired: parseInt(row.monthlyRequired),
          category: row.category || 'General',
          value: row.value || '',
          package: row.package || '',
          lowStockThreshold,
          createdAt: new Date().toISOString()
        });
        imported++;
      }
    });

    res.json({ message: `Imported ${imported} components successfully` });
  } catch (error) {
    res.status(500).json({ message: 'Error importing file', error: error.message });
  }
});

app.get('/api/components/export', authenticateToken, (req, res) => {
  const worksheet = xlsx.utils.json_to_sheet(database.components);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'Components');

  const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Disposition', 'attachment; filename=components.xlsx');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buffer);
});

// Helper function to check procurement trigger
function checkProcurementTrigger(component) {
  const threshold = component.monthlyRequired * 0.2;
  
  if (component.currentStock < threshold) {
    const existingTrigger = database.procurementTriggers.find(
      t => t.componentId === component.id && t.status === 'Pending'
    );

    if (!existingTrigger) {
      database.procurementTriggers.push({
        id: nextId.procurementTriggers++,
        componentId: component.id,
        componentName: component.name,
        partNumber: component.partNumber,
        currentStock: component.currentStock,
        monthlyRequired: component.monthlyRequired,
        recommendedOrder: Math.ceil(component.monthlyRequired * 1.5),
        status: 'Pending',
        priority: component.currentStock === 0 ? 'Critical' : 'High',
        createdAt: new Date().toISOString()
      });
    }
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
