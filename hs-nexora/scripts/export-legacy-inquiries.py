#!/usr/bin/env python3
"""Offline, one-time SQLite reader. Not installed, imported or run by Vercel.
Uses Python's standard library; never deletes or changes the source database.
Usage: python3 scripts/export-legacy-inquiries.py /private/inquiries.sqlite /private/inquiries.json
"""
import json, os, sqlite3, sys
from pathlib import Path
source = Path(sys.argv[1]).resolve()
output = Path(sys.argv[2]).resolve()
if not source.is_file():
    raise SystemExit('Source database does not exist.')
connection = sqlite3.connect(source.as_uri() + '?mode=ro', uri=True)
connection.row_factory = sqlite3.Row
rows = [dict(row) for row in connection.execute('SELECT id,name,email,whatsapp,service,description,created_at,notification_status FROM inquiries ORDER BY created_at,id')]
connection.close()
output.parent.mkdir(parents=True, exist_ok=True)
fd = os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, 'w', encoding='utf-8') as file:
    json.dump(rows, file, ensure_ascii=False, indent=2)
print(f'Exported {len(rows)} legacy inquiries. Private file created; original database unchanged.')
