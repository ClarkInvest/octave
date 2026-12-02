#!/bin/sh
# Lance toute la suite de tests depuis la racine du dépôt : sh qa/run_all.sh
# Prérequis : python3, pip install playwright, et Google Chrome (chemin dans $CHROME si besoin).
mkdir -p qa/out
(python3 -m http.server 8770 >/dev/null 2>&1 &)
sleep 1
for t in ladder speed ease anim coach duel tiers modules lessons fix15 avent midi13 im rv lt rg pa tm; do
  echo "== $t"
  timeout 900 python3 qa/$t.py 2>&1 | grep -E "FAIL|TOTAL|Error|Traceback" | head -12
done
