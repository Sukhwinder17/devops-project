const { Pool } = require('pg');

let pool;

const connectDB = async () => {
  pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'devopsapp',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
  });

  // Test connection
  const client = await pool.connect();
  console.log('✅ PostgreSQL connected');
  
  // Run migrations
  await runMigrations(client);
  client.release();
};

const runMigrations = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'member',
      avatar_color VARCHAR(7) DEFAULT '#6366f1',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(255) NOT NULL,
      description TEXT,
      status VARCHAR(20) DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'done')),
      priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
      tags TEXT[] DEFAULT '{}',
      assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
      created_by UUID REFERENCES users(id) ON DELETE SET NULL,
      due_date TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS activity_log (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE SET NULL,
      action VARCHAR(100) NOT NULL,
      resource_type VARCHAR(50),
      resource_id UUID,
      metadata JSONB DEFAULT '{}',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  // Seed demo data
  const existing = await client.query("SELECT COUNT(*) FROM tasks");
  if (parseInt(existing.rows[0].count) === 0) {
    await client.query(`
      INSERT INTO tasks (title, description, status, priority, tags) VALUES
      ('Setup Docker Infrastructure', 'Configure Docker Compose with all services', 'done', 'critical', ARRAY['devops', 'docker']),
      ('Configure Nginx Reverse Proxy', 'Setup load balancing and SSL termination', 'done', 'high', ARRAY['nginx', 'networking']),
      ('Implement CI/CD Pipeline', 'GitHub Actions workflow for auto-deployment', 'in_progress', 'high', ARRAY['cicd', 'automation']),
      ('Setup Prometheus Monitoring', 'Configure metrics collection and alerting', 'in_progress', 'medium', ARRAY['monitoring', 'prometheus']),
      ('Grafana Dashboard', 'Create beautiful monitoring dashboards', 'review', 'medium', ARRAY['monitoring', 'grafana']),
      ('Redis Caching Layer', 'Implement caching for API responses', 'todo', 'medium', ARRAY['redis', 'performance']),
      ('Database Backup Strategy', 'Automated PostgreSQL backups to S3', 'todo', 'high', ARRAY['database', 'backup']),
      ('Security Hardening', 'Implement security best practices', 'todo', 'critical', ARRAY['security', 'devops']);
    `);
  }

  console.log('✅ Database migrations complete');
};

const query = async (text, params) => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (duration > 1000) {
    console.warn('Slow query detected:', { text, duration });
  }
  return res;
};

const getClient = () => pool.connect();

module.exports = { connectDB, query, getClient };
