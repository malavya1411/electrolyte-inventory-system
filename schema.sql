-- Electrolyte Inventory Management System
-- PostgreSQL Database Schema

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'User',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Components Table
CREATE TABLE components (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    part_number VARCHAR(100) UNIQUE NOT NULL,
    current_stock INTEGER NOT NULL DEFAULT 0,
    monthly_required INTEGER NOT NULL,
    category VARCHAR(100),
    value VARCHAR(50),
    package VARCHAR(50),
    low_stock_threshold INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT current_stock_check CHECK (current_stock >= 0),
    CONSTRAINT monthly_required_check CHECK (monthly_required > 0)
);

-- PCBs Table
CREATE TABLE pcbs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PCB Components Junction Table
CREATE TABLE pcb_components (
    id SERIAL PRIMARY KEY,
    pcb_id INTEGER NOT NULL REFERENCES pcbs(id) ON DELETE CASCADE,
    component_id INTEGER NOT NULL REFERENCES components(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT quantity_check CHECK (quantity > 0),
    UNIQUE(pcb_id, component_id)
);

-- Productions Table
CREATE TABLE productions (
    id SERIAL PRIMARY KEY,
    pcb_id INTEGER NOT NULL REFERENCES pcbs(id),
    quantity INTEGER NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT production_quantity_check CHECK (quantity > 0)
);

-- Consumption History Table
CREATE TABLE consumption_history (
    id SERIAL PRIMARY KEY,
    component_id INTEGER NOT NULL REFERENCES components(id),
    pcb_id INTEGER NOT NULL REFERENCES pcbs(id),
    production_id INTEGER NOT NULL REFERENCES productions(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    date TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT consumption_quantity_check CHECK (quantity > 0)
);

-- Procurement Triggers Table
CREATE TABLE procurement_triggers (
    id SERIAL PRIMARY KEY,
    component_id INTEGER NOT NULL REFERENCES components(id) ON DELETE CASCADE,
    current_stock INTEGER NOT NULL,
    monthly_required INTEGER NOT NULL,
    recommended_order INTEGER NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    priority VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    CONSTRAINT status_check CHECK (status IN ('Pending', 'Resolved')),
    CONSTRAINT priority_check CHECK (priority IN ('Critical', 'High', 'Medium', 'Low'))
);

-- Indexes for performance
CREATE INDEX idx_components_part_number ON components(part_number);
CREATE INDEX idx_components_category ON components(category);
CREATE INDEX idx_components_low_stock ON components(current_stock) WHERE current_stock < low_stock_threshold;
CREATE INDEX idx_pcb_components_pcb_id ON pcb_components(pcb_id);
CREATE INDEX idx_pcb_components_component_id ON pcb_components(component_id);
CREATE INDEX idx_productions_pcb_id ON productions(pcb_id);
CREATE INDEX idx_productions_date ON productions(date);
CREATE INDEX idx_consumption_history_component_id ON consumption_history(component_id);
CREATE INDEX idx_consumption_history_pcb_id ON consumption_history(pcb_id);
CREATE INDEX idx_consumption_history_date ON consumption_history(date);
CREATE INDEX idx_procurement_triggers_status ON procurement_triggers(status);
CREATE INDEX idx_procurement_triggers_component_id ON procurement_triggers(component_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_components_updated_at BEFORE UPDATE ON components
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pcbs_updated_at BEFORE UPDATE ON pcbs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin user (password: admin123)
INSERT INTO users (email, password, name, role) VALUES 
('admin@electrolyte.com', '$2a$10$yF5.vZH8xGJxH5QhUYrqyOXK9kJ7pGn0qXZJGH5qYyKZJ5qYyKZJ5q', 'Admin User', 'Admin');

-- Insert sample components
INSERT INTO components (name, part_number, current_stock, monthly_required, category, value, package, low_stock_threshold) VALUES
('10µF Capacitor', 'CAP-10UF-001', 1000, 500, 'Capacitor', '10µF', 'SMD-0805', 100),
('100nF Capacitor', 'CAP-100NF-002', 50, 300, 'Capacitor', '100nF', 'SMD-0603', 60),
('1kΩ Resistor', 'RES-1K-003', 800, 400, 'Resistor', '1kΩ', 'SMD-0805', 80);

-- Sample PCB with components
INSERT INTO pcbs (name, description) VALUES
('PCB-A', 'Main control board');

-- Link components to PCB
INSERT INTO pcb_components (pcb_id, component_id, quantity) VALUES
(1, 1, 2),  -- 2x 10µF Capacitor
(1, 2, 4),  -- 4x 100nF Capacitor
(1, 3, 6);  -- 6x 1kΩ Resistor

-- Views for common queries
CREATE VIEW low_stock_components AS
SELECT 
    c.id,
    c.name,
    c.part_number,
    c.current_stock,
    c.monthly_required,
    c.low_stock_threshold,
    c.category,
    ROUND((c.current_stock::DECIMAL / c.monthly_required) * 100, 2) as stock_percentage
FROM components c
WHERE c.current_stock < c.low_stock_threshold
ORDER BY c.current_stock ASC;

CREATE VIEW component_consumption_summary AS
SELECT 
    c.id,
    c.name,
    c.part_number,
    COUNT(ch.id) as transaction_count,
    COALESCE(SUM(ch.quantity), 0) as total_consumed,
    c.current_stock
FROM components c
LEFT JOIN consumption_history ch ON c.id = ch.component_id
GROUP BY c.id, c.name, c.part_number, c.current_stock
ORDER BY total_consumed DESC;

CREATE VIEW active_procurement_triggers AS
SELECT 
    pt.*,
    c.name as component_name,
    c.part_number
FROM procurement_triggers pt
JOIN components c ON pt.component_id = c.id
WHERE pt.status = 'Pending'
ORDER BY pt.priority, pt.created_at;

-- Comments for documentation
COMMENT ON TABLE components IS 'Stores electronic component inventory data';
COMMENT ON TABLE pcbs IS 'Stores PCB definitions';
COMMENT ON TABLE pcb_components IS 'Junction table linking PCBs to their required components';
COMMENT ON TABLE productions IS 'Records PCB production entries';
COMMENT ON TABLE consumption_history IS 'Tracks component consumption from production activities';
COMMENT ON TABLE procurement_triggers IS 'Automatic alerts for low-stock components requiring procurement';
