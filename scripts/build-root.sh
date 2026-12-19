#!/bin/sh
# Builds dist/ with only the files the main site (massageoutcalldubai.com) needs.
# Deploying the repo root used to publish the four other sites, drafts and
# internal files on the main domain as well.
#
# Usage:
#   sh scripts/build-root.sh
#   npx --yes wrangler@4 pages deploy dist --project-name massage-outcall-dubai --branch main --commit-dirty=true
set -eu
cd "$(dirname "$0")/.."

rm -rf dist
mkdir dist
cp index.html 404.html _headers robots.txt sitemap.xml site.webmanifest favicon.ico logo.png dist/
cp -R img dist/img
find dist -name .DS_Store -delete

echo "dist/ ready:"
ls dist
