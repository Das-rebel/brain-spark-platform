-- Enhanced Security Implementation for Brain Spark
-- Additional RLS policies, admin controls, and audit logging

-- ============================================================================
-- ADMIN ROLE AND PERMISSIONS
-- ============================================================================

-- Create admin role if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'brainspark_admin') THEN
        CREATE ROLE brainspark_admin;
    END IF;
END
$$;

-- Grant admin permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO brainspark_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO brainspark_admin;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO brainspark_admin;

-- ============================================================================
-- AUDIT LOGGING SYSTEM
-- ============================================================================

-- Create audit log table
CREATE TABLE audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id UUID NOT NULL,
    operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    old_values JSONB,
    new_values JSONB,
    user_id UUID,
    user_email TEXT,
    ip_address INET,
    user_agent TEXT,
    session_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for audit logs
CREATE INDEX idx_audit_logs_table_name ON audit_logs(table_name);
CREATE INDEX idx_audit_logs_record_id ON audit_logs(record_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_operation ON audit_logs(operation);

-- Enable RLS on audit logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Audit log policies (admins can see all, users can see their own actions)
CREATE POLICY "Users can view their own audit logs" ON audit_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all audit logs" ON audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE id = auth.uid()
            AND raw_user_meta_data->>'role' = 'admin'
        )
    );

-- ============================================================================
-- AUDIT TRIGGER FUNCTIONS
-- ============================================================================

-- Generic audit function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
DECLARE
    old_row JSONB;
    new_row JSONB;
    user_id UUID;
    user_email TEXT;
BEGIN
    -- Get current user info
    user_id := auth.uid();
    user_email := auth.email();

    -- Handle different operations
    IF TG_OP = 'DELETE' THEN
        old_row := to_jsonb(OLD);
        new_row := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
        old_row := to_jsonb(OLD);
        new_row := to_jsonb(NEW);
    ELSIF TG_OP = 'INSERT' THEN
        old_row := NULL;
        new_row := to_jsonb(NEW);
    END IF;

    -- Insert audit log
    INSERT INTO audit_logs (
        table_name,
        record_id,
        operation,
        old_values,
        new_values,
        user_id,
        user_email
    ) VALUES (
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        old_row,
        new_row,
        user_id,
        user_email
    );

    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- AUDIT TRIGGERS FOR SENSITIVE TABLES
-- ============================================================================

-- Users table audit
CREATE TRIGGER audit_users_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Bookmarks table audit
CREATE TRIGGER audit_bookmarks_trigger
    AFTER INSERT OR UPDATE OR DELETE ON bookmarks
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Actionables table audit
CREATE TRIGGER audit_actionables_trigger
    AFTER INSERT OR UPDATE OR DELETE ON actionables
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- ============================================================================
-- ENHANCED RLS POLICIES
-- ============================================================================

-- Admin override policies for emergency access
CREATE POLICY "Admins can view all users" ON users
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE id = auth.uid()
            AND raw_user_meta_data->>'role' = 'admin'
        )
    );

CREATE POLICY "Admins can manage all bookmarks" ON bookmarks
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE id = auth.uid()
            AND raw_user_meta_data->>'role' = 'admin'
        )
    );

CREATE POLICY "Admins can manage all actionables" ON actionables
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users
            WHERE id = auth.uid()
            AND raw_user_meta_data->>'role' = 'admin'
        )
    );

-- ============================================================================
-- SECURITY FUNCTIONS
-- ============================================================================

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM auth.users
        WHERE id = user_uuid
        AND raw_user_meta_data->>'role' = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user owns resource
CREATE OR REPLACE FUNCTION owns_resource(resource_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN auth.uid() = resource_user_id OR is_admin();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate email domain (for future enterprise features)
CREATE OR REPLACE FUNCTION validate_email_domain(user_email TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    allowed_domains TEXT[] := ARRAY['gmail.com', 'yahoo.com', 'outlook.com', 'brainspark.app'];
    email_domain TEXT;
BEGIN
    email_domain := split_part(user_email, '@', 2);
    RETURN email_domain = ANY(allowed_domains);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RATE LIMITING TABLES
-- ============================================================================

-- User actions tracking for rate limiting
CREATE TABLE user_actions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL,
    action_count INTEGER DEFAULT 1,
    time_window TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('hour', NOW()),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, action_type, time_window)
);

-- Rate limiting policies
CREATE TABLE rate_limits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    action_type TEXT UNIQUE NOT NULL,
    max_actions_per_hour INTEGER NOT NULL,
    max_actions_per_day INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default rate limits
INSERT INTO rate_limits (action_type, max_actions_per_hour, max_actions_per_day) VALUES
('bookmark_create', 100, 500),
('bookmark_update', 200, 1000),
('bookmark_delete', 50, 200),
('search_query', 300, 1500),
('learning_path_create', 20, 100),
('actionable_create', 50, 250)
ON CONFLICT (action_type) DO NOTHING;

-- Enable RLS on rate limiting tables
ALTER TABLE user_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

-- Rate limiting policies
CREATE POLICY "Users can view their own actions" ON user_actions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all user actions" ON user_actions
    FOR SELECT USING (is_admin());

CREATE POLICY "Everyone can view rate limits" ON rate_limits
    FOR SELECT USING (true);

-- ============================================================================
-- RATE LIMITING FUNCTIONS
-- ============================================================================

-- Function to check rate limit
CREATE OR REPLACE FUNCTION check_rate_limit(
    p_user_id UUID,
    p_action_type TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_limit RECORD;
    v_current_count INTEGER;
BEGIN
    -- Get rate limit for action type
    SELECT * INTO v_limit
    FROM rate_limits
    WHERE action_type = p_action_type;

    IF NOT FOUND THEN
        RETURN TRUE; -- No limit defined, allow action
    END IF;

    -- Count actions in current hour
    SELECT COALESCE(SUM(action_count), 0) INTO v_current_count
    FROM user_actions
    WHERE user_id = p_user_id
      AND action_type = p_action_type
      AND time_window = date_trunc('hour', NOW());

    -- Check if limit exceeded
    IF v_current_count >= v_limit.max_actions_per_hour THEN
        RETURN FALSE;
    END IF;

    -- Update or insert action count
    INSERT INTO user_actions (user_id, action_type, action_count, time_window)
    VALUES (p_user_id, p_action_type, 1, date_trunc('hour', NOW()))
    ON CONFLICT (user_id, action_type, time_window)
    DO UPDATE SET action_count = user_actions.action_count + 1;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- DATA ENCRYPTION FUNCTIONS
-- ============================================================================

-- Function to encrypt sensitive data (placeholder for future implementation)
CREATE OR REPLACE FUNCTION encrypt_sensitive_data(data TEXT)
RETURNS TEXT AS $$
BEGIN
    -- Placeholder for encryption logic
    -- In production, use pgcrypto or external encryption service
    RETURN encode(data::bytea, 'base64');
END;
$$ LANGUAGE plpgsql;

-- Function to decrypt sensitive data (placeholder for future implementation)
CREATE OR REPLACE FUNCTION decrypt_sensitive_data(encrypted_data TEXT)
RETURNS TEXT AS $$
BEGIN
    -- Placeholder for decryption logic
    RETURN decode(encrypted_data, 'base64')::TEXT;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SESSION MANAGEMENT
-- ============================================================================

-- Function to create user session
CREATE OR REPLACE FUNCTION create_user_session(
    p_user_id UUID,
    p_device_info JSONB DEFAULT '{}',
    p_app_version TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    session_id UUID;
BEGIN
    session_id := gen_random_uuid();

    INSERT INTO user_sessions (
        id,
        user_id,
        session_start,
        device_info,
        app_version
    ) VALUES (
        session_id,
        p_user_id,
        NOW(),
        p_device_info,
        p_app_version
    );

    RETURN session_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to end user session
CREATE OR REPLACE FUNCTION end_user_session(p_session_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE user_sessions
    SET session_end = NOW()
    WHERE id = p_session_id
      AND user_id = auth.uid()
      AND session_end IS NULL;

    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SECURITY MONITORING VIEWS
-- ============================================================================

-- View for security monitoring
CREATE VIEW security_monitoring AS
SELECT
    al.created_at,
    al.user_email,
    al.operation,
    al.table_name,
    al.old_values,
    al.new_values,
    u.name as user_name
FROM audit_logs al
LEFT JOIN users u ON al.user_id = u.id
ORDER BY al.created_at DESC;

-- View for rate limiting violations
CREATE VIEW rate_limit_violations AS
SELECT
    ua.user_id,
    u.email,
    ua.action_type,
    ua.action_count,
    rl.max_actions_per_hour,
    ua.time_window,
    CASE WHEN ua.action_count > rl.max_actions_per_hour THEN 'VIOLATION' ELSE 'NORMAL' END as status
FROM user_actions ua
JOIN rate_limits rl ON ua.action_type = rl.action_type
JOIN users u ON ua.user_id = u.id
WHERE ua.action_count >= rl.max_actions_per_hour
ORDER BY ua.time_window DESC, ua.action_count DESC;

-- View for active user sessions
CREATE VIEW active_sessions AS
SELECT
    us.id,
    us.user_id,
    u.email,
    u.name,
    us.session_start,
    us.device_info,
    us.app_version,
    EXTRACT(EPOCH FROM (NOW() - us.session_start)) / 60 as session_minutes
FROM user_sessions us
JOIN users u ON us.user_id = u.id
WHERE us.session_end IS NULL
ORDER BY us.session_start DESC;

-- ============================================================================
-- SECURITY TESTING DATA
-- ============================================================================

-- Insert test admin user (for development/testing only)
-- Remove in production
INSERT INTO auth.users (
    id,
    email,
    raw_user_meta_data
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@brainspark.app',
    '{"role": "admin", "name": "Brain Spark Admin"}'
) ON CONFLICT (id) DO NOTHING;

-- Insert corresponding user record
INSERT INTO users (
    id,
    email,
    name,
    preferences
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@brainspark.app',
    'Brain Spark Admin',
    '{"role": "admin", "permissions": ["read", "write", "delete", "admin"]}'
) ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- SECURITY VALIDATION QUERIES
-- ============================================================================

-- Query to validate RLS is working
-- SELECT id, email FROM users; -- Should only return current user's data

-- Query to check audit logs
-- SELECT * FROM security_monitoring LIMIT 10;

-- Query to check rate limits
-- SELECT * FROM rate_limit_violations WHERE status = 'VIOLATION';

-- Query to check active sessions
-- SELECT * FROM active_sessions;
