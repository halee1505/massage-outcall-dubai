#!/usr/bin/env bash
# Check whether each landing page opens from Etisalat (e&, AS5384) in the UAE.
# Same test as:
#   globalping http "https://<domain>/" from AS5384+AE --method GET --limit 5
#
# Usage:
#   scripts/check-uae.sh                 # all five domains, 5 probes each
#   scripts/check-uae.sh -l 3            # 3 probes per domain
#   scripts/check-uae.sh -f AS15802+AE   # another network (du = AS15802)
#   scripts/check-uae.sh example.com     # only the domains given
#
# Uses the globalping CLI when installed (brew install globalping),
# otherwise calls the Globalping API directly with curl + python3.

set -uo pipefail

FROM="AS5384+AE"
LIMIT=5
DOMAINS=()

while [ $# -gt 0 ]; do
  case "$1" in
    -f|--from)  FROM="$2"; shift 2 ;;
    -l|--limit) LIMIT="$2"; shift 2 ;;
    -h|--help)  sed -n '2,14p' "$0"; exit 0 ;;
    *)          DOMAINS+=("$1"); shift ;;
  esac
done

if [ ${#DOMAINS[@]} -eq 0 ]; then
  DOMAINS=(
    massageoutcalldubai.com     # main site
    outcallmassagesdubai.com    # Bluehour
    massagesdubaioutcall.com    # Halcyon
    outcalldubaimassages.com    # Sahra
    dubaioutcallmassages.com    # Velour
  )
fi

API="https://api.globalping.io/v1/measurements"

PRINT_RESULTS=$(cat <<'PY'
import json, sys
m = json.loads(sys.stdin.read(), strict=False)
for r in m["results"]:
    p, x = r["probe"], r["result"]
    where = "%s, %s | AS%s %s" % (p.get("city"), p.get("country"), p.get("asn"), p.get("network"))
    if x.get("statusCode"):
        t = (x.get("timings") or {}).get("total")
        print("  OK      %s  %s ms   %s" % (x["statusCode"], t, where))
    else:
        lines = (x.get("rawOutput") or x.get("status") or "failed").strip().splitlines()
        print("  BLOCKED %s   %s" % (lines[0] if lines else "failed", where))
PY
)


# Run one measurement through the API and print "probe | result" lines.
api_check() {
  local url="$1"
  local host="${url#https://}"; host="${host%%/*}"
  local loc body id
  loc="$(python3 -c 'import json,sys; print(json.dumps({"magic": sys.argv[1]}))' "$FROM")"
  body="$(printf '{"type":"http","target":"%s","limit":%s,"locations":[%s],"measurementOptions":{"protocol":"HTTPS","request":{"method":"GET","path":"/"}}}' \
    "$host" "$LIMIT" "$loc")"
  id="$(curl -sS --max-time 20 -X POST "$API" -H 'Content-Type: application/json' -d "$body" \
        | python3 -c 'import json,sys; j=json.load(sys.stdin); print(j.get("id") or "ERR " + j.get("error",{}).get("message","unknown error"))')"
  if [[ "$id" == ERR* ]]; then
    echo "  ${id#ERR }"
    return
  fi
  for _ in $(seq 1 15); do
    local res
    res="$(curl -sS --max-time 20 "$API/$id")"
    if python3 -c 'import json,sys; sys.exit(0 if json.loads(sys.stdin.read(),strict=False)["status"]=="finished" else 1)' <<<"$res"; then
      python3 -c "$PRINT_RESULTS" <<<"$res"
      return
    fi
    sleep 2
  done
  echo "  timed out waiting for results (id $id)"
}

for d in "${DOMAINS[@]}"; do
  url="https://$d/"
  echo "=== $url  (from $FROM, limit $LIMIT)"
  if command -v globalping >/dev/null 2>&1; then
    globalping http "$url" from "$FROM" --method GET --limit "$LIMIT"
  else
    api_check "$url"
  fi
  echo
done
