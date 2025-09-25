-- PostgreSQL Database Setup for Hong Kong Travel Assistant
-- Run this script as the postgres superuser

-- Create database if it doesn't exist
SELECT 'CREATE DATABASE hk_travel_assistant'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'hk_travel_assistant')\gexec

-- Create user if it doesn't exist
DO
$do$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_catalog.pg_roles
      WHERE  rolname = 'travel_user') THEN

      CREATE ROLE travel_user LOGIN PASSWORD 'password123';
   END IF;
END
$do$;

-- Grant database privileges
GRANT ALL PRIVILEGES ON DATABASE hk_travel_assistant TO travel_user;

-- Connect to the database
\c hk_travel_assistant

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO travel_user;
GRANT CREATE ON SCHEMA public TO travel_user;

-- Grant privileges on existing tables and sequences
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO travel_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO travel_user;

-- Grant default privileges for future tables and sequences
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO travel_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO travel_user;

-- Make travel_user owner of the database for full control
ALTER DATABASE hk_travel_assistant OWNER TO travel_user;

-- Verify setup
SELECT 'Database setup completed successfully!' as status;