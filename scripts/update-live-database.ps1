# Updates the live database for the starting points and papers (30 Nov 2026).
# Run it yourself:  powershell -ExecutionPolicy Bypass -File scripts\update-live-database.ps1
# Back up the database first. You paste the database address into a hidden box; it's never shown or saved.
# It applies every step or none of them, and it's safe to run again.

$before = @("efa82480eea0", "c4d9a1e7b520")
$after = "d41f7a90c6e5"
$backend = Join-Path (Split-Path $PSScriptRoot) "backend"
$python = Join-Path $backend ".venv\Scripts\python.exe"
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
