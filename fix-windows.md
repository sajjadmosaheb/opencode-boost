# Fix prompt for OpenCode on Windows

Copy this into OpenCode on Windows to fix the skills issue:

---

I have 175 skills installed at C:\Users\sajjadm\AppData\Roaming\opencode\skills\ but they're not showing up because OpenCode looks for skills alongside the main config at C:\Users\sajjadm\.config\opencode\skills\. Please:

1. Create the skills directory at C:\Users\sajjadm\.config\opencode\skills\

2. Copy ALL 175 skill folders from C:\Users\sajjadm\AppData\Roaming\opencode\skills\ to C:\Users\sajjadm\.config\opencode\skills\

3. Also copy the knowledge directory: C:\Users\sajjadm\AppData\Roaming\opencode\knowledge\ → C:\Users\sajjadm\.config\opencode\knowledge\

4. Also copy AGENTS.md: C:\Users\sajjadm\AppData\Roaming\opencode\AGENTS.md → C:\Users\sajjadm\.config\opencode\AGENTS.md

5. Finally, copy themes: C:\Users\sajjadm\AppData\Roaming\opencode\themes\ → C:\Users\sajjadm\.config\opencode\themes\

6. Count and confirm how many skills are now in C:\Users\sajjadm\.config\opencode\skills\ (should be 175+)

Report back what was copied and the final skill count.

---
