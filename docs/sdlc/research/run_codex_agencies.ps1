$d = "C:\Users\rinor\Desktop\krijo\docs\sdlc\research"
Get-Content "$d\codex_agencies_prompt.md" -Raw | codex exec -C "C:\Users\rinor\Desktop\krijo" -s workspace-write -c sandbox_workspace_write.network_access=true -c web_search=live -o "$d\codex_agencies_run.md" -
exit $LASTEXITCODE
