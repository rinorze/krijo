# Adds GEMINI_API_KEY and GROQ_API_KEY to the Vercel production environment.
# Run it yourself:  powershell -ExecutionPolicy Bypass -File scripts\add-ai-keys.ps1
# It reads C:\Users\rinor\Desktop\.env, tests each key, and sends the first working one to Vercel.
# No key is printed on screen.

$envFile = "C:\Users\rinor\Desktop\.env"
$vals = [ordered]@{}
Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*(GEMINI_API_KEY_\d+|GROQ_API_KEY_\d+)\s*=\s*"?([^"\s]+)"?') { $vals["$($matches[1])#$($vals.Count)"] = $matches[2] }
}

function Find-Key($prefix, [scriptblock]$test) {
  foreach ($k in $vals.Keys) {
    if ($k.StartsWith($prefix)) {
      try { if (& $test $vals[$k]) { Write-Host "  $($k.Split('#')[0]) works"; return $vals[$k] } } catch {}
      Write-Host "  $($k.Split('#')[0]) does not work"
    }
  }
  return $null
}

Write-Host "Testing Gemini keys..."
$gemini = Find-Key "GEMINI_API_KEY_" { param($v) (Invoke-WebRequest -UseBasicParsing -Uri "https://generativelanguage.googleapis.com/v1beta/models?key=$v").StatusCode -eq 200 }
Write-Host "Testing Groq keys..."
$groq = Find-Key "GROQ_API_KEY_" { param($v) (Invoke-WebRequest -UseBasicParsing -Uri "https://api.groq.com/openai/v1/models" -Headers @{ Authorization = "Bearer $v" }).StatusCode -eq 200 }

$env:VERCEL_ORG_ID = "team_kNkyJdOapHXmCpxT5DFRHQMY"
$env:VERCEL_PROJECT_ID = "prj_1O0UtAe2tAqU1v3nkDA4iGT13EQC"
$work = Join-Path $env:TEMP "krijo-vc"
New-Item -ItemType Directory -Force $work | Out-Null
Push-Location $work
foreach ($pair in @(@("GEMINI_API_KEY", $gemini), @("GROQ_API_KEY", $groq))) {
  if ($pair[1]) {
    $pair[1] | npx -y vercel@latest env add $pair[0] production --sensitive --force
  } else {
    Write-Host "No working key for $($pair[0]); nothing added."
  }
}
Remove-Item -Force -ErrorAction SilentlyContinue .env.local, .env.development.local
Pop-Location
Write-Host "Done. Redeploy production so the new keys are used: npx vercel@latest redeploy www.krijo.studio --target production (or push to main)."
