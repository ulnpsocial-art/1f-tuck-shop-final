-- ====================================================================
-- 1st Floor Tuck Shop - Supabase Database Schema
-- ====================================================================

-- Enable pgcrypto extension for generating random UUIDs if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop existing tables if they exist (clean slate)
DROP TABLE IF EXISTS admin_session CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
DROP TABLE IF EXISTS cash_reconciliation CASCADE;
DROP TABLE IF EXISTS tab_payment CASCADE;
DROP TABLE IF EXISTS order_item CASCADE;
DROP TABLE IF EXISTS "order" CASCADE;
DROP TABLE IF EXISTS customer CASCADE;
DROP TABLE IF EXISTS product CASCADE;
DROP TABLE IF EXISTS department CASCADE;
DROP TABLE IF EXISTS category CASCADE;
DROP TABLE IF EXISTS security_log CASCADE;

-- 1. Category Table
CREATE TABLE category (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    is_archived BOOLEAN DEFAULT false
);

-- 2. Department Table
CREATE TABLE department (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE
);

-- 3. Product Table
CREATE TABLE product (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category_id UUID REFERENCES category(id) ON DELETE SET NULL,
    price NUMERIC(10,2) NOT NULL,
    sale_price NUMERIC(10,2),
    sale_end_date DATE,
    stock_qty INTEGER DEFAULT 0,
    low_stock_threshold INTEGER DEFAULT 5,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Customer Table
CREATE TABLE customer (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    department_id UUID REFERENCES department(id) ON DELETE SET NULL,
    tab_enabled BOOLEAN DEFAULT false,
    credit_limit NUMERIC(10,2) DEFAULT 1000.00,
    current_balance NUMERIC(10,2) DEFAULT 0.00,
    passcode_hash TEXT NOT NULL, -- Hashed 4-digit passcode
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (name, department_id)
);

-- 5. Order Table
CREATE TABLE "order" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_reference TEXT UNIQUE NOT NULL,
    customer_id UUID REFERENCES customer(id) ON DELETE SET NULL,
    payment_method TEXT CHECK (payment_method IN ('cash', 'tab', 'card')),
    total NUMERIC(10,2) NOT NULL,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'voided')),
    void_reason TEXT,
    voided_at TIMESTAMPTZ,
    voided_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Order Item Table
CREATE TABLE order_item (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES "order"(id) ON DELETE CASCADE,
    product_id UUID REFERENCES product(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10,2) NOT NULL
);

-- 7. Tab Payment Table
CREATE TABLE tab_payment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customer(id) ON DELETE CASCADE,
    amount NUMERIC(10,2) NOT NULL,
    processed_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Cash Reconciliation Table
CREATE TABLE cash_reconciliation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL UNIQUE,
    opening_float NUMERIC(10,2) DEFAULT 0.00,
    expected_cash NUMERIC(10,2) DEFAULT 0.00,
    actual_cash NUMERIC(10,2) DEFAULT 0.00,
    variance NUMERIC(10,2) DEFAULT 0.00,
    created_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Settings Table
CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT
);

-- 10. Admin Session Table
CREATE TABLE admin_session (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role TEXT CHECK (role IN ('owner', 'manager')),
    pin_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

-- 11. Security Log Table
CREATE TABLE security_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    event TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- ====================================================================
-- ROW LEVEL SECURITY CONFIGURATION
-- ====================================================================
ALTER TABLE category ENABLE ROW LEVEL SECURITY;
ALTER TABLE department ENABLE ROW LEVEL SECURITY;
ALTER TABLE product ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer ENABLE ROW LEVEL SECURITY;
ALTER TABLE "order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item ENABLE ROW LEVEL SECURITY;
ALTER TABLE tab_payment ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_reconciliation ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_session ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_log ENABLE ROW LEVEL SECURITY;

-- Allow all for anonymous users as this is a self-service local kiosk environment
CREATE POLICY "Allow all for anon" ON category FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON department FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON product FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON customer FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON "order" FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON order_item FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON tab_payment FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON cash_reconciliation FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON settings FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON admin_session FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON security_log FOR ALL TO anon USING (true) WITH CHECK (true);


-- ====================================================================
-- REQUIRED SEED DATA
-- ====================================================================

-- 1. Pre-populate Departments (11 arranged in alphabetical order)
INSERT INTO department (id, name) VALUES
('d1000000-0000-0000-0000-000000000001', 'Business Solution'),
('d1000000-0000-0000-0000-000000000002', 'Commercial'),
('d1000000-0000-0000-0000-000000000003', 'External'),
('d1000000-0000-0000-0000-000000000004', 'Finance'),
('d1000000-0000-0000-0000-000000000005', 'Merchandising'),
('d1000000-0000-0000-0000-000000000006', 'Other'),
('d1000000-0000-0000-0000-000000000007', 'People Support'),
('d1000000-0000-0000-0000-000000000008', 'PepNextech'),
('d1000000-0000-0000-0000-000000000009', 'Planning'),
('d1000000-0000-0000-0000-000000000010', 'Sales'),
('d1000000-0000-0000-0000-000000000011', 'Supply Chain');

-- 2. Pre-populate Categories (6 categories)
INSERT INTO category (id, name) VALUES
('c1000000-0000-0000-0000-000000000001', 'Chips'),
('c1000000-0000-0000-0000-000000000002', 'Chocolates'),
('c1000000-0000-0000-0000-000000000003', 'Drinks'),
('c1000000-0000-0000-0000-000000000004', 'Sweets'),
('c1000000-0000-0000-0000-000000000005', 'Biscuits'),
('c1000000-0000-0000-0000-000000000006', 'Snacks');

-- 3. Pre-populate Staff Members (10 samples with a default 4-digit passcode '1234')
-- Passcode SHA-256 Hash of '1234' is '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'
INSERT INTO customer (id, name, department_id, tab_enabled, credit_limit, current_balance, passcode_hash) VALUES
('e1000000-0000-0000-0000-000000000001', 'Abongile Myataza', 'd1000000-0000-0000-0000-000000000004', true, 1200.00, 150.00, '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- Finance
('e1000000-0000-0000-0000-000000000002', 'Buhle Nkosi',      'd1000000-0000-0000-0000-000000000008', true, 1000.00, 0.00,   '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- PepNextech
('e1000000-0000-0000-0000-000000000003', 'Chantel Adams',    'd1000000-0000-0000-0000-000000000007', true, 1500.00, 240.50, '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- People Support
('e1000000-0000-0000-0000-000000000004', 'Dimitri Silva',    'd1000000-0000-0000-0000-000000000001', true, 1000.00, 45.00,  '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- Business Solution
('e1000000-0000-0000-0000-000000000005', 'Elize Venter',     'd1000000-0000-0000-0000-000000000002', true, 800.00,  550.00, '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- Commercial
('e1000000-0000-0000-0000-000000000006', 'Farai Moyo',       'd1000000-0000-0000-0000-000000000011', true, 1200.00, 0.00,   '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- Supply Chain
('e1000000-0000-0000-0000-000000000007', 'Gcobani Suka',     'd1000000-0000-0000-0000-000000000009', true, 1000.00, 15.00,  '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- Planning
('e1000000-0000-0000-0000-000000000008', 'Hassan Patel',     'd1000000-0000-0000-0000-000000000010', true, 1500.00, 0.00,   '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- Sales
('e1000000-0000-0000-0000-000000000009', 'Irene Naidoo',     'd1000000-0000-0000-0000-000000000005', true, 1000.00, 85.00,  '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'), -- Merchandising
('e1000000-0000-0000-0000-000000000010', 'Johan Small',      'd1000000-0000-0000-0000-000000000006', true, 1000.00, 0.00,   '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'); -- Other

-- 4. Pre-populate Products (20 samples across those categories)
INSERT INTO product (id, name, category_id, price, sale_price, sale_end_date, stock_qty, low_stock_threshold, image_url, is_active) VALUES
-- Chips
('p1000000-0000-0000-0000-000000000001', 'Lays Salted 120g',       'c1000000-0000-0000-0000-000000000001', 24.50, NULL, NULL, 15, 4, NULL, true),
('p1000000-0000-0000-0000-000000000002', 'Lays Fruit Chutney 120g', 'c1000000-0000-0000-0000-000000000001', 24.50, NULL, NULL, 12, 4, NULL, true),
('p1000000-0000-0000-0000-000000000003', 'Simba Cream Cheese 120g', 'c1000000-0000-0000-0000-000000000001', 21.00, NULL, NULL, 8,  4, NULL, true),
('p1000000-0000-0000-0000-000000000004', 'Simba Smoked Beef 120g',  'c1000000-0000-0000-0000-000000000001', 21.00, 18.50, '2026-06-30', 3, 4, NULL, true), -- Low Stock Triggered!

-- Chocolates
('p1000000-0000-0000-0000-000000000005', 'BarOne Large 55g',        'c1000000-0000-0000-0000-000000000002', 16.00, NULL, NULL, 20, 5, NULL, true),
('p1000000-0000-0000-0000-000000000006', 'Whispers 65g',            'c1000000-0000-0000-0000-000000000002', 22.00, NULL, NULL, 10, 3, NULL, true),
('p1000000-0000-0000-0000-000000000007', 'Cadbury Dairy Milk 150g', 'c1000000-0000-0000-0000-000000000002', 38.00, 32.00, '2026-06-15', 14, 5, NULL, true),
('p1000000-0000-0000-0000-000000000008', 'KitKat 4 Finger 41g',     'c1000000-0000-0000-0000-000000000002', 15.00, NULL, NULL, 0,  5, NULL, true), -- Out of Stock!

-- Drinks
('p1000000-0000-0000-0000-000000000009', 'Coca-Cola Can 330ml',     'c1000000-0000-0000-0000-000000000003', 18.00, NULL, NULL, 25, 6, NULL, true),
('p1000000-0000-0000-0000-000000000010', 'Coke Zero Can 330ml',     'c1000000-0000-0000-0000-000000000003', 18.00, NULL, NULL, 18, 6, NULL, true),
('p1000000-0000-0000-0000-000000000011', 'Appletiser Can 330ml',    'c1000000-0000-0000-0000-000000000003', 22.00, 19.50, '2026-06-30', 10, 4, NULL, true),
('p1000000-0000-0000-0000-000000000012', 'Still Water 500ml',       'c1000000-0000-0000-0000-000000000003', 12.00, NULL, NULL, 30, 8, NULL, true),

-- Sweets
('p1000000-0000-0000-0000-000000000013', 'Maynards Wine Gums 125g', 'c1000000-0000-0000-0000-000000000004', 21.50, NULL, NULL, 15, 4, NULL, true),
('p1000000-0000-0000-0000-000000000014', 'Maynards Sour Jelly 125g','c1000000-0000-0000-0000-000000000004', 21.50, NULL, NULL, 9,  4, NULL, true),

-- Biscuits
('p1000000-0000-0000-0000-000000000015', 'Oreo Strawberry 150g',   'c1000000-0000-0000-0000-000000000005', 23.00, NULL, NULL, 11, 3, NULL, true),
('p1000000-0000-0000-0000-000000000016', 'Romany Creams 200g',      'c1000000-0000-0000-0000-000000000005', 34.00, 29.90, '2026-06-25', 5,  3, NULL, true),

-- Snacks
('p1000000-0000-0000-0000-000000000017', 'Biltong Snap Sticks 100g','c1000000-0000-0000-0000-000000000006', 45.00, NULL, NULL, 14, 3, NULL, true),
('p1000000-0000-0000-0000-000000000018', 'Droewors 100g',           'c1000000-0000-0000-0000-000000000006', 42.00, NULL, NULL, 10, 3, NULL, true),
('p1000000-0000-0000-0000-000000000019', 'Salted Peanuts 150g',     'c1000000-0000-0000-0000-000000000006', 15.00, NULL, NULL, 18, 5, NULL, true),
('p1000000-0000-0000-0000-000000000020', 'Jungle Oats Bar 40g',     'c1000000-0000-0000-0000-000000000006', 11.50, NULL, NULL, 22, 5, NULL, true);

-- 5. Pre-populate sample past orders (5 orders)
INSERT INTO "order" (id, order_reference, customer_id, payment_method, total, status, created_at) VALUES
('o1000000-0000-0000-0000-000000000001', 'TS-0001', 'e1000000-0000-0000-0000-000000000001', 'tab',  42.50, 'confirmed', '2026-05-28 10:15:00+02'),
('o1000000-0000-0000-0000-000000000002', 'TS-0002', 'e1000000-0000-0000-0000-000000000003', 'tab',  120.00, 'confirmed', '2026-05-29 11:30:00+02'),
('o1000000-0000-0000-0000-000000000003', 'TS-0003', 'e1000000-0000-0000-0000-000000000005', 'tab',  550.00, 'confirmed', '2026-05-30 14:05:00+02'),
('o1000000-0000-0000-0000-000000000004', 'TS-0004', 'e1000000-0000-0000-0000-000000000004', 'cash', 36.00,  'confirmed', '2026-05-31 09:45:00+02'),
('o1000000-0000-0000-0000-000000000005', 'TS-0005', 'e1000000-0000-0000-0000-000000000007', 'card', 15.00,  'confirmed', '2026-06-01 08:12:00+02');

-- Order Items for sample orders
INSERT INTO order_item (order_id, product_id, quantity, unit_price) VALUES
-- TS-0001 (total: R42.50)
('o1000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000001', 1, 24.50), -- Lays
('o1000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000009', 1, 18.00), -- Coke

-- TS-0002 (total: R120.00)
('o1000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000017', 2, 45.00), -- Biltong Snap Sticks (special/custom price or x2)
('o1000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000011', 1, 30.00), -- custom/sample

-- TS-0003 (total: R550.00)
('o1000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000017', 10, 45.00), -- Biltong x10
('o1000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000010', 5, 18.00),  -- Coke Zero x5
('o1000000-0000-0000-0000-000000000003', 'p1000000-0000-0000-0000-000000000012', 1, 10.00),

-- TS-0004 (total: R36.00)
('o1000000-0000-0000-0000-000000000004', 'p1000000-0000-0000-0000-000000000009', 2, 18.00), -- Coke x2

-- TS-0005 (total: R15.00)
('o1000000-0000-0000-0000-000000000005', 'p1000000-0000-0000-0000-000000000019', 1, 15.00); -- Peanuts

-- 6. Pre-populate Settings and Hashed PINs
-- SHA-256 for default Owner PIN '123456' is '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
-- SHA-256 for default Manager PIN '654321' is 'c8965c0e4c6326e632bca5747683c306d859424618e4eedcf60d3d5fcd7dbdff'
INSERT INTO settings (key, value) VALUES
('shop_name', '1st Floor Tuck Shop'),
('shop_logo', '1F'),
('owner_pin_hash', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'),
('manager_pin_hash', 'c8965c0e4c6326e632bca5747683c306d859424618e4eedcf60d3d5fcd7dbdff'),
('owner_email', 'ulnpsocial@gmail.com'),
('owner_contact', '+27 82 123 4567'),
('trading_hours', '08:00 - 17:00'),
('shop_status', 'open'),
('enable_cash', 'true'),
('enable_tab', 'true'),
('enable_card', 'true'),
('vat_rate', '15'),
('vat_number', '1234567890'),
('session_timeout', '20'),
('low_stock_default', '5'),
('receipt_footer', 'Your personal information is collected solely for order and billing purposes.');
