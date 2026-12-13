#!/usr/bin/env bash
# Crea un usuario en el Supabase LOCAL (no hay registro abierto en la app).
# Uso: scripts/crear-usuario.sh correo@ejemplo.com Contrasena123
set -euo pipefail
CORREO="${1:?Falta el correo}"; PASS="${2:?Falta la contraseña}"
KEY=$(supabase status -o json | python3 -c "import sys,json;print(json.load(sys.stdin)['SECRET_KEY'])")
URL=$(supabase status -o json | python3 -c "import sys,json;print(json.load(sys.stdin)['API_URL'])")
curl -s -X POST "$URL/auth/v1/admin/users" -H "apikey: $KEY" -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$CORREO\",\"password\":\"$PASS\",\"email_confirm\":true}"
echo
