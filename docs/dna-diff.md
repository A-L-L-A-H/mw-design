# DNA Visual Diff CLI

The `mw-dna diff` command compares two DNA specifications and reports visual differences in a machine-readable format.

## Installation

```bash
# From the monorepo root
bun install
```

## Usage

```bash
mw-dna diff --left <spec> --right <spec> [--format json|html|md]
```

### Arguments

| Flag | Short | Description |
|------|-------|-------------|
| `--left` | `-l` | Left DNA spec (file path or builtin preset ID) |
| `--right` | `-r` | Right DNA spec (file path or builtin preset ID) |
| `--format` | `-f` | Output format: `json` (default), `html`, `md` |
| `--help` | `-h` | Show help |

### Builtin Presets

The following builtin DNA preset IDs are available:

- `signal-riot-zine`
- `shonen-anime`
- `arcade-fighter`
- `cozy-jrpg`
- `saturday-cartoon`
- `doodlebook-funky-grunge`

## Examples

### Compare two builtin presets (JSON output)

```bash
mw-dna diff --left signal-riot-zine --right shonen-anime
```

### Compare a builtin preset with a custom JSON file (Markdown output)

```bash
mw-dna diff --left signal-riot-zine --right ./custom-dna.json --format md
```

### Compare two custom JSON files (HTML output)

```bash
mw-dna diff --left ./dna-a.json --right ./dna-b.json --format html > diff.html
```

## Output Formats

### JSON (default)

Machine-readable format for programmatic consumption.

```json
{
  "cssVariables": [
    {
      "token": "--mw-color-primary",
      "left": "#ff0000",
      "right": "#00ff00",
      "type": "changed",
      "breaking": true
    },
    {
      "token": "--mw-new-token",
      "left": null,
      "right": "#0000ff",
      "type": "added",
      "breaking": false
    }
  ],
  "jsConfig": {
    "motion": [
      {
        "field": "profile",
        "left": "expressive",
        "right": "cartoon",
        "type": "changed",
        "breaking": false
      }
    ]
  },
  "metadata": {
    "contentHash": {
      "left": "a1b2c3d4",
      "right": "e5f6g7h8",
      "changed": true,
      "breaking": true
    }
  },
  "summary": {
    "added": 1,
    "removed": 0,
    "changed": 1,
    "breaking": 2
  }
}
```

### Markdown

Human-readable format suitable for documentation and PR comments.

```markdown
# DNA Diff Report

**Summary:** +1 added, -0 removed, ~1 changed, !2 breaking

## Metadata

- **Content Hash Changed:** a1b2c3d4 → e5f6g7h8
- **Breaking:** Yes

## CSS Variables

| Token | Left | Right | Type | Breaking |
|-------|------|-------|------|----------|
| --mw-color-primary | #ff0000 | #00ff00 | ~ | 🔴 |
| --mw-new-token | (added) | #0000ff | + | |

## JS Config (motion)

| Field | Left | Right | Type | Breaking |
|-------|------|-------|------|----------|
| profile | expressive | cartoon | ~ | |
```

### HTML

Self-contained HTML report with styling, suitable for viewing in a browser.

```bash
mw-dna diff --left signal-riot-zine --right shonen-anime --format html > diff.html
open diff.html
```

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Success (diff computed, no breaking changes) |
| `1` | Error (invalid arguments, file not found, parse error) |
| `2` | Breaking changes detected |

> **Note:** Exit code 2 is returned when the diff contains breaking changes (removed or changed contrast/color tokens, or content hash change with breaking tokens). Use this in CI pipelines to gate deployments.

## Breaking Change Detection

The diff CLI automatically marks changes as **breaking** when:

1. **Removed contrast/color tokens** - Any token containing "contrast" or "color" in its name that is removed
2. **Changed contrast/color tokens** - Any token containing "contrast" or "color" in its name that has a different value
3. **Content hash change with breaking tokens** - When the overall content hash changes and there are breaking token changes

Non-breaking changes include:
- Added tokens (any type)
- Changed non-contrast/color tokens (spacing, typography, etc.)
- Motion config changes (profile, density, mode)

## JSON Output Schema

The JSON output follows this TypeScript interface:

```typescript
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

interface TokenDiff {
  token: string;
  left: string | null;
  right: string | null;
  type: "added" | "removed" | "changed";
  breaking: boolean;
}

interface MotionDiff {
  field: string;
  left: string | number | boolean | null;
  right: string | number | boolean | null;
  type: "changed";
  breaking: boolean;
}
```

## Integration

### In CI/CD

```yaml
# GitHub Actions example
- name: Check DNA breaking changes
  run: |
    bun run mw-dna diff --left ${{ github.event.before }} --right ${{ github.sha }} --format json > diff.json
    if [ $? -eq 2 ]; then
      echo "Breaking changes detected!"
      cat diff.json
      exit 1
    fi
```

### As a Module

```typescript
import { main } from "@moonwitness/cli/dna-diff";

// Programmatic usage
const exitCode = await main([
  "--left", "signal-riot-zine",
  "--right", "./custom.json",
  "--format", "json"
]);
```

## DNA Spec Format

The CLI accepts DNA spec files in JSON format matching the v2 schema:

```json
{
  "version": 2,
  "id": "my-custom-dna",
  "label": "My Custom DNA",
  "description": "A custom design DNA",
  "badge": "CUSTOM",
  "requires": {
    "skin": "moonwitness-riot",
    "mode": "dark",
    "density": "comfortable"
  },
  "motionProfile": "expressive",
  "overrides": {
    "effect": {
      "--mw-color-primary": "#ff6b35",
      "--mw-dna-skew": "2deg"
    },
    "motion": {
      "--mw-motion-duration": "150ms"
    }
  }
}
```

## See Also

- [DNA Runtime API](../packages/dna-runtime/README.md)
- [DNA Schema](../schemas/dna/v2.json)
- [Builtin Presets](../packages/dna-runtime/src/resolve.ts)