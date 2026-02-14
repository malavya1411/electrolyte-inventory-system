# Installation Instructions

## Quick Start (3 Steps)

### Step 1: Navigate to the project
```bash
cd electrolyte-inventory-system
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Start the application
```bash
npm run dev
```

The application will start on:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

### Step 4: Login
Open http://localhost:3000 in your browser and login with:
- **Email**: admin@electrolyte.com
- **Password**: admin123

---

## Troubleshooting

### If you see "port already in use"
```bash
# Kill processes on port 3000
lsof -ti:3000 | xargs kill -9

# Kill processes on port 5000
lsof -ti:5000 | xargs kill -9

# Then restart
npm run dev
```

### If npm install fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### If page is blank
1. Open browser console (F12 or Cmd+Option+I)
2. Check for errors
3. Hard refresh (Cmd+Shift+R)
4. Make sure both backend and frontend servers are running

---

## Manual Startup (Alternative)

If `npm run dev` doesn't work, run servers separately:

**Terminal 1 - Backend:**
```bash
cd electrolyte-inventory-system
node backend/server.js
```

**Terminal 2 - Frontend:**
```bash
cd electrolyte-inventory-system
npx vite
```

---

## Verify Installation

After installation, you should see:
```
✓ Built in XXXms
➜  Local:   http://localhost:3000/
```

And in another terminal:
```
🚀 Server running on port 5000
```

---

## Features to Test

1. ✅ Login with demo credentials
2. ✅ View Dashboard with metrics and charts
3. ✅ Add/Edit/Delete Components
4. ✅ Create PCB with component mapping
5. ✅ Record Production (auto stock deduction)
6. ✅ View Procurement Triggers
7. ✅ Check Analytics Dashboard
8. ✅ View Consumption History
9. ✅ Import/Export Excel

---

Need help? Check README.md for full documentation.
