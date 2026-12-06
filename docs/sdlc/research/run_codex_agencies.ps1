# Runs the agency research in a throwaway folder, not in the repo.
# Codex browses the web here, so a page could try to steer it. It only gets copies of the notes it
# needs (no .env, no secrets, no code) and no shell network access; web search is its own tool.
# Codex can still read files this Windows account can read, so run it only after closing anything sensitive,
# and prefer a separate low-rights account or a VM for reruns. The two output files are copied back at the end.
$repo = "C:\Users\rinor\Desktop\krijo"
$d = "$repo\docs\sdlc\research"
$work = Join-Path $env:TEMP ("krijo-agencies-" + [guid]::NewGuid().ToString("N").Substring(0, 8))

$inputs = @(
    "research_notes\Krijo Studio brand and social research\kosovo_competitors.md",
    "research_notes\Krijo Studio brand and social research\albania_macedonia_and_comparables.md",
    "research_notes\Krijo new design directions\balkan_agencies.md",
    "docs\business\agency-review-2026-11-30.md",
    "research_notes\Krijo profiles and content strategy\market_update.md",
    "research_notes\Krijo profiles and content strategy\links_review_full.md"
)
foreach ($f in $inputs) {
    $src = Join-Path $repo $f
    if (Test-Path $src) {
        $dst = Join-Path $work $f
        New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
        Copy-Item $src $dst
    }
}
New-Item -ItemType Directory -Force "$work\docs\sdlc\research" | Out-Null

Get-Content "$d\codex_agencies_prompt.md" -Raw | codex exec -C $work -s workspace-write -c web_search=live -o "$d\codex_agencies_run.md" -
$code = $LASTEXITCODE

# Copy back only plain files that sit inside $work (no links), as text, and only if they hold no secret-looking values.
# Codex's sandbox limits writes, not reads, so the scan is the last check before anything reaches the repo.
$secret = 'sk-[A-Za-z0-9_-]{20,}|xkeysib-|re_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|ghp_[A-Za-z0-9]{30,}|postgres(ql)?://[^\s"]*:[^\s"@]+@|BEGIN [A-Z ]*PRIVATE KEY'
$root = (Resolve-Path $work).Path
foreach ($out in @("docs\sdlc\agencies-database.csv", "docs\sdlc\research\agencies_synthesis.md")) {
    $p = Join-Path $work $out
    if (-not (Test-Path -LiteralPath $p -PathType Leaf)) { continue }
    $item = Get-Item -LiteralPath $p
    $chain = @($item) + @($item.Directory)
    $dir = $item.Directory
    while ($dir -and $dir.FullName.Length -gt $root.Length) { $dir = $dir.Parent; $chain += $dir }
    if ($chain | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint -or $_.LinkType }) {
        Write-Warning "Skipped $out`: it or a folder above it is a link."; continue
    }
    if (-not $item.FullName.StartsWith($root + "\")) { Write-Warning "Skipped $out`: outside the work folder."; continue }
    $text = [IO.File]::ReadAllText($item.FullName)
    if ($text -match $secret) { Write-Warning "Skipped $out`: it contains a secret-looking value. Check $p by hand."; $keep = $true; continue }
    [IO.File]::WriteAllText((Join-Path $repo $out), $text, [Text.UTF8Encoding]::new($false))
}

# Remove links first so the delete can't follow one out of $work, then the folder itself.
if (-not $keep) {
    Get-ChildItem -LiteralPath $work -Recurse -Force -Attributes ReparsePoint -ErrorAction SilentlyContinue |
        Sort-Object { $_.FullName.Length } -Descending | ForEach-Object { $_.Delete() }
    cmd /c rmdir /s /q "$work"
}
exit $code
