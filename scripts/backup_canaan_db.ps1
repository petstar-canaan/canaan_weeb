# === BACKUP & RESTORE BASE CANAAN ===
# Auteur : David Frey x ChatGPT

$mysqlPath  = "C:\xampp\mysql\bin\mysql.exe"
$mysqldump  = "C:\xampp\mysql\bin\mysqldump.exe"
$dbName     = "canaan_database"
$user       = "root"
$pass       = ""
$backupDir  = "C:\xampp\htdocs\canaan_site\backups"

# Crée le dossier backups s'il n'existe pas
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir | Out-Null
}

# Nom du fichier de sauvegarde
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = Join-Path $backupDir "$dbName`_$timestamp.sql"

Write-Host "=== Sauvegarde ou restauration de la base $dbName ===" -ForegroundColor Cyan
Write-Host "1) Sauvegarder" -ForegroundColor Yellow
Write-Host "2) Restaurer (le dernier backup)" -ForegroundColor Yellow
$choice = Read-Host "Choix (1/2)"

switch ($choice) {
    "1" {
        # --- SAUVEGARDE ---
        Write-Host "Sauvegarde en cours..." -ForegroundColor Cyan
        Start-Process -FilePath $mysqldump -ArgumentList "-u", $user, $dbName, "-r", $backupFile -NoNewWindow -Wait
        Write-Host "✅ Sauvegarde terminée : $backupFile" -ForegroundColor Green
    }
    "2" {
        # --- RESTAURATION ---
        $lastBackup = Get-ChildItem $backupDir -Filter "$dbName*.sql" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
        if ($null -eq $lastBackup) {
            Write-Host "⚠️ Aucune sauvegarde trouvée dans $backupDir" -ForegroundColor Red
            exit
        }
        Write-Host "Restauration depuis $($lastBackup.Name)..." -ForegroundColor Cyan
        & $mysqlPath -u $user -e "DROP DATABASE IF EXISTS $dbName;"
        & $mysqlPath -u $user -e "CREATE DATABASE $dbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
        Start-Process -FilePath $mysqlPath -ArgumentList "-u", $user, $dbName, "-e", "source $($lastBackup.FullName)" -NoNewWindow -Wait
        Write-Host "✅ Restauration terminée depuis $($lastBackup.Name)" -ForegroundColor Green
    }
    Default {
        Write-Host "❌ Choix invalide." -ForegroundColor Red
    }
}
