-- Utworzenie użytkownika demo
-- Email: demo@apollon.com | Hasło: 123456
DELETE FROM users WHERE email = 'demo@apollon.com';

INSERT INTO users (id, email, name, password, role, "createdAt", "updatedAt") 
VALUES (
  'user-demo-001', 
  'demo@apollon.com', 
  'Demo User', 
  '$2b$10$lxK1kaC0TNRmhiRMsK7JTO01XKEu3yHXfkGRtGKrcK.dDFjpoVW/C', 
  'USER', 
  NOW(), 
  NOW()
);

-- Weryfikacja
SELECT id, email, name, role, LENGTH(password) as password_length FROM users WHERE email = 'demo@apollon.com';
