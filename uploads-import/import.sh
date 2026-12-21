#!/usr/bin/env bash
# Uploads the sketches listed in manifest.tsv through the admin API. Usage: import.sh <import-dir>
set -euo pipefail
DIR="$1"
API=http://localhost:8080
TOKEN=$(curl -sf "$API/api/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"admin@artvault.local","password":"admin12345"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["accessToken"])')

tail -n +2 "$DIR/manifest.tsv" | while IFS=$'\t' read -r file title medium tags featured description; do
  code=$(curl -s -o /tmp/av-resp.json -w '%{http_code}' -X POST "$API/api/admin/artworks" \
    -H "Authorization: Bearer $TOKEN" \
    -F "image=@$DIR/raw/$file.jpg;type=image/jpeg" \
    -F "title=$title" -F "medium=$medium" -F "tags=$tags" \
    -F "featured=$featured" -F "description=$description")
  echo "$code $file $title"
  sleep 0.2   # keeps created_at in upload order
done
