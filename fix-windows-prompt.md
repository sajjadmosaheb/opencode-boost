# Fix Prompt: Migrate Skills to Correct Directory on Windows

Copy-and-paste the **entire block below** into OpenCode on your Windows machine (as a new conversation):

---

```
I need help migrating 175 boost skills that were installed to the wrong directory. Please do the following:

## Background
The opencode-boost installer put skills in `%APPDATA%\opencode\skills\` but OpenCode V2 on Windows looks for skills in `~\.config\opencode\skills\`. I need to copy them there.

## Steps

1. First, check what already exists at these paths and tell me:
   - `C:\Users\sajjadm\.config\opencode\skills\` — does this folder exist? how many skills?
   - `C:\Users\sajjadm\AppData\Roaming\opencode\skills\` — how many skills?
   - `C:\Users\sajjadm\.config\opencode\opencode.jsonc` — does it have a "skills" key?

2. Create the skills directory if needed:
   ```
   New-Item -ItemType Directory -Force -Path "C:\Users\sajjadm\.config\opencode\skills"
   ```

3. Copy ALL 175+ skill folders from Roaming to .config:
   ```
   Get-ChildItem "C:\Users\sajjadm\AppData\Roaming\opencode\skills" -Directory | ForEach-Object {
       $dest = Join-Path "C:\Users\sajjadm\.config\opencode\skills" $_.Name
       Copy-Item -Path $_.FullName -Destination $dest -Recurse -Force
   }
   ```

4. Also copy themes and knowledge if they don't already exist at .config\opencode:
   - `C:\Users\sajjadm\AppData\Roaming\opencode\themes\` → `C:\Users\sajjadm\.config\opencode\themes\`
   - `C:\Users\sajjadm\AppData\Roaming\opencode\knowledge\` → `C:\Users\sajjadm\.config\opencode\knowledge\`

5. Confirm the result:
   - Count and tell me how many skills are now in `C:\Users\sajjadm\.config\opencode\skills\`
   - List the first 5 skill folder names

Report back everything you find and do.
```
