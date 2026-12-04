/**
 * Astro Starlight configuration for the MoonWitness design docs.
 *
 * The integration is loaded dynamically so this config remains parseable by
 * plain Node when Astro/Starlight are not installed (the root `docs:build`
 * bridge only runs the pure-Node generator in that case).
 */

let integrations = [];

try {
  const { default: starlight } = await import("@astrojs/starlight");
  integrations.push(
    starlight({
      title: "MoonWitness Design",
      description: "Generated API, SkinSpec and DNA reference for the MoonWitness design system.",
      social: [],
      sidebar: [
        {
          label: "Overview",
          items: [
            { label: "Documentation home", link: "/" },
            { label: "Skin & DNA showcase", link: "/showcase/" },
            { label: "Privacy & telemetry", link: "/privacy/" },
          ],
        },
        {
          label: "Component API",
          items: [
            { label: "Button", link: "/api/button/" },
            { label: "Card", link: "/api/card/" },
            { label: "Input", link: "/api/input/" },
            { label: "Select", link: "/api/select/" },
            { label: "Checkbox", link: "/api/checkbox/" },
            { label: "Switch", link: "/api/switch/" },
            { label: "Dialog", link: "/api/dialog/" },
            { label: "Tabs", link: "/api/tabs/" },
            { label: "Table", link: "/api/table/" },
            { label: "Toast", link: "/api/toast/" },
          ],
        },
        {
          label: "Schemas",
          items: [
            { label: "SkinSpec v2", link: "/schemas/skin-spec-v2/" },
            { label: "Component DNA v1", link: "/schemas/component-dna-v1/" },
            { label: "DnaSpec v2", link: "/schemas/dna-v2/" },
          ],
        },
      ],
      customCss: [],
      head: [
        {
          tag: "style",
          content:
            ":root{--sl-color-accent-low:#1b1036;--sl-color-accent:#ff2e88;--sl-color-accent-high:#ffd6e9}" +
            ".mw-version-switcher{display:flex;gap:.5rem;align-items:center}" +
            ".mw-version-switcher a{padding:.15rem .5rem;border:1px solid var(--sl-color-gray-5);border-radius:.35rem}",
        },
        {
          tag: "script",
          attrs: { "data-mw-version-switcher": "" },
          content: `
            document.addEventListener("DOMContentLoaded", () => {
              const nav = document.createElement("nav");
              nav.className = "mw-version-switcher";
              nav.setAttribute("aria-label", "Documentation version");
              nav.innerHTML = '<span>Version</span><a href="/">v7</a><a href="/?version=v8">v8</a>';
              const header = document.querySelector("header") || document.body.firstChild;
              if (header) header.appendChild(nav);
            });
          `,
        },
      ],
    }),
  );
} catch {
  // Starlight is optional in the pure-Node docs generation environment.
}

/** Version switcher entries are kept in config so link checks can verify them. */
export const versionSwitcher = {
  default: "v7",
  versions: [
    { label: "v7", href: "/" },
    { label: "v8", href: "/?version=v8" },
  ],
};

/** @type {import('astro/config').AstroUserConfig} */
export default {
  integrations,
  versionSwitcher,
  site: "https://moonwitness.dev",
};
