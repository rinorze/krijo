# Runs the agency research in a throwaway folder, not in the repo.
# Codex browses the web here, so a page could try to steer it. It only gets copies of the notes it
# needs (no .env, no secrets, no code) and no shell network access; web search is its own tool.
# The two output files are copied back into the repo at the end.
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

foreach ($out in @("docs\sdlc\agencies-database.csv", "docs\sdlc\research\agencies_synthesis.md")) {
    if (Test-Path "$work\$out") { Copy-Item "$work\$out" (Join-Path $repo $out) -Force }
}
Remove-Item -Recurse -Force $work
exit $code
