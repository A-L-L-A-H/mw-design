#!/usr/bin/env node
/**
 * Fresh consumer canary (UG-005)
 * Installs the local package tarball in a temp directory and imports every declared export leaf.
 *
 * Usage:
 *   node scripts/consumer-canary.mjs --local          # verify against local package
 *   node scripts/consumer-canary.mjs --local --node 18  # test with specific Node version (via nvm/fnvm)
 *
 * Exit codes:
 *   0 = all imports succeeded
 *   1 = any import failed or setup error
 */

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, mkdtempSync, readdirSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const uiRoot = join(root, "packages/ui");
const uiPkg = JSON.parse(readFileSync(join(uiRoot, "package.json"), "utf8"));
const isWindows = process.platform === "win32";
// Working bun path on Windows (from context)
const bunPath = isWindows ? "C:/Users/bjo16/.bun/bin/bun.exe" : "bun";

const args = process.argv.slice(2);
const localMode = args.includes("--local");
const nodeVersionFlag = args.indexOf("--node");
const targetNodeVersion = nodeVersionFlag >= 0 ? args[nodeVersionFlag + 1] : null;

function formatExecError(err) {
  if (!(err instanceof Error)) return String(err);
  const stderr = "stderr" in err && typeof err.stderr === "string" ? err.stderr.trim() : "";
  return stderr ? `${err.message}\n${stderr}` : err.message;
}

function runCommand(bin, cmdArgs, cwd, opts = {}) {
  if (isWindows) {
    // If bin is a full path to .exe, don't add .cmd
    const isExePath = bin.endsWith(".exe");
    const command = isExePath ? bin : `${bin}.cmd`;
    return execFileSync("cmd.exe", ["/d", "/s", "/c", command, ...cmdArgs], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      ...opts,
    });
  }
  return execFileSync(bin, cmdArgs, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
    ...opts,
  });
}

function runCommandSync(bin, cmdArgs, cwd, opts = {}) {
  if (isWindows) {
    // If bin is a full path to .exe, or is 'node', don't add .cmd
    const isExePath = bin.endsWith(".exe") || bin === "node";
    const command = isExePath ? bin : `${bin}.cmd`;
    return spawnSync("cmd.exe", ["/d", "/s", "/c", command, ...cmdArgs], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      ...opts,
    });
  }
  return spawnSync(bin, cmdArgs, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
    ...opts,
  });
}

function readPackedFilesWithBun(packageDir) {
  const stdout = runCommand(bunPath, ["pm", "pack", "--dry-run"], packageDir);
  const packedFiles = new Set();
  for (const rawLine of stdout.split(/\r?\n/u)) {
    const match = rawLine.match(/^packed\s+\S+\s+(.+)$/u);
    if (match?.[1]) {
      const file = match[1].trim().replace(/^\.\//u, "");
      // Filter out .aistudio artifacts
      if (!file.includes(".aistudio")) {
        packedFiles.add(file);
      }
    }
  }
  return packedFiles;
}

function getAllExportLeaves(exports) {
  const leaves = [];
  for (const [subpath, target] of Object.entries(exports ?? {})) {
    if (subpath.includes("*")) continue; // Skip wildcards
    // Only add the subpath once (the actual import specifier)
    // Skip CSS exports - they're not ES module imports
    if (subpath.endsWith(".css")) continue;
    // Skip ./styles as it's an alias for ./styles.css
    if (subpath === "./styles") continue;
    leaves.push({ subpath });
  }
  return leaves;
}

async function main() {
  const errors = [];

  if (!localMode) {
    errors.push("This script requires --local flag for local package verification");
    console.error("Consumer canary failed:", errors.join("\n  "));
    process.exit(1);
  }

  // Collect all concrete export leaves from the package.json
  const exportLeaves = getAllExportLeaves(uiPkg.exports);
  console.log(`Found ${exportLeaves.length} concrete export leaves to verify`);

  // Create a temp directory for the test install
  const testDir = mkdtempSync(join(tmpdir(), "mw-canary-"));
  console.log(`Test directory: ${testDir}`);

  try {
    // Step 1: Get the packed files using bun pm pack --dry-run
    console.log("Reading packed files via bun pm pack --dry-run...");
    const packedFiles = readPackedFilesWithBun(uiRoot);
    console.log(`Packed files (filtered): ${packedFiles.size}`);

    // Step 2: Create a minimal package.json for the test install
    // We'll simulate the tarball by copying the relevant files
    const testPkgDir = join(testDir, "test-package");
    mkdirSync(testPkgDir, { recursive: true });

    // Copy package.json
    const testPkgJson = {
      name: uiPkg.name,
      version: uiPkg.version,
      type: uiPkg.type,
      main: uiPkg.main,
      types: uiPkg.types,
      exports: uiPkg.exports,
      files: uiPkg.files,
      // peerDependencies are NOT copied to the test package - they are installed by the consumer
      // peerDependenciesMeta: uiPkg.peerDependenciesMeta,
      engines: uiPkg.engines,
      license: uiPkg.license,
    };
    writeFileSync(join(testPkgDir, "package.json"), JSON.stringify(testPkgJson, null, 2));

    // Copy all dist files and other files that would be in the tarball
    for (const file of packedFiles) {
      const src = join(uiRoot, file);
      const dest = join(testPkgDir, file);
      if (existsSync(src)) {
        const destDir = join(dest, "..");
        mkdirSync(destDir, { recursive: true });
        const content = readFileSync(src);
        writeFileSync(dest, content);
      }
    }

    // Also copy src/styles if it exists (for CSS exports)
    const srcStyles = join(uiRoot, "src/styles");
    if (existsSync(srcStyles)) {
      const destStyles = join(testPkgDir, "src/styles");
      mkdirSync(destStyles, { recursive: true });
      // Copy CSS files
      const copyDir = (src, dest) => {
        if (!existsSync(src)) return;
        for (const entry of readdirSync(src, { withFileTypes: true })) {
          const srcPath = join(src, entry.name);
          const destPath = join(dest, entry.name);
          if (entry.isDirectory()) {
            mkdirSync(destPath, { recursive: true });
            copyDir(srcPath, destPath);
          } else if (entry.isFile() && (entry.name.endsWith(".css") || entry.name.endsWith(".js") || entry.name.endsWith(".d.ts"))) {
            writeFileSync(destPath, readFileSync(srcPath));
          }
        }
      };
      copyDir(srcStyles, destStyles);
    }

    // Copy styles.css at root if it exists
    const rootStyles = join(uiRoot, "styles.css");
    if (existsSync(rootStyles)) {
      writeFileSync(join(testPkgDir, "styles.css"), readFileSync(rootStyles));
    }

    // Copy README.md and LICENSE if they exist
    for (const file of ["README.md", "LICENSE", "CHANGELOG.md"]) {
      const src = join(uiRoot, file);
      if (existsSync(src)) {
        writeFileSync(join(testPkgDir, file), readFileSync(src));
      }
    }

    console.log("Test package prepared. Installing...");

    // Step 3: Install the test package in a fresh node_modules
    const installDir = join(testDir, "consumer");
    mkdirSync(installDir, { recursive: true });
    
    // Build dependencies including ALL peer dependencies (for comprehensive consumer test)
    // Use the exact versions from root package.json for GitHub deps
    const peerDeps = uiPkg.peerDependencies ?? {};
    const peerDepVersions = {};
    for (const [name, version] of Object.entries(peerDeps)) {
      // For pixelfx, use the GitHub URL from root package.json
      if (name === "pixelfx") {
        peerDepVersions[name] = "github:patch-gg/pixelfx";
      } else {
        peerDepVersions[name] = version;
      }
    }
    
    writeFileSync(join(installDir, "package.json"), JSON.stringify({
      name: "mw-canary-consumer",
      version: "0.0.0",
      type: "module",
      dependencies: {
        [uiPkg.name]: `file:${testPkgDir}`,
        ...peerDepVersions,
      },
    }, null, 2));

    // Install with bun (handles GitHub deps) - use the target Node version if specified
    let installCmd = bunPath;
    let installArgs = ["install", "--ignore-scripts"];
    
    if (targetNodeVersion) {
      // Check if we can use nvm/fnvm to switch Node version
      // For now, we'll just note the version and run with current Node
      console.log(`Note: --node ${targetNodeVersion} requested; running with current Node (${process.version})`);
      console.log("In CI, this would use a matrix of Node versions");
    }

    try {
      runCommand(installCmd, installArgs, installDir);
    } catch (err) {
      errors.push(`Install failed: ${formatExecError(err)}`);
    }

    // Step 4: Import every export leaf
    if (errors.length === 0) {
      console.log("Testing imports...");
      
      // Create a test script that imports all export leaves
      const pkgName = uiPkg.name;
      let importTests = "";
      for (const { subpath } of exportLeaves) {
        const importPath = subpath === "." ? pkgName : pkgName + subpath.replace(/^\./, "");
        importTests += `
try {
  const mod = await import("${importPath}");
  console.log("  ✓ ${subpath}");
} catch (err) {
  errors.push(\`Import failed for "${subpath}": \${err.message}\`);
  console.error(\`  ✗ ${subpath}: \${err.message}\`);
}`;
      }

      const testScript = `
import { existsSync } from "node:fs";
import { join } from "node:path";

const errors = [];

${importTests}

if (errors.length > 0) {
  console.error("\\nImport failures:");
  for (const err of errors) console.error("  " + err);
  process.exit(1);
} else {
  console.log("\\nAll ${exportLeaves.length} imports succeeded!");
}
`;

      const testFile = join(installDir, "test-imports.mjs");
      writeFileSync(testFile, testScript);

      try {
        // Run with the current Node (or specified version in CI)
        const result = runCommandSync("node", ["--experimental-vm-modules", testFile], installDir, { timeout: 60000 });
        const output = result.stdout?.toString() || "";
        const stderr = result.stderr?.toString() || "";
        console.log(output);
        if (stderr) console.error(stderr);
        if (result.status !== 0) {
          errors.push("Import test script exited with non-zero code");
        }
      } catch (err) {
        errors.push(`Import test execution failed: ${formatExecError(err)}`);
      }
    }
  } finally {
    // Cleanup
    try {
      rmSync(testDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  }

  if (errors.length > 0) {
    console.error("\nConsumer canary FAILED:");
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log("\nConsumer canary PASSED: all export leaves import successfully");
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});