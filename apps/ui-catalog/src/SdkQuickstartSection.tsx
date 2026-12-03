import { Badge, CopyButton, Panel } from "@moonwitness/ui";

const INSTALL_SNIPPET = `npm install @moonwitness/ui @moonwitness/assets`;

const QUICKSTART_SNIPPET = `import "@moonwitness/ui/styles.css";
import { MoonWitnessProvider, Button, Panel, Card } from "@moonwitness/ui";

export function App() {
  return (
    <MoonWitnessProvider>
      <Panel title="Empire of Light" description="Zero-config dark mode & PixelFX active by default.">
        <Card title="Single-Door Ready" description="100% --mw-* semantic tokens">
          <Button>Launch Mission</Button>
        </Card>
      </Panel>
    </MoonWitnessProvider>
  );
}`;

const CONSTITUTION_LAWS = [
  "Law 1 · Token Purity — zero raw hex, rgb(), hsl(), or named colors in stylesheets",
  "Law 2 · Zero Ghost Variables — every var(--mw-*) reference verified against tokens.css",
  "Law 3 · Zero Legacy Shims — deprecated --catalog-* color variables forbidden",
  "Law 4 · 100% Barrel Export Parity — all 70 UI components exported from @moonwitness/ui",
  "Law 5 · 100% PixelFX Coverage — every UI component wired to MoonWitness PixelFX",
  "Law 6 · Zero-Config Entrypoints — single CSS import, MoonWitnessProvider, centralized empire-pack.json",
  "Law 7 · 100% Asset Manifest Integrity — every brand illustration & sticker tracked on disk",
  "Law 8 · 100% EN/ID I18n Parity — every bilingual UI translation key verified across both locales",
  "Law 9 · Security Boundary Hygiene — server-only AI SDK/keys and zero raw HTML injection in Empire screens",
  "Law 10 · Consumer Pack Verification — external package exports & built bundles verified ready",
] as const;

export function SdkQuickstartSection() {
  return (
    <div className="empire-sdk-quickstart" data-testid="sdk-quickstart-section">
      <Panel
        title="MoonWitness UI SDK — External Developer Quickstart"
        description="Install one UI package, import one stylesheet, wrap once in MoonWitnessProvider — every component inherits Empire of Light tokens, PixelFX, sound triggers, and accessibility automatically."
      >
        <div className="empire-sdk-grid">
          <Panel title="1. Install Packages" description="Workspace or npm registry distribution">
            <pre className="empire-sdk-code" tabIndex={0}>
              <code>{INSTALL_SNIPPET}</code>
            </pre>
            <CopyButton value={INSTALL_SNIPPET} label="Copy install command" />
          </Panel>

          <Panel title="2. Zero-Config Root Setup" description="Includes Theme, PixelFX, Sound & Tooltips">
            <pre className="empire-sdk-code" tabIndex={0}>
              <code>{QUICKSTART_SNIPPET}</code>
            </pre>
            <CopyButton value={QUICKSTART_SNIPPET} label="Copy quickstart code" />
          </Panel>
        </div>
      </Panel>

      <Panel
        title="10-Law MoonWitness Constitution Guard"
        description="Automated quality gate enforced on every build and lint run."
      >
        <div className="empire-sdk-laws-head">
          <Badge variant="primary">10 / 10 Automated Laws</Badge>
          <span className="empire-meta-line">
            Verified via npm run lint &amp; npm run verify:pack
          </span>
        </div>
        <ol className="empire-sdk-laws-list">
          {CONSTITUTION_LAWS.map((law) => (
            <li key={law}>{law}</li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
