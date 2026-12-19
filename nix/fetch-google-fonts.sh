#!/usr/bin/env bash
#
# Fetch the Google Fonts used by the site (next/font/google) so that the
# Nix build can run without network access.
#
# This runs as a fixed-output derivation: the CSS and the font binaries are
# stored in the Nix store and injected into the Next.js build via
# NEXT_FONT_GOOGLE_MOCKED_RESPONSES (see nix/make-font-mocks.js).
#
# The User-Agent matters: Google Fonts serves different formats depending on
# the client. Next.js itself uses the exact same UA, so we get the same
# .woff2 payloads it would download at build time.

set -euo pipefail

UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36'

mkdir -p "$out/css" "$out/fonts"

# <name>|<css url>  — the URLs must match the ones Next.js requests, which are
# derived from the `next/font/google` calls in modules/layout/fonts.ts.
families=(
	"red-hat-text|https://fonts.googleapis.com/css2?family=Red+Hat+Text:wght@300..700&display=swap"
	"red-hat-mono|https://fonts.googleapis.com/css2?family=Red+Hat+Mono:wght@300..700&display=swap"
)

for spec in "${families[@]}"; do
	name="${spec%%|*}"
	url="${spec#*|}"

	echo "Fetching CSS for ${name}: ${url}"
	curl -fsSL -A "$UA" "$url" -o "$out/css/${name}.css"

	# Download every font file referenced by the CSS.
	grep -oE 'https://fonts\.gstatic\.com/[^) ]+' "$out/css/${name}.css" | sort -u > "$out/${name}.urls"
	while read -r font_url; do
		[ -n "$font_url" ] || continue
		file="${font_url%%\?*}"
		file="${file##*/}"
		echo "Fetching font: ${file}"
		curl -fsSL -A "$UA" "$font_url" -o "$out/fonts/${file}"
	done < "$out/${name}.urls"
	rm "$out/${name}.urls"
done
