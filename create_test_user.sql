CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  "emailVerified" TIMESTAMP,
  phone TEXT,
  password TEXT,
  image TEXT,
  role TEXT NOT NULL DEFAULT 'USER',
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (id, email, name, password, role, "createdAt", "updatedAt") 
VALUES (
  'test-user-123', 
  'test@test.com', 
  'Test User', 
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 
  'USER', 
  NOW(), 
  NOW()
) ON CONFLICT (email) DO NOTHING;
