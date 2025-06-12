import { mkdir, rm, writeFile } from "node:fs/promises";

const outDir = new URL("../dist/", import.meta.url);

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await writeFile(
  new URL("index.html", outDir),
  "<!doctype html><html><head><meta charset=\"utf-8\"><title>BlueHarbor Tackle Supply</title></head><body><h1>BlueHarbor Tackle Supply</h1></body></html>"
);

console.log("Built static site to dist/");
