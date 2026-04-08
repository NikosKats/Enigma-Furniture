-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;

-- Helper function to check user role
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT AS $$
    SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- =============================================================
-- PROFILES
-- =============================================================
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    USING (auth.user_role() IN ('admin', 'employee'));

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        AND (role = OLD.role OR auth.user_role() = 'admin')
    );

CREATE POLICY "Admins can update any profile"
    ON profiles FOR UPDATE
    USING (auth.user_role() = 'admin');

-- =============================================================
-- ADDRESSES
-- =============================================================
CREATE POLICY "Users can CRUD own addresses"
    ON addresses FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- =============================================================
-- CATEGORIES (public read, admin write)
-- =============================================================
CREATE POLICY "Anyone can view active categories"
    ON categories FOR SELECT
    USING (is_active = true);

CREATE POLICY "Admins can view all categories"
    ON categories FOR SELECT
    USING (auth.user_role() IN ('admin', 'employee'));

CREATE POLICY "Admins can manage categories"
    ON categories FOR ALL
    USING (auth.user_role() = 'admin')
    WITH CHECK (auth.user_role() = 'admin');

-- =============================================================
-- PRODUCTS (public read active, admin write)
-- =============================================================
CREATE POLICY "Anyone can view active products"
    ON products FOR SELECT
    USING (status = 'active');

CREATE POLICY "Admins can view all products"
    ON products FOR SELECT
    USING (auth.user_role() IN ('admin', 'employee'));

CREATE POLICY "Admins can manage products"
    ON products FOR ALL
    USING (auth.user_role() IN ('admin', 'employee'))
    WITH CHECK (auth.user_role() IN ('admin', 'employee'));

-- =============================================================
-- PRODUCT IMAGES (public read, admin write)
-- =============================================================
CREATE POLICY "Anyone can view product images"
    ON product_images FOR SELECT
    USING (true);

CREATE POLICY "Admins can manage product images"
    ON product_images FOR ALL
    USING (auth.user_role() IN ('admin', 'employee'))
    WITH CHECK (auth.user_role() IN ('admin', 'employee'));

-- =============================================================
-- PRODUCT VARIANTS (public read active, admin write)
-- =============================================================
CREATE POLICY "Anyone can view active variants"
    ON product_variants FOR SELECT
    USING (is_active = true);

CREATE POLICY "Admins can manage variants"
    ON product_variants FOR ALL
    USING (auth.user_role() IN ('admin', 'employee'))
    WITH CHECK (auth.user_role() IN ('admin', 'employee'));

-- =============================================================
-- INVENTORY (admin only)
-- =============================================================
CREATE POLICY "Admins can manage inventory"
    ON inventory FOR ALL
    USING (auth.user_role() IN ('admin', 'employee'))
    WITH CHECK (auth.user_role() IN ('admin', 'employee'));

-- =============================================================
-- ORDERS
-- =============================================================
CREATE POLICY "Users can view own orders"
    ON orders FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all orders"
    ON orders FOR SELECT
    USING (auth.user_role() IN ('admin', 'employee'));

CREATE POLICY "Admins can update orders"
    ON orders FOR UPDATE
    USING (auth.user_role() IN ('admin', 'employee'));

CREATE POLICY "Authenticated users can create orders"
    ON orders FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.user_role() = 'admin');

-- =============================================================
-- ORDER ITEMS
-- =============================================================
CREATE POLICY "Users can view own order items"
    ON order_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = order_items.order_id
            AND orders.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all order items"
    ON order_items FOR SELECT
    USING (auth.user_role() IN ('admin', 'employee'));

CREATE POLICY "System can insert order items"
    ON order_items FOR INSERT
    WITH CHECK (true);

-- =============================================================
-- ORDER STATUS HISTORY
-- =============================================================
CREATE POLICY "Users can view own order history"
    ON order_status_history FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = order_status_history.order_id
            AND orders.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all order history"
    ON order_status_history FOR SELECT
    USING (auth.user_role() IN ('admin', 'employee'));

-- =============================================================
-- CARTS
-- =============================================================
CREATE POLICY "Users can manage own cart"
    ON carts FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- =============================================================
-- NOTIFICATIONS (admin/employee only)
-- =============================================================
CREATE POLICY "Staff can view notifications"
    ON notifications FOR SELECT
    USING (auth.user_role() IN ('admin', 'employee'));

CREATE POLICY "Staff can update notifications"
    ON notifications FOR UPDATE
    USING (auth.user_role() IN ('admin', 'employee'));

-- =============================================================
-- REVIEWS
-- =============================================================
CREATE POLICY "Anyone can view approved reviews"
    ON reviews FOR SELECT
    USING (is_approved = true);

CREATE POLICY "Users can create reviews"
    ON reviews FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
    ON reviews FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage reviews"
    ON reviews FOR ALL
    USING (auth.user_role() = 'admin')
    WITH CHECK (auth.user_role() = 'admin');

-- =============================================================
-- DISCOUNT CODES
-- =============================================================
CREATE POLICY "Anyone can read active discount codes"
    ON discount_codes FOR SELECT
    USING (is_active = true);

CREATE POLICY "Admins can manage discount codes"
    ON discount_codes FOR ALL
    USING (auth.user_role() = 'admin')
    WITH CHECK (auth.user_role() = 'admin');

-- =============================================================
-- Enable Realtime for notifications table
-- =============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
