const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const archiveName = "Open.Generative.AI.Setup.2.1.0.exe";
const releaseUrl = "https://github.com/Anil-matcha/Open-Generative-AI/releases/download/v2.1.0/" + archiveName;
const expectedHash = "35011e3dfdb4040b91d4c1b6745c62f231c1486de48c2a6692477fcb398eede4";
const appDir = path.join(__dirname, "app");

async function checksum(file) {
  const hash = crypto.createHash("sha256");
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
}

function ready(dir) {
  return ["Open Generative AI.exe", "resources/app.asar"].every(name => fs.existsSync(path.join(dir, name)));
}

async function install() {
  if (process.platform !== "win32" || process.arch !== "x64") throw new Error("Windows x64 is required.");
  if (ready(appDir)) return;
  if (fs.existsSync(appDir)) throw new Error("Inspect the existing incomplete app directory before reinstalling.");
  const bundled7z = path.resolve(__dirname, "../../bin/miniforge/Library/bin/7z.exe");
  const sevenZip = fs.existsSync(bundled7z) ? bundled7z : "7z.exe";
  const stage = fs.mkdtempSync(path.join(__dirname, ".install-"));
  try {
    const installer = process.argv[2] || path.join(stage, archiveName);
    if (!process.argv[2]) {
      execFileSync("curl.exe", ["--fail", "--location", "--retry", "2", "--output", installer, releaseUrl], { stdio: "inherit" });
    }
    if (await checksum(installer) !== expectedHash) throw new Error("Release checksum mismatch.");
    execFileSync(sevenZip, ["e", installer, "-ir!app-64.7z", "-o" + stage, "-y"], { stdio: "inherit" });
    const output = path.join(stage, "expanded");
    execFileSync(sevenZip, ["x", path.join(stage, "app-64.7z"), "-o" + output, "-y"], { stdio: "inherit" });
    if (!ready(output)) throw new Error("Incomplete desktop application.");
    if (!ready(appDir)) fs.renameSync(output, appDir);
    console.log("Open Generative AI 2.1.0 is ready.");
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

install().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
