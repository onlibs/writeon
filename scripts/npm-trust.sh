#!/bin/sh
# Lets .github/workflows/release.yml publish every @writeon package through npm
# trusted publishing (OIDC), without a token. Run it again when the repository
# moves: a package keeps one trusted repository, so the old one is revoked first.
#
# Needs npm >= 11.15 and 2FA. Run it in a real terminal, npm asks for 2FA there.
#   sh scripts/npm-trust.sh              every package
#   sh scripts/npm-trust.sh react vue    only these
set -e
[ $# -gt 0 ] || set -- core advanced html markdown ui react vue kit server element
for p in "$@"; do
  echo "== @writeon/$p"
  npm trust list "@writeon/$p"
  printf 'Id to revoke (Enter: nothing to revoke): '
  read -r id
  if [ -n "$id" ]; then npm trust revoke "@writeon/$p" --id="$id"; fi
  npm trust github "@writeon/$p" --repo onlibs/writeon --file release.yml --allow-publish -y
done
