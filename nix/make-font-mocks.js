// Builds the mock file that Next.js reads when NEXT_FONT_GOOGLE_MOCKED_RESPONSES
// is set. It maps the exact CSS URLs that `next/font/google` requests to the
// pre-fetched CSS, with every remote font URL rewritten to a local file in the
// Nix store.
//
// Next.js' font loader then reads the font binaries straight from the store,
// which keeps `nix build` completely network-free.

const fs = require("node:fs");
const path = require("node:path");

const fontsDir = process.argv[2];
const outFile = process.argv[3];

if (!fontsDir || !outFile) {
	console.error("usage: make-font-mocks.js <fonts-dir> <out-file>");
	process.exit(1);
}

// These keys are the URLs Next.js builds for the calls in
// modules/layout/fonts.ts. They must match byte for byte.
const cssUrls = {
	"red-hat-text": "https://fonts.googleapis.com/css2?family=Red+Hat+Text:wght@300..700&display=swap",
	"red-hat-mono": "https://fonts.googleapis.com/css2?family=Red+Hat+Mono:wght@300..700&display=swap",
};

const mocks = {};

for (const [name, url] of Object.entries(cssUrls)) {
	const cssPath = path.join(fontsDir, "css", `${name}.css`);
	let css = fs.readFileSync(cssPath, "utf8");

	css = css.replace(/https:\/\/fonts\.gstatic\.com\/[^)\s]+/g, (remote) => {
		const file = remote.split("?")[0].split("/").pop();
		return path.join(fontsDir, "fonts", file);
	});

	mocks[url] = css;
}

fs.writeFileSync(outFile, `module.exports = ${JSON.stringify(mocks, null, 2)};\n`);
