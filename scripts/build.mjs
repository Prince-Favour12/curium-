import { cpSync, mkdirSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
for (const file of ["index.html", "waitlist.html", "manifest.webmanifest", "service-worker.js", "assets"]) cpSync(file, `dist/${file}`, { recursive: true });
