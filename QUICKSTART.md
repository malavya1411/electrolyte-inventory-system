# Quick Start Guide - Electrolyte Inventory System

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
cd electrolyte-app
npm install
```

### Step 2: Start the Application
```bash
npm run dev
```

This starts:
- Backend API on http://localhost:5000
- Frontend app on http://localhost:3000

### Step 3: Login
Open http://localhost:3000 in your browser

**Demo Credentials:**
- Email: `admin@electrolyte.com`
- Password: `admin123`

## 📱 Quick Tour

### 1. Dashboard (First Page)
- View key metrics and charts
- See low-stock alerts
- Monitor system health

### 2. Add a Component
1. Navigate to "Components" in sidebar
2. Click "Add Component" button
3. Fill in:
   - Name: `220µF Capacitor`
   - Part Number: `CAP-220UF-004`
   - Current Stock: `500`
   - Monthly Required: `200`
4. Click "Add Component"

### 3. Create a PCB
1. Go to "PCB Mapping"
2. Click "Add PCB"
3. Enter:
   - Name: `Sensor Board`
   - Description: `Temperature sensor module`
4. Click "Add Component" in the form
5. Select a component and enter quantity
6. Click "Create PCB"

### 4. Record Production
1. Navigate to "Production"
2. Click "Record Production"
3. Select your PCB
4. Enter quantity (e.g., 10)
5. Click "Record Production"
6. Watch stock automatically deduct!

### 5. Check Procurement Alerts
1. Go to "Procurement"
2. See automatically generated low-stock alerts
3. View recommended order quantities
4. Mark as resolved when ordered

### 6. View Analytics
1. Navigate to "Analytics"
2. See consumption charts
3. View stock status distribution
4. Analyze top consumed components

## 🎯 Key Features to Demo

### Automatic Stock Deduction
1. Note current stock of a component
2. Record production that uses it
3. Stock automatically reduces
4. Consumption history is recorded

### Low-Stock Alerts
1. Edit a component to have low stock
2. Set current stock below 20% of monthly required
3. Procurement trigger automatically creates
4. Alert shows in Procurement page

### Excel Import/Export
1. Go to Components
2. Click "Export Excel" - downloads current inventory
3. Click "Import Excel" - uploads new components from file

### Consumption Tracking
1. Go to "Consumption" page
2. See all component usage history
3. Filter by PCB or component
4. View complete audit trail

## 🔍 Testing the System

### Test 1: Insufficient Stock
1. Create a PCB requiring 10 units of a component
2. Edit that component to have only 5 units in stock
3. Try to record production of 1 PCB
4. System should block and show error!

### Test 2: Procurement Trigger
1. Create component with monthly requirement of 100
2. Set current stock to 15 (below 20% threshold)
3. Check Procurement page
4. Trigger should appear automatically

### Test 3: Excel Import
Create an Excel file with columns:
- name
- partNumber
- currentStock
- monthlyRequired
- category
- value
- package

Upload and verify components are imported.

## 🐛 Troubleshooting

### Backend won't start
- Check if port 5000 is available
- Run: `lsof -i :5000` and kill any process using it
- Or change PORT in .env file

### Frontend won't start
- Check if port 3000 is available
- Clear node_modules: `rm -rf node_modules && npm install`

### Login not working
- Verify backend is running on port 5000
- Check browser console for errors
- Try clearing browser cache

### Data disappeared after restart
- This is expected! Using in-memory storage
- Data resets to demo data on server restart
- For persistence, implement PostgreSQL

## 📊 Sample Data Included

The system comes with sample data:

**Components:**
- 10µF Capacitor (1000 units)
- 100nF Capacitor (50 units - LOW STOCK)
- 1kΩ Resistor (800 units)

**PCBs:**
- PCB-A (Main control board)

This lets you test immediately without setup!

## 🚀 Next Steps

1. **Add More Components**: Build your inventory
2. **Create PCB Designs**: Map components to boards
3. **Record Productions**: Test the deduction logic
4. **Analyze Data**: Use analytics dashboard
5. **Export Reports**: Download Excel reports

## 💡 Pro Tips

- Use search in Components page to quickly find items
- Filter procurement triggers by status
- Watch the consumption trend chart in Dashboard
- Export data regularly for backup
- Mark resolved triggers to keep alerts clean

## 📞 Need Help?

Check the main README.md for:
- Complete feature documentation
- API endpoint details
- Architecture overview
- Deployment instructions

---

**Happy Hacking! 🎉**
