# Health check

`bash tests/run_health.sh` builds the app from `source/` (the live version), checks that the
live files match, scans the code, and replays real use on a pretend phone with **fake test
accounts** (example.com) and synthetic sample procedures in `fixtures/`. No real data is used.

Needs: python3, node, `pip install playwright openpyxl && playwright install chromium`.
