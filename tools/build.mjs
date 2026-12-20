// Builds www/index.html from the readable sources in src/.
//   src/index.html      page shell: styles + HUD/menu markup (the scripts are added at the end of <body>)
//   src/game.js         the whole game (three.js scene, gameplay, menus)
//   src/android-back.js Android hardware Back button bridge (Capacitor)
// Usage: npm run build:web   (or: node tools/build.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import { minify } from "terser";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

// Conservative CSS minifier: comments, whitespace, spaces around punctuation.
function minCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/;}/g, "}")
    .trim();
}

let shell = read("src/index.html");
shell = shell.replace(/<style>([\s\S]*?)<\/style>/, (_, css) => "<style>" + minCss(css) + "</style>");
shell = shell.replace(/>\s+</g, "><").replace(/^\s+/gm, "").replace(/\n/g, "");
shell = shell.replace(/^<!doctype html>/i, "<!DOCTYPE html>").replace(/\s*\/>/g, ">"); // void elements need no slash

const game = await minify(read("src/game.js"), { compress: { passes: 2 }, mangle: true, toplevel: true });
if (!game.code) throw new Error("terser produced no output");
const bridge = read("src/android-back.js");

const scripts = '<script src="lib/three.min.js"></script>\n<script>' + game.code + "</script>\n<script>\n" + bridge + "</script>";
if (!shell.includes("</body>")) throw new Error("src/index.html has no </body>");
const html = shell.replace("</body>", scripts + "</body>");
writeFileSync(new URL("www/index.html", root), html);
console.log("www/index.html", html.length, "bytes (game " + game.code.length + ")");
