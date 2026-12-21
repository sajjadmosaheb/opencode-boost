# Diagnostic Prompt for OpenCode on Windows

Copy and paste the text below into the OpenCode app on Windows (as a new message). It will diagnose the skills issue.

---

```
I need to diagnose why skills from opencode-boost aren't showing up. Please:

1. Check and tell me: What version of OpenCode am I running? (Run `opencode --version` or check Help > About)

2. Tell me what config directory OpenCode is using for global config. Check these locations:
   - %APPDATA%\opencode\
   - %USERPROFILE%\.config\opencode\
   - %LOCALAPPDATA%\opencode\

3. Count how many skill folders (with SKILL.md files) exist in:
   - %APPDATA%\opencode\skills\
   - %USERPROFILE%\.config\opencode\skills\

4. Check %APPDATA%\opencode\opencode.jsonc and tell me if there's a "skills" key in it

5. Do the same check for %USERPROFILE%\.config\opencode\opencode.jsonc if it exists

6. Run: ls %APPDATA%\opencode\skills\ and list the first 10 skills

Report back what you find so I can fix the issue.
```
