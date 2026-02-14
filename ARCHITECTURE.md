# Electrolyte - Architecture Overview

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           React Single Page Application               │   │
│  │  - Components (UI)                                    │   │
│  │  - Pages (Views)                                      │   │
│  │  - Context (State Management)                         │   │
│  │  - Utils (API Client)                                 │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS / REST API
                            │
┌─────────────────────────────────────────────────────────────┐
│                      Application Layer                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Express.js Backend Server                │   │
│  │  - Routes (API Endpoints)                             │   │
│  │  - Controllers (Business Logic)                       │   │
│  │  - Middleware (Auth, Validation)                      │   │
│  │  - Services (External Integrations)                   │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                            │
┌─────────────────────────────────────────────────────────────┐
│                        Data Layer                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          PostgreSQL Database (In-Memory Demo)         │   │
│  │  - Components                                         │   │
│  │  - PCBs                                               │   │
│  │  - Productions                                        │   │
│  │  - Consumption History                                │   │
│  │  - Procurement Triggers                               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Architecture

```
src/
├── components/           # Reusable UI components
│   └── Sidebar.jsx      # Navigation component
├── contexts/            # React Context for state management
│   └── AuthContext.jsx  # Authentication state
├── pages/               # Page-level components
│   ├── Login.jsx        # Authentication
│   ├── Dashboard.jsx    # Main overview
│   ├── Components.jsx   # Inventory management
│   ├── PCBs.jsx         # PCB mapping
│   ├── Production.jsx   # Production entry
│   ├── Procurement.jsx  # Procurement alerts
│   ├── Analytics.jsx    # Data visualization
│   └── Consumption.jsx  # History tracking
├── utils/               # Utility functions
│   └── api.js           # API client
├── App.jsx              # Main application
└── main.jsx             # Entry point
```

### Backend Architecture

```
backend/
└── server.js            # Express server with:
    ├── Authentication   # JWT-based auth
    ├── Components API   # CRUD operations
    ├── PCBs API         # PCB management
    ├── Production API   # Production tracking
    ├── Procurement API  # Alert management
    ├── Consumption API  # History access
    └── Analytics API    # Data aggregation
```

## Data Flow

### 1. Authentication Flow
```
User Login → Frontend sends credentials → Backend validates
→ Backend generates JWT → Frontend stores token
→ All subsequent requests include JWT in Authorization header
```

### 2. Component Management Flow
```
User adds component → Frontend validates input
→ POST /api/components → Backend validates data
→ Backend stores component → Backend calculates low stock threshold
→ Backend checks procurement trigger → Response to frontend
→ Frontend updates UI
```

### 3. Production Entry Flow
```
User records production → Frontend gathers PCB & quantity
→ POST /api/productions → Backend retrieves PCB components
→ Backend validates stock availability
→ If insufficient stock: Return error
→ If sufficient stock:
   - Deduct stock from each component
   - Create consumption history records
   - Check procurement triggers
   - Create production record
→ Response to frontend → Frontend updates UI
```

### 4. Procurement Trigger Flow
```
Stock updated (via production or edit) → Backend checks if stock < threshold
→ If yes: Check for existing pending trigger
→ If no existing trigger: Create new trigger
   - Calculate recommended order (1.5x monthly requirement)
   - Set priority (Critical if stock = 0, else High)
   - Save trigger
→ Trigger displayed in Procurement page
```

## Key Design Decisions

### 1. Single-File Backend
**Decision**: Consolidate all backend logic in one file (server.js)

**Rationale**:
- Simplifies deployment for hackathon
- Easier to understand entire system at a glance
- Reduces complexity for 24-hour development window
- Production would split into proper MVC structure

### 2. In-Memory Database
**Decision**: Use JavaScript objects for data storage

**Rationale**:
- Eliminates database setup overhead
- Faster development iteration
- Sufficient for demo purposes
- Database schema provided for production migration

### 3. JWT Authentication
**Decision**: Use JSON Web Tokens for authentication

**Rationale**:
- Stateless authentication
- Easy to implement
- Scalable across multiple servers
- Industry standard

### 4. React Context for State
**Decision**: Use React Context API instead of Redux

**Rationale**:
- Simpler for small application
- Sufficient for authentication state
- Reduces bundle size
- Easier to understand for judges

### 5. Direct API Calls (No Redux)
**Decision**: Call APIs directly from components

**Rationale**:
- Faster development
- Less boilerplate
- Clearer data flow for small app
- Production would benefit from Redux/TanStack Query

## Business Logic Implementation

### Automatic Stock Deduction
```javascript
function deductStock(pcb, quantity) {
  for (component of pcb.components) {
    requiredQty = component.quantity * quantity;
    if (componentStock < requiredQty) {
      throw new Error('Insufficient stock');
    }
  }
  
  // If all checks pass, deduct stock
  for (component of pcb.components) {
    component.currentStock -= (component.quantity * quantity);
    recordConsumption(component, quantity);
    checkProcurementTrigger(component);
  }
}
```

### Procurement Trigger Logic
```javascript
function checkProcurementTrigger(component) {
  threshold = component.monthlyRequired * 0.2;
  
  if (component.currentStock < threshold) {
    existingTrigger = findPendingTrigger(component.id);
    
    if (!existingTrigger) {
      createTrigger({
        componentId: component.id,
        recommendedOrder: component.monthlyRequired * 1.5,
        priority: component.currentStock === 0 ? 'Critical' : 'High',
        status: 'Pending'
      });
    }
  }
}
```

### Low Stock Threshold Calculation
```javascript
lowStockThreshold = Math.ceil(monthlyRequired * 0.2);
```

## API Design Principles

### RESTful Conventions
- `GET` for read operations
- `POST` for create operations
- `PATCH` for update operations
- `DELETE` for delete operations

### Response Format
```javascript
// Success
{
  data: {...},
  message: "Operation successful"
}

// Error
{
  message: "Error description",
  error: "Detailed error"
}
```

### Authentication
All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

## Security Considerations

### Current Implementation
1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Signing**: Secret key from environment
3. **Input Validation**: Required field checks
4. **SQL Injection Prevention**: Using parameterized queries (when DB connected)
5. **CORS**: Configured for localhost development

### Production Enhancements Needed
1. HTTPS enforcement
2. Rate limiting
3. Input sanitization
4. XSS prevention
5. CSRF protection
6. Security headers (Helmet.js)
7. API key rotation
8. Audit logging

## Performance Considerations

### Current Optimizations
1. **In-Memory Storage**: Fast reads/writes
2. **Minimal Database Queries**: Single-page load
3. **Client-Side Filtering**: Reduce server load
4. **Lazy Loading**: Route-based code splitting

### Production Optimizations Needed
1. Database indexing
2. Query optimization
3. Caching layer (Redis)
4. CDN for static assets
5. Compression (gzip)
6. Pagination for large datasets
7. Background jobs for heavy operations

## Scalability Path

### Phase 1: Current (Demo)
- In-memory database
- Single server
- Direct API calls
- ~100 components, ~50 PCBs

### Phase 2: Production
- PostgreSQL database
- Connection pooling
- Redis caching
- ~10,000 components, ~1,000 PCBs

### Phase 3: Enterprise
- Microservices architecture
- Message queue (RabbitMQ/Kafka)
- Separate analytics service
- Load balancers
- ~100,000+ components, ~10,000+ PCBs

## Testing Strategy

### Current Testing
- Manual testing via UI
- Postman API testing
- Browser console for errors

### Production Testing
1. **Unit Tests**: Jest for backend logic
2. **Integration Tests**: Supertest for API endpoints
3. **E2E Tests**: Playwright/Cypress for user flows
4. **Load Tests**: k6 for performance
5. **Security Tests**: OWASP ZAP scanning

## Deployment Strategy

### Development
```bash
npm run dev  # Starts both frontend and backend
```

### Production Deployment Options

#### Option 1: Traditional Hosting
1. Build frontend: `npm run build`
2. Serve static files: Nginx/Apache
3. Run backend: PM2 process manager
4. Database: Managed PostgreSQL
5. Load Balancer: AWS ELB / Nginx

#### Option 2: Containerized (Docker)
```
Frontend → Nginx Container
Backend → Node.js Container
Database → PostgreSQL Container
Orchestration → Docker Compose / Kubernetes
```

#### Option 3: Serverless
```
Frontend → Vercel / Netlify
Backend → AWS Lambda / Vercel Functions
Database → AWS RDS / Supabase
```

## Monitoring & Logging

### Current Implementation
- Console.log for debugging
- Error messages in UI

### Production Requirements
1. **Application Monitoring**: New Relic / Datadog
2. **Error Tracking**: Sentry
3. **Logging**: Winston / Pino
4. **Analytics**: Google Analytics / Mixpanel
5. **Uptime Monitoring**: Pingdom / UptimeRobot

## Future Architecture Enhancements

### Short-term (3 months)
1. PostgreSQL integration
2. Proper error handling
3. Unit test coverage
4. API documentation (Swagger)

### Medium-term (6 months)
1. Redis caching
2. Background job processing
3. Email notifications
4. Advanced analytics

### Long-term (12 months)
1. Microservices architecture
2. Event-driven design
3. Real-time updates (WebSockets)
4. Mobile app (React Native)
5. AI-powered forecasting
6. Blockchain for supply chain tracking

## Conclusion

This architecture balances rapid development needs for a hackathon with sound engineering principles. The modular design allows easy migration to production-grade infrastructure while maintaining code quality and maintainability.
