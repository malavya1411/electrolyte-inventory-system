# Electrolyte - Inventory Management System for PCB Manufacturing

## 🚀 Overview

Electrolyte is a comprehensive inventory automation and consumption analytics system designed for PCB manufacturing. It provides real-time stock control, automated procurement triggers, and detailed consumption tracking.

## ✨ Features

### ✅ Core Functionality (MVP Requirements)

1. **Component Inventory Management**
   - Add, view, update, and delete components
   - Track current stock quantity and monthly requirements
   - Store component details (name, part number, category, value, package)

2. **PCB-Component Mapping**
   - Define components used in each PCB
   - Specify quantity per component per PCB

3. **Automatic Stock Deduction**
   - Deduct component quantities automatically upon PCB production entry
   - Block transactions if available stock is insufficient
   - Maintain comprehensive consumption history

4. **Procurement Trigger Logic**
   - Automatically generate alerts when current stock < 20% of monthly requirement
   - Mark components as "Low Stock"
   - Generate procurement trigger records with recommended order quantities

5. **Analytics Dashboard**
   - Component-wise consumption summary
   - Top consumed components visualization
   - Low-stock component list
   - Real-time KPI metrics

6. **Excel Import/Export**
   - Import component inventory using Excel files
   - Export inventory and consumption reports to Excel

7. **Authentication**
   - JWT-based authentication
   - Admin role with protected APIs
   - Secure inventory modification endpoints

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database (in-memory for demo)
- **JWT** - Authentication
- **Multer** - File upload handling
- **xlsx** - Excel file processing

### Frontend
- **React** - UI framework
- **React Router** - Navigation
- **Recharts** - Data visualization
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## 📁 Project Structure

```
electrolyte-app/
├── backend/
│   └── server.js              # Express server with all API endpoints
├── src/
│   ├── components/
│   │   └── Sidebar.jsx        # Navigation sidebar
│   ├── contexts/
│   │   └── AuthContext.jsx    # Authentication context
│   ├── pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Dashboard.jsx      # Main dashboard
│   │   ├── Components.jsx     # Component management
│   │   ├── PCBs.jsx           # PCB mapping
│   │   ├── Production.jsx     # Production entry
│   │   ├── Procurement.jsx    # Procurement triggers
│   │   ├── Analytics.jsx      # Analytics dashboard
│   │   └── Consumption.jsx    # Consumption history
│   ├── utils/
│   │   └── api.js             # API utility functions
│   ├── App.jsx                # Main app component
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd electrolyte-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env if needed (default values work for development)
   ```

4. **Start the application**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend development server on http://localhost:3000

5. **Access the application**
   - Open your browser and navigate to http://localhost:3000
   - Use the demo credentials:
     - **Email**: admin@electrolyte.com
     - **Password**: admin123

## 📖 User Guide

### 1. Login
- Use the provided demo credentials
- The system uses JWT authentication for secure access

### 2. Dashboard
- View key metrics: Total Components, Low Stock Items, Total Productions, Active Triggers
- See charts for top consumed components and consumption trends
- Get quick alerts for low-stock items

### 3. Component Management
- **Add Component**: Click "Add Component" button
  - Enter component name, part number, current stock, and monthly requirement
  - System automatically calculates low-stock threshold (20% of monthly requirement)
- **Edit Component**: Click edit icon on any component
- **Delete Component**: Click delete icon (confirms before deleting)
- **Import Excel**: Upload Excel file with columns: name, partNumber, currentStock, monthlyRequired
- **Export Excel**: Download current inventory as Excel file
- **Search**: Use search bar to filter components

### 4. PCB-Component Mapping
- **Create PCB**: Click "Add PCB"
  - Enter PCB name and description
  - Add components with quantities
  - Each component specifies how many units are needed per PCB
- **View PCBs**: See all defined PCBs with their component requirements

### 5. Production Entry
- **Record Production**: Click "Record Production"
  - Select PCB type
  - Enter production quantity
  - Select production date
  - System validates stock availability
  - If stock is sufficient, it automatically:
    - Deducts component quantities
    - Records consumption history
    - Checks procurement triggers
- **View History**: See all production records with status

### 6. Procurement Triggers
- View automatically generated procurement alerts
- Triggers are created when stock falls below 20% of monthly requirement
- System recommends ordering 1.5x monthly requirement
- Priority levels: Critical (0 stock) or High (low stock)
- Mark triggers as resolved when procurement is completed
- Filter by status (All, Pending, Resolved)

### 7. Analytics
- **Key Metrics**: Total components, low stock items, transactions, units consumed
- **Top Consumed Components**: Bar chart showing most used components
- **Stock Status Distribution**: Pie chart of inventory health
- **Consumption Trend**: Line chart of recent usage patterns
- **Component Categories**: Distribution by category
- **Detailed Stock Summary**: Table with stock percentages and visual indicators

### 8. Consumption History
- View complete transaction history
- Filter by PCB or component
- See date, component, PCB, production ID, and quantity for each transaction
- Export reports for analysis

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Components
- `GET /api/components` - Get all components
- `GET /api/components/:id` - Get component by ID
- `POST /api/components` - Create new component
- `PATCH /api/components/:id` - Update component
- `DELETE /api/components/:id` - Delete component
- `POST /api/components/import` - Import from Excel
- `GET /api/components/export` - Export to Excel

### PCBs
- `GET /api/pcbs` - Get all PCBs
- `POST /api/pcbs` - Create new PCB

### Productions
- `GET /api/productions` - Get production history
- `POST /api/productions` - Record new production

### Procurement
- `GET /api/procurement-triggers` - Get all triggers
- `PATCH /api/procurement-triggers/:id` - Update trigger status

### Consumption
- `GET /api/consumption-history` - Get consumption history

### Analytics
- `GET /api/analytics/summary` - Get dashboard summary

## 🎯 Business Logic

### Stock Deduction Logic
When a production entry is created:
1. System validates stock availability for all required components
2. If any component has insufficient stock, transaction is blocked
3. If stock is sufficient:
   - Each component's stock is reduced by (component_quantity_per_pcb × production_quantity)
   - Consumption history record is created
   - Procurement triggers are checked and created if needed

### Procurement Trigger Logic
Triggers are generated when:
- Current stock < 20% of monthly requirement (low stock threshold)
- Priority is set to "Critical" if stock is 0, otherwise "High"
- Recommended order quantity = 1.5 × monthly requirement
- Existing pending triggers for the same component are not duplicated

### Low Stock Threshold Calculation
```
lowStockThreshold = monthlyRequired × 0.2
```

## 🔐 Security

- JWT-based authentication
- Protected API endpoints requiring valid token
- Password hashing with bcrypt
- Role-based access control (Admin role)
- Input validation on all endpoints

## 📊 Data Model

### Component
```javascript
{
  id: number,
  name: string,
  partNumber: string,
  currentStock: number,
  monthlyRequired: number,
  category: string,
  value: string,
  package: string,
  lowStockThreshold: number,
  createdAt: datetime
}
```

### PCB
```javascript
{
  id: number,
  name: string,
  description: string,
  components: [
    {
      componentId: number,
      quantity: number
    }
  ],
  createdAt: datetime
}
```

### Production
```javascript
{
  id: number,
  pcbId: number,
  pcbName: string,
  quantity: number,
  date: datetime,
  status: string
}
```

### Procurement Trigger
```javascript
{
  id: number,
  componentId: number,
  componentName: string,
  partNumber: string,
  currentStock: number,
  monthlyRequired: number,
  recommendedOrder: number,
  status: 'Pending' | 'Resolved',
  priority: 'Critical' | 'High',
  createdAt: datetime,
  resolvedAt: datetime
}
```

### Consumption History
```javascript
{
  id: number,
  componentId: number,
  componentName: string,
  pcbId: number,
  pcbName: string,
  quantity: number,
  date: datetime,
  productionId: number
}
```

## 🧪 Testing

### Manual Testing Flow

1. **Login Test**
   - Navigate to http://localhost:3000/login
   - Enter credentials
   - Verify successful login and redirect to dashboard

2. **Component Management Test**
   - Add a new component with specific stock levels
   - Edit the component
   - Verify data persistence
   - Test Excel import/export

3. **PCB Mapping Test**
   - Create a PCB with multiple components
   - Verify component quantities are saved
   - View PCB details

4. **Production Flow Test**
   - Record production for a PCB
   - Verify stock is deducted correctly
   - Check if insufficient stock blocks transaction
   - Verify consumption history is recorded

5. **Procurement Test**
   - Reduce stock below threshold
   - Verify procurement trigger is created
   - Mark trigger as resolved
   - Verify status update

6. **Analytics Test**
   - View dashboard metrics
   - Verify charts display correct data
   - Test filtering in consumption history

## 🐛 Known Limitations

1. **In-Memory Database**: Current implementation uses in-memory storage. Data is lost on server restart. For production, implement PostgreSQL integration.

2. **No Real File Storage**: Uploaded Excel files are temporarily stored. Implement permanent file storage for production.

3. **Single User**: Demo only supports one admin user. Implement user registration for multi-user support.

4. **No Email Notifications**: Procurement triggers don't send email alerts. Integrate email service for production.

## 🚀 Future Enhancements

1. **Database Integration**: Implement PostgreSQL with proper schema
2. **User Management**: Add user registration, roles, and permissions
3. **Email Notifications**: Send alerts for low stock and procurement triggers
4. **Advanced Analytics**: Add forecasting and trend prediction
5. **Supplier Management**: Track supplier information and lead times
6. **Purchase Order Generation**: Automate PO creation from procurement triggers
7. **Batch Processing**: Support bulk operations
8. **Audit Logs**: Track all system changes
9. **Mobile App**: Native mobile application for on-the-go management
10. **API Integration**: Connect with ERP systems and supplier APIs

## 📝 License

This project was created for the Electrolyte Hackathon (Junior Track) organized by ISTE-VESIT.

## 👥 Contact

For questions or support, please contact the development team.

---

**Built with ❤️ for Invictus Hackathon 2025**
