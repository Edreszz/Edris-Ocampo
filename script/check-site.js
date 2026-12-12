const fs = require("fs");
const path = require("path");

const root = process.cwd();
const htmlFiles = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (entry.name.endsWith(".html")) htmlFiles.push(fullPath);
  }
}

walk(root);

const failures = [];
const duplicateIds = new Map();

for (const file of htmlFiles) {
  const relative = path.relative(root, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const seen = new Set();

  for (const id of ids) {
    if (seen.has(id)) {
      duplicateIds.set(relative, [...(duplicateIds.get(relative) || []), id]);
    }
    seen.add(id);
  }

  const references = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((match) => match[1]);
  for (const reference of references) {
    if (/^(?:https?:|mailto:|tel:|viber:|javascript:)/.test(reference)) continue;
    const cleanReference = decodeURIComponent(reference.split("?")[0].split("#")[0]);
    if (!cleanReference) continue;
    const resolved = path.resolve(path.dirname(file), cleanReference);
    if (!fs.existsSync(resolved)) failures.push(`${relative}: missing ${reference}`);
  }
}

for (const [file, ids] of duplicateIds) {
  failures.push(`${file}: duplicate IDs ${[...new Set(ids)].join(", ")}`);
}

for (const required of ["robots.txt", "sitemap.xml", "404.html", "pages/resume.html", "pages/privacy.html"]) {
  if (!fs.existsSync(path.join(root, required))) failures.push(`Missing root file: ${required}`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Site check passed: ${htmlFiles.length} HTML files checked.`);
