# PostgreSQL Database Setup Guide

This guide will help you set up PostgreSQL for the Hong Kong Travel Assistant. PostgreSQL is a powerful, reliable database that will store all your chat history, itineraries, and user feedback.

## 🗄️ **What is PostgreSQL?**

**For beginners:** Think of PostgreSQL as a digital filing cabinet that stores all the information from your travel assistant app. Every conversation, travel plan, and user rating gets saved here so you can access it later.

**Why PostgreSQL?**
- **Reliable**: Won't lose your data
- **Fast**: Handles many users at once
- **Flexible**: Can store complex travel data
- **Popular**: Used by many major websites

## 🚀 **Installation Options**

### **Option 1: Local Development (Recommended for Learning)**

#### **On Ubuntu/Linux Mint:**
```bash
# Update package list
sudo apt update

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Check if it's running
sudo systemctl status postgresql
```

#### **On macOS:**
```bash
# Using Homebrew (install Homebrew first if you don't have it)
brew install postgresql

# Start PostgreSQL
brew services start postgresql
```

#### **On Windows:**
1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Run the installer
3. Follow the setup wizard
4. Remember the password you set for the 'postgres' user

### **Option 2: Docker (Easy Setup)**
```bash
# Pull and run PostgreSQL in Docker
docker run --name hk-travel-db \
  -e POSTGRES_DB=hk_travel_assistant \
  -e POSTGRES_USER=travel_user \
  -e POSTGRES_PASSWORD=your_secure_password \
  -p 5432:5432 \
  -d postgres:15

# Check if it's running
docker ps
```

### **Option 3: Cloud Database (Production)**
- **AWS RDS**: Managed PostgreSQL on Amazon
- **Google Cloud SQL**: Google's managed database
- **Heroku Postgres**: Simple cloud database
- **Supabase**: Modern PostgreSQL with extras

## 🔧 **Database Setup**

### **Step 1: Create Database and User**

```bash
# Connect to PostgreSQL as admin
sudo -u postgres psql

# Create database
CREATE DATABASE hk_travel_assistant;

# Create user
CREATE USER travel_user WITH PASSWORD 'your_secure_password';

# Grant permissions
GRANT ALL PRIVILEGES ON DATABASE hk_travel_assistant TO travel_user;

# Exit PostgreSQL
\q
```

### **Step 2: Configure Environment Variables**

Update your `.env` file in the backend directory:

```bash
# Database Configuration
DATABASE_URL="postgresql://travel_user:your_secure_password@localhost:5432/hk_travel_assistant?schema=public"
```

**For Docker setup:**
```bash
DATABASE_URL="postgresql://travel_user:your_secure_password@localhost:5432/hk_travel_assistant?schema=public"
```

**For cloud databases:**
```bash
# Example for cloud database (replace with your actual connection string)
DATABASE_URL="postgresql://username:password@your-db-host.com:5432/hk_travel_assistant?schema=public"
```

### **Step 3: Run Database Migrations**

```bash
# Navigate to backend directory
cd hk-travel-assistant/backend

# Generate Prisma client
npx prisma generate

# Run database migrations (creates all tables)
npx prisma migrate dev --name init

# Optional: View your database
npx prisma studio
```

## 📊 **Understanding the Database Structure**

Your Hong Kong Travel Assistant uses these main tables:

### **Sessions Table**
- **Purpose**: Tracks each conversation
- **Contains**: Session ID, creation time
- **Think of it as**: A folder for each chat conversation

### **Messages Table**
- **Purpose**: Stores all chat messages
- **Contains**: User messages, AI responses, timestamps
- **Think of it as**: The actual conversation history

### **Itineraries Table**
- **Purpose**: Stores travel plans
- **Contains**: Trip details, costs, duration
- **Think of it as**: Saved travel plans

### **Activities Table**
- **Purpose**: Things to do in Hong Kong
- **Contains**: Attractions, restaurants, costs, locations
- **Think of it as**: A catalog of places to visit

### **Feedback Table**
- **Purpose**: User ratings and comments
- **Contains**: Star ratings, reviews, suggestions
- **Think of it as**: User reviews for activities

## 🧪 **Testing Your Database**

### **Test Connection**
```bash
# Test if you can connect
psql "postgresql://travel_user:your_secure_password@localhost:5432/hk_travel_assistant"

# List tables (should show your app tables)
\dt

# Exit
\q
```

### **Test with Your App**
```bash
# Start your backend server
cd hk-travel-assistant/backend
npm run dev

# Look for this message in the logs:
# ✅ Database connection successful
```

### **View Data with Prisma Studio**
```bash
# Open database browser
npx prisma studio

# This opens a web interface at http://localhost:5555
# You can view and edit your data here
```

## 🔒 **Security Best Practices**

### **For Development:**
- Use a strong password for your database user
- Don't commit your `.env` file to version control
- Keep your database updated

### **For Production:**
- Use environment variables for all credentials
- Enable SSL connections
- Set up regular backups
- Use a managed database service
- Restrict network access

## 🚨 **Troubleshooting**

### **Common Issues:**

#### **"Connection refused" Error**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start if not running
sudo systemctl start postgresql
```

#### **"Authentication failed" Error**
- Check your username and password in DATABASE_URL
- Make sure the user has proper permissions

#### **"Database does not exist" Error**
```bash
# Create the database
sudo -u postgres createdb hk_travel_assistant
```

#### **"Port 5432 already in use" Error**
- Another PostgreSQL instance might be running
- Change the port in your DATABASE_URL or stop the other instance

### **Reset Database (if needed)**
```bash
# Drop and recreate database
sudo -u postgres psql
DROP DATABASE hk_travel_assistant;
CREATE DATABASE hk_travel_assistant;
GRANT ALL PRIVILEGES ON DATABASE hk_travel_assistant TO travel_user;
\q

# Run migrations again
npx prisma migrate dev --name reset
```

## 📈 **Monitoring Your Database**

### **Check Database Size**
```sql
SELECT pg_size_pretty(pg_database_size('hk_travel_assistant'));
```

### **View Table Statistics**
```sql
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes
FROM pg_stat_user_tables;
```

### **Monitor Active Connections**
```sql
SELECT count(*) FROM pg_stat_activity;
```

## 🎯 **Next Steps**

Once your database is set up:

1. **Test the API endpoints** - Try creating messages and itineraries
2. **Explore Prisma Studio** - View your data in the web interface
3. **Set up backups** - Protect your data
4. **Monitor performance** - Keep an eye on database health

## 📚 **Useful Commands Reference**

```bash
# Database Management
sudo systemctl start postgresql    # Start PostgreSQL
sudo systemctl stop postgresql     # Stop PostgreSQL
sudo systemctl status postgresql   # Check status

# Prisma Commands
npx prisma generate               # Generate client
npx prisma migrate dev           # Run migrations
npx prisma studio               # Open database browser
npx prisma db push              # Push schema changes
npx prisma db pull              # Pull schema from database

# PostgreSQL Commands
psql -U username -d database     # Connect to database
\l                              # List databases
\dt                             # List tables
\d table_name                   # Describe table
\q                              # Quit
```

Your PostgreSQL database is now ready to power your Hong Kong Travel Assistant! 🎉