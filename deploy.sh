#!/bin/sh
set -e

node script/check-site.js
git add -A