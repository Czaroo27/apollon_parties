-- Migracja: Dodanie kolumny stripeSessionId do tabel tickets i loge_bookings
-- Data: 2026-02-06
-- Cel: Zapobieganie duplikatom przy ponownym przetwarzaniu webhooków Stripe

-- 1. Dodaj kolumnę stripeSessionId do tabeli tickets
ALTER TABLE tickets 
ADD COLUMN IF NOT EXISTS "stripeSessionId" TEXT;

-- 2. Utwórz indeks na stripeSessionId dla szybkiego wyszukiwania duplikatów
CREATE INDEX IF NOT EXISTS "tickets_stripeSessionId_idx" 
ON tickets("stripeSessionId");

-- 3. Dodaj kolumnę stripeSessionId do tabeli loge_bookings
ALTER TABLE loge_bookings 
ADD COLUMN IF NOT EXISTS "stripeSessionId" TEXT;

-- 4. Utwórz indeks na stripeSessionId dla loge_bookings
CREATE INDEX IF NOT EXISTS "loge_bookings_stripeSessionId_idx" 
ON loge_bookings("stripeSessionId");

-- Sprawdź czy migracja się powiodła
SELECT 
    'tickets' as table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name = 'tickets' 
  AND column_name = 'stripeSessionId'
UNION ALL
SELECT 
    'loge_bookings' as table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name = 'loge_bookings' 
  AND column_name = 'stripeSessionId';
