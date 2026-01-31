# Skrypt PowerShell do zarządzania bazą danych Apollon Parties

Write-Host "🎉 Apollon Parties - Database Manager" -ForegroundColor Magenta
Write-Host "=====================================" -ForegroundColor Magenta
Write-Host ""

$DB_COMMAND = "docker exec -e PGPASSWORD=testpass apollon_postgres psql -h 127.0.0.1 -U apollon apollon_parties"

function Show-Menu {
    Write-Host "Wybierz opcję:" -ForegroundColor Cyan
    Write-Host "1. Pokaż wszystkich użytkowników"
    Write-Host "2. Pokaż wszystkie tabele"
    Write-Host "3. Pokaż wszystkie wydarzenia (events)"
    Write-Host "4. Pokaż wszystkie bilety (tickets)"
    Write-Host "5. Otwórz interaktywną sesję PostgreSQL"
    Write-Host "6. Utwórz nowego użytkownika testowego"
    Write-Host "0. Wyjście"
    Write-Host ""
}

while ($true) {
    Show-Menu
    $choice = Read-Host "Twój wybór"
    
    switch ($choice) {
        "1" {
            Write-Host "`n📊 Użytkownicy w bazie:" -ForegroundColor Green
            Invoke-Expression "$DB_COMMAND -c 'SELECT id, email, name, role, LEFT(CAST(\"createdAt\" AS TEXT), 19) as created FROM users;'"
        }
        "2" {
            Write-Host "`n📋 Tabele w bazie:" -ForegroundColor Green
            Invoke-Expression "$DB_COMMAND -c '\dt'"
        }
        "3" {
            Write-Host "`n🎪 Wydarzenia:" -ForegroundColor Green
            Invoke-Expression "$DB_COMMAND -c 'SELECT id, title, date, location, status FROM events LIMIT 10;'"
        }
        "4" {
            Write-Host "`n🎫 Bilety:" -ForegroundColor Green
            Invoke-Expression "$DB_COMMAND -c 'SELECT t.id, u.email as user_email, e.title as event, t.status FROM tickets t JOIN users u ON t.\"userId\" = u.id JOIN events e ON t.\"eventId\" = e.id LIMIT 10;'"
        }
        "5" {
            Write-Host "`n💻 Wchodzę w tryb interaktywny... (wpisz \q aby wyjść)" -ForegroundColor Yellow
            docker exec -it -e PGPASSWORD=testpass apollon_postgres psql -h 127.0.0.1 -U apollon apollon_parties
        }
        "6" {
            $email = Read-Host "Podaj email nowego użytkownika"
            $name = Read-Host "Podaj imię użytkownika"
            Write-Host "Hasło będzie: 123456" -ForegroundColor Yellow
            
            $sql = "INSERT INTO users (id, email, name, password, role, \"createdAt\", \"updatedAt\") VALUES ('user-' || gen_random_uuid()::text, '$email', '$name', '\`$2b\`$10\`$lxK1kaC0TNRmhiRMsK7JTO01XKEu3yHXfkGRtGKrcK.dDFjpoVW/C', 'USER', NOW(), NOW()) ON CONFLICT (email) DO NOTHING RETURNING email, name;"
            
            Invoke-Expression "$DB_COMMAND -c `"$sql`""
            Write-Host "✅ Użytkownik utworzony!" -ForegroundColor Green
        }
        "0" {
            Write-Host "`n👋 Do zobaczenia!" -ForegroundColor Magenta
            exit
        }
        default {
            Write-Host "`n❌ Nieprawidłowy wybór!" -ForegroundColor Red
        }
    }
    
    Write-Host "`n"
    Read-Host "Naciśnij Enter aby kontynuować"
    Clear-Host
}
