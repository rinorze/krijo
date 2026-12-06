# Updates the live database for the 4 Dec 2026 release: monthly prices from 100 (30 Nov), starting points, jobs and
# papers (30 Nov), the do-not-contact list, next steps and written offers (4 Dec). Every step only adds tables or
# columns, except the monthly prices, which change the 10 project templates. Run it BEFORE the release goes live.
# Run it yourself, from the release folder:
#   powershell -ExecutionPolicy Bypass -File C:\Users\rinor\Desktop\krijo-copy\scripts\update-live-database.ps1
# Back up the database first. You paste the database address into a hidden box; it's never shown or saved.
# It applies every step or none of them, and it's safe to run again.

$before = @("efa82480eea0", "c4d9a1e7b520", "d41f7a90c6e5", "e5b2c8d14f37", "f3a9c6d21b84")
$after = "a8d4e2f6c193"
$backend = Join-Path (Split-Path $PSScriptRoot) "backend"
$python = Join-Path $backend ".venv\Scripts\python.exe"
# The release folder (krijo-copy) has no Python setup of its own: use the one in the main krijo folder.
if (-not (Test-Path $python)) {
  $python = Join-Path (Split-Path (Split-Path $PSScriptRoot)) "krijo\backend\.venv\Scripts\python.exe"
}
if (-not (Test-Path $python)) {
  Write-Host "Stopped. Nothing changed. Couldn't find Python for the backend (backend\.venv)."
  exit 1
}
$old = $env:DATABASE_URL
$log = [IO.Path]::GetTempFileName()

function Get-Version {
  $out = & $python -m alembic current 2>$log
  if ($LASTEXITCODE -ne 0) { return "failed" }
  if ("$out" -match '\b([0-9a-f]{12})\b') { return $matches[1] }
  return "none"
}

function Show-Error {
  # only the last line, with anything that looks like an address hidden
  $line = Get-Content $log | Where-Object { $_.Trim() } | Select-Object -Last 1
  if ($line) { Write-Host ("  " + ($line -replace '\S+://\S+', '[hidden]' -replace 'ep-[\w.-]+', '[hidden]')) }
}

$code = 1
Push-Location $backend
try {
  if ((Read-Host "Have you made a backup in Neon? Type YES to continue") -cne "YES") {
    Write-Host "Stopped. Nothing changed. Make the backup first."
    exit 1
  }
  $secure = Read-Host "Paste the live DATABASE_URL_UNPOOLED, then press Enter (it stays hidden)" -AsSecureString
  $text = (New-Object Net.NetworkCredential("", $secure)).Password
  if ($text -notmatch '(postgres(?:ql)?://[^\s''"]+)') {
    Write-Host "Stopped. Nothing changed. That isn't a database address: it should start with postgresql://"
    exit 1
  }
  $env:DATABASE_URL = $matches[1]
  # Codex made a separate krijo_preview_... test database on the same Neon server (30 Nov). It's already up to date,
  # so choosing it by mistake would look like the live update worked.
  if ($env:DATABASE_URL -match '/krijo_preview_') {
    Write-Host "Stopped. Nothing changed. That's the test database. In Neon, choose the live database, without krijo_preview in its name."
    exit 1
  }

  Write-Host "Checking the database..."
  $now = Get-Version
  if ($now -eq "failed") {
    Write-Host "Stopped. Nothing changed. Couldn't connect to the database:"
    Show-Error
  } elseif ($now -eq $after) {
    Write-Host "This database is already up to date. Nothing changed."
    $code = 0
  } elseif ($before -notcontains $now) {
    Write-Host "Stopped. Nothing changed. This isn't the version I expected ($now). Check that it's the live Krijo database."
  } else {
    Write-Host "Updating from $now to $after..."
    & $python -m alembic upgrade $after 2>$log | Out-Null
    if ($LASTEXITCODE -ne 0) {
      Write-Host "The update failed, so none of it was saved:"
      Show-Error
    } elseif ((Get-Version) -eq $after) {
      Write-Host "Done. The database is updated ($after). Tell Claude: the database update worked."
      $code = 0
    } else {
      Write-Host "The update ran, but the check afterwards failed. Don't deploy. Run this script again to check."
    }
  }
} finally {
  $env:DATABASE_URL = $old
  $text = $null
  Remove-Item -Force -ErrorAction SilentlyContinue $log
  Pop-Location
}
exit $code
