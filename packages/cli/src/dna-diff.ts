#!/usr/bin/env bun
/**
 * DNA Visual Diff CLI
 * Compares two DNA specifications and reports differences.
 * Usage: mw-dna diff --left <spec> --right <spec> [--format json|html|md]
 */

import { resolveDna, createBuiltinDnaSpecs, type DnaSpec, type ResolvedDna, type DnaContext } from "../../dna-runtime/src/resolve.ts";

/** Supported output formats */
type OutputFormat = "json" | "html" | "md";

/** CLI arguments */
interface CliArgs {
  left: string;
  right: string;
  format: OutputFormat;
}

/** Diff result for a token */
interface TokenDiff {
  token: string;
  left: string | null;
  right: string | null;
  type: "added" | "removed" | "changed";
  breaking: boolean;
}

/** Diff result for jsConfig.motion */
interface MotionDiff {
  field: string;
  left: string | number | boolean | null;
  right: string | number | boolean | null;
  type: "changed";
  breaking: boolean;
}

/** Complete diff result */
interface DiffResult {
  cssVariables: TokenDiff[];
  jsConfig: {
    motion: MotionDiff[];
  };
  metadata: {
    contentHash: {
      left: string;
      right: string;
      changed: boolean;
      breaking: boolean;
    };
  };
  summary: {
    added: number;
    removed: number;
    changed: number;
    breaking: number;
  };
}

/** Parse CLI arguments */
function parseArgs(args: string[]): CliArgs {
  const result: CliArgs = { left: "", right: "", format: "json" };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--left" || arg === "-l") {
      result.left = args[++i] ?? "";
    } else if (arg === "--right" || arg === "-r") {
      result.right = args[++i] ?? "";
    } else if (arg === "--format" || arg === "-f") {
      const fmt = args[++i];
      if (fmt === "json" || fmt === "html" || fmt === "md") {
        result.format = fmt;
      } else {
        throw new Error(`Invalid format: ${fmt}. Must be json, html, or md`);
      }
    } else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
  }
  
  if (!result.left || !result.right) {
    throw new Error("Both --left and --right are required");
  }
  
  return result;
}

/** Load a DNA spec from file or builtin preset */
async function loadDnaSpec(input: string): Promise<DnaSpec> {
  // Check if it's a builtin preset ID
  const builtins = createBuiltinDnaSpecs();
  const builtin = builtins.find(b => b.id === input);
  if (builtin) {
    return builtin;
  }
  
  // Try to load from file
  try {
    const file = Bun.file(input);
    const text = await file.text();
    const spec = JSON.parse(text) as DnaSpec;
    return spec;
  } catch (error) {
    throw new Error(`Failed to load DNA spec from "${input}": ${error}`);
  }
}

/** Create a minimal context for resolving DNA */
function createContext(dna: DnaSpec): DnaContext {
  return {
    skin: dna.requires.skin,
    mode: dna.requires.mode,
    density: dna.requires.density,
    dna,
    reducedMotion: false,
  };
}

/** Check if a token name is contrast-related */
function isContrastToken(token: string): boolean {
  const lower = token.toLowerCase();
  return lower.includes("contrast") || lower.includes("color");
}

/** Compare two color values and detect significant contrast changes */
function isSignificantContrastChange(left: string, right: string): boolean {
  // Simple heuristic: if both are valid color values and differ significantly
  // For now, treat any change to contrast/color tokens as potentially breaking
  // More sophisticated contrast ratio calculation could be added later
  return left !== right;
}

/** Diff two token maps */
function diffTokenMaps(left: Record<string, string>, right: Record<string, string>): TokenDiff[] {
  const allKeys = new Set([...Object.keys(left), ...Object.keys(right)]);
  const diffs: TokenDiff[] = [];
  
  for (const key of allKeys) {
    const leftVal = left[key] ?? null;
    const rightVal = right[key] ?? null;
    
    if (leftVal === null && rightVal !== null) {
      diffs.push({
        token: key,
        left: null,
        right: rightVal,
        type: "added",
        breaking: false, // Added tokens are not breaking by default
      });
    } else if (leftVal !== null && rightVal === null) {
      diffs.push({
        token: key,
        left: leftVal,
        right: null,
        type: "removed",
        breaking: isContrastToken(key), // Removing contrast/color tokens is breaking
      });
    } else if (leftVal !== rightVal) {
      const breaking = isContrastToken(key) && isSignificantContrastChange(leftVal, rightVal);
      diffs.push({
        token: key,
        left: leftVal,
        right: rightVal,
        type: "changed",
        breaking,
      });
    }
  }
  
  return diffs.sort((a, b) => a.token.localeCompare(b.token));
}

/** Diff two motion configs */
function diffMotionConfigs(
  left: ResolvedDna["jsConfig"]["motion"],
  right: ResolvedDna["jsConfig"]["motion"]
): MotionDiff[] {
  const diffs: MotionDiff[] = [];
  const allKeys = new Set([...Object.keys(left), ...Object.keys(right)]);
  
  for (const key of allKeys) {
    const leftVal = (left as Record<string, unknown>)[key] ?? null;
    const rightVal = (right as Record<string, unknown>)[key] ?? null;
    
    if (leftVal !== rightVal) {
      diffs.push({
        field: key,
        left: leftVal as string | number | boolean | null,
        right: rightVal as string | number | boolean | null,
        type: "changed",
        breaking: false, // Motion config changes are not typically breaking
      });
    }
  }
  
  return diffs.sort((a, b) => a.field.localeCompare(b.field));
}

/** Compute complete diff between two resolved DNA */
function computeDiff(leftResolved: ResolvedDna, rightResolved: ResolvedDna): DiffResult {
  const cssVariables = diffTokenMaps(
    leftResolved.cssVariables as Record<string, string>,
    rightResolved.cssVariables as Record<string, string>
  );
  
  const motion = diffMotionConfigs(leftResolved.jsConfig.motion, rightResolved.jsConfig.motion);
  
  const contentHashChanged = leftResolved.metadata.contentHash !== rightResolved.metadata.contentHash;
  const contentHashBreaking = contentHashChanged && cssVariables.some(d => d.breaking);
  
  const summary = {
    added: cssVariables.filter(d => d.type === "added").length,
    removed: cssVariables.filter(d => d.type === "removed").length,
    changed: cssVariables.filter(d => d.type === "changed").length,
    breaking: cssVariables.filter(d => d.breaking).length + (contentHashBreaking ? 1 : 0),
  };
  
  return {
    cssVariables,
    jsConfig: { motion },
    metadata: {
      contentHash: {
        left: leftResolved.metadata.contentHash,
        right: rightResolved.metadata.contentHash,
        changed: contentHashChanged,
        breaking: contentHashBreaking,
      },
    },
    summary,
  };
}

/** Output as JSON */
function outputJson(diff: DiffResult): string {
  return JSON.stringify(diff, null, 2);
}

/** Output as Markdown */
function outputMarkdown(diff: DiffResult): string {
  const lines: string[] = [];
  lines.push("# DNA Diff Report");
  lines.push("");
  lines.push(`**Summary:** +${diff.summary.added} added, -${diff.summary.removed} removed, ~${diff.summary.changed} changed, !${diff.summary.breaking} breaking`);
  lines.push("");
  
  if (diff.metadata.contentHash.changed) {
    lines.push("## Metadata");
    lines.push(`- **Content Hash Changed:** ${diff.metadata.contentHash.left} → ${diff.metadata.contentHash.right}`);
    lines.push(`- **Breaking:** ${diff.metadata.contentHash.breaking ? "Yes" : "No"}`);
    lines.push("");
  }
  
  if (diff.cssVariables.length > 0) {
    lines.push("## CSS Variables");
    lines.push("");
    lines.push("| Token | Left | Right | Type | Breaking |");
    lines.push("|-------|------|-------|------|----------|");
    
    for (const d of diff.cssVariables) {
      const left = d.left ?? "(added)";
      const right = d.right ?? "(removed)";
      const typeIcon = d.type === "added" ? "+" : d.type === "removed" ? "-" : "~";
      const breaking = d.breaking ? "🔴" : "";
      lines.push(`| ${d.token} | ${left} | ${right} | ${typeIcon} | ${breaking} |`);
    }
    lines.push("");
  }
  
  if (diff.jsConfig.motion.length > 0) {
    lines.push("## JS Config (motion)");
    lines.push("");
    lines.push("| Field | Left | Right | Type | Breaking |");
    lines.push("|-------|------|-------|------|----------|");
    
    for (const d of diff.jsConfig.motion) {
      const left = d.left ?? "(added)";
      const right = d.right ?? "(removed)";
      lines.push(`| ${d.field} | ${left} | ${right} | ~ | |`);
    }
    lines.push("");
  }
  
  return lines.join("\n");
}

/** Output as HTML */
function outputHtml(diff: DiffResult): string {
  const escapeHtml = (str: string) => str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
  
  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>DNA Diff Report</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 1000px; margin: 2rem auto; padding: 0 1rem; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #ddd; padding: 0.5rem; text-align: left; }
    th { background: #f5f5f5; }
    .added { background: #e8f5e9; }
    .removed { background: #fdeaea; }
    .changed { background: #fff3e0; }
    .breaking { color: #c62828; font-weight: bold; }
    .summary { background: #e3f2fd; padding: 1rem; border-radius: 4px; margin-bottom: 2rem; }
  </style>
</head>
<body>
  <h1>DNA Diff Report</h1>
  <div class="summary">
    <strong>Summary:</strong> +${diff.summary.added} added, -${diff.summary.removed} removed, ~${diff.summary.changed} changed, !${diff.summary.breaking} breaking
  </div>
`;
  
  if (diff.metadata.contentHash.changed) {
    html += `
  <h2>Metadata</h2>
  <ul>
    <li><strong>Content Hash Changed:</strong> ${escapeHtml(diff.metadata.contentHash.left)} → ${escapeHtml(diff.metadata.contentHash.right)}</li>
    <li><strong>Breaking:</strong> ${diff.metadata.contentHash.breaking ? '<span class="breaking">Yes</span>' : "No"}</li>
  </ul>
`;
  }
  
  if (diff.cssVariables.length > 0) {
    html += `
  <h2>CSS Variables</h2>
  <table>
    <thead><tr><th>Token</th><th>Left</th><th>Right</th><th>Type</th><th>Breaking</th></tr></thead>
    <tbody>
`;
    for (const d of diff.cssVariables) {
      const cls = d.type;
      const left = escapeHtml(d.left ?? "(added)");
      const right = escapeHtml(d.right ?? "(removed)");
      const typeIcon = d.type === "added" ? "+" : d.type === "removed" ? "-" : "~";
      const breaking = d.breaking ? '<span class="breaking">Yes</span>' : "No";
      html += `      <tr class="${cls}"><td>${escapeHtml(d.token)}</td><td>${left}</td><td>${right}</td><td>${typeIcon}</td><td>${breaking}</td></tr>\n`;
    }
    html += `    </tbody>
  </table>
`;
  }
  
  if (diff.jsConfig.motion.length > 0) {
    html += `
  <h2>JS Config (motion)</h2>
  <table>
    <thead><tr><th>Field</th><th>Left</th><th>Right</th><th>Type</th><th>Breaking</th></tr></thead>
    <tbody>
`;
    for (const d of diff.jsConfig.motion) {
      const left = escapeHtml(String(d.left ?? "(added)"));
      const right = escapeHtml(String(d.right ?? "(removed)"));
      html += `      <tr class="changed"><td>${escapeHtml(d.field)}</td><td>${left}</td><td>${right}</td><td>~</td><td>No</td></tr>\n`;
    }
    html += `    </tbody>
  </table>
`;
  }
  
  html += `</body>
</html>`;
  
  return html;
}

/** Print help text */
function printHelp(): void {
  console.log(`
DNA Visual Diff CLI

Usage: mw-dna diff --left <spec> --right <spec> [--format json|html|md]

Arguments:
  --left, -l     Left DNA spec (file path or builtin preset ID)
  --right, -r    Right DNA spec (file path or builtin preset ID)
  --format, -f   Output format: json (default), html, md
  --help, -h     Show this help

Builtin presets: signal-riot-zine, shonen-anime, arcade-fighter, cozy-jrpg, saturday-cartoon, doodlebook-funky-grunge

Examples:
  mw-dna diff --left signal-riot-zine --right shonen-anime
  mw-dna diff --left ./dna-a.json --right ./dna-b.json --format md
  mw-dna diff --left signal-riot-zine --right ./custom.json --format html > diff.html

Exit codes:
  0   Success (diff computed, may have differences)
  1   Error (invalid arguments, file not found, parse error)
  2   Breaking changes detected (only with --fail-on-breaking)
`);
}

/** Main entry point */
export async function main(args: string[] = process.argv.slice(2)): Promise<number> {
  try {
    const cliArgs = parseArgs(args);
    
    const [leftSpec, rightSpec] = await Promise.all([
      loadDnaSpec(cliArgs.left),
      loadDnaSpec(cliArgs.right),
    ]);
    
    const leftContext = createContext(leftSpec);
    const rightContext = createContext(rightSpec);
    
    const leftResolved = resolveDna(leftContext);
    const rightResolved = resolveDna(rightContext);
    
    const diff = computeDiff(leftResolved, rightResolved);
    
    let output: string;
    switch (cliArgs.format) {
      case "json":
        output = outputJson(diff);
        break;
      case "md":
        output = outputMarkdown(diff);
        break;
      case "html":
        output = outputHtml(diff);
        break;
      default:
        throw new Error(`Unknown format: ${cliArgs.format}`);
    }
    
    console.log(output);
    
    // Exit with code 2 if breaking changes detected
    if (diff.summary.breaking > 0) {
      return 2;
    }
    
    return 0;
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

// Run if executed directly
if (import.meta.main) {
  const exitCode = await main();
  process.exit(exitCode);
}