import { useMemo, useState } from "react";
import heroCitadelArt from "@moonwitness/assets/illustrations/empire/hero-citadel.webp";
import footerSanctuaryArt from "@moonwitness/assets/illustrations/empire/footer-sanctuary.webp";
import mangaEyeArt from "@moonwitness/assets/illustrations/empire/manga-eye.webp";
import crownYellow from "@moonwitness/assets/illustrations/allah-brand/allah-asset-crown-yellow.png";
import arrowMagenta from "@moonwitness/assets/illustrations/allah-brand/allah-asset-arrow-magenta.png";
import {
  JaggedBorderSvg,
  PixelFxCanvas,
  usePixelFx,
} from "@moonwitness/ui/pixelfx";
import {
  WORLD_PIXELFX_MAP,
  searchEmpireRegistry,
  type EmpireSearchSection,
} from "@moonwitness/ui/pixelfx-registry";
import {
  EMPIRE_NAV_ITEMS,
  EMPIRE_PILLARS,
  LEFT_CHECKLIST,
  NINE_WORLDS,
  RIGHT_CHECKLIST,
  type NineWorldDescriptor,
} from "./empireWorldsData.js";
import {
  NavIcon,
  PillarGlyph,
  WorldEmblemVisual,
} from "./WorldEmblemSvgs.js";
import { EMPIRE_STICKERS } from "./empireStickerPack.js";
import type { EmpireAppRoute, WorldId } from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";

export { NINE_WORLDS, type NineWorldDescriptor };

export interface EmpireOfLightHeroProps {
  searchQuery: string;
  onSearchChange: (next: string) => void;
  onEnterDocs: (sectionId?: string) => void;
  onNavigate?: (route: EmpireAppRoute) => void;
  fxEnabled?: boolean;
  onToggleFx?: () => void;
  docsSections: readonly EmpireSearchSection[];
}

export function EmpireOfLightHero({
  searchQuery,
  onSearchChange,
  onEnterDocs,
  onNavigate,
  fxEnabled: fxEnabledOverride,
  onToggleFx: onToggleFxOverride,
  docsSections,
}: EmpireOfLightHeroProps) {
  const {
    db,
    activeUser,
    locale: storeLocale,
    setLocale: setStoreLocale,
    openAuthDialog,
    openCommandPalette,
  } = useEmpireStore();
  const locale = storeLocale === "id" ? "ID" : "EN";
  const pixelFx = usePixelFx();
  const fxEnabled = fxEnabledOverride ?? pixelFx.enabled;
  const onToggleFx = onToggleFxOverride ?? pixelFx.toggleEnabled;
  const [selectedWorldId, setSelectedWorldId] = useState<string>(NINE_WORLDS[4].id);
  const [hoveredWorldId, setHoveredWorldId] = useState<string | null>(null);
  const [worldBurstMap, setWorldBurstMap] = useState<Record<string, number>>({});
  const [activeNav, setActiveNav] = useState<string>("HOME");
  const [searchFocused, setSearchFocused] = useState<boolean>(false);

  const navigateRoute = (route: EmpireAppRoute) => {
    if (onNavigate) {
      onNavigate(route);
      return;
    }
    if (route.view === "docs") {
      onEnterDocs(route.sectionId);
    }
  };

  const activeWorld =
    NINE_WORLDS.find((world) => world.id === selectedWorldId) ?? NINE_WORLDS[0];
  const liveActiveWorld = db.worlds.find((w) => w.id === activeWorld.id);
  const activeWorldFx = WORLD_PIXELFX_MAP[activeWorld.id];

  const searchHits = useMemo(
    () =>
      searchEmpireRegistry(
        searchQuery,
        NINE_WORLDS.map((w) => ({
          id: w.id,
          num: w.num,
          name: w.name,
          summary: locale === "ID" ? w.summaryId : w.summaryEn,
          sectionId: w.sectionId,
          sectionLabel: w.sectionLabel,
          lines: w.lines,
        })),
        docsSections,
        7,
      ),
    [searchQuery, locale, docsSections],
  );

  function jumpTo(targetId: string) {
    if (targetId === "empire-nine-worlds") {
      document.getElementById("empire-nine-worlds")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }
    if (targetId === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (targetId === "world-active") {
      navigateRoute({ view: "world", worldId: activeWorld.id as WorldId });
      return;
    }
    if (targetId === "community") {
      navigateRoute({ view: "community", tab: "feed" });
      return;
    }
    if (targetId === "admin") {
      navigateRoute({ view: "admin", tab: "overview" });
      return;
    }
    onEnterDocs(targetId);
  }

  function triggerWorldFx(worldId: string) {
    setWorldBurstMap((prev) => ({
      ...prev,
      [worldId]: (prev[worldId] ?? 0) + 1,
    }));
  }

  return (
    <div
      className="empire-portal-shell"
      data-testid="empire-of-light-hero"
    >
      {/* Top Full-Bleed Neo-Manga Empire Bar */}
      <header className="empire-nav-bar" id="top">
        <a
          href="#top"
          className="empire-brand-lockup"
          onClick={(event) => {
            event.preventDefault();
            setActiveNav("HOME");
            jumpTo("top");
          }}
        >
          <img
            src={crownYellow}
            alt=""
            className="empire-brand-crown"
            aria-hidden="true"
          />
          <span className="empire-brand-wordmark">A-L-L-A-H.COM</span>
        </a>

        <nav className="empire-nav-links" aria-label="Empire primary navigation">
          {EMPIRE_NAV_ITEMS.map((item) => {
            const isCurrent = activeNav === item.label;
            return (
              <a
                key={item.id}
                href={`#${item.target}`}
                className="empire-nav-link"
                data-active={isCurrent ? "true" : "false"}
                onClick={(event) => {
                  event.preventDefault();
                  setActiveNav(item.label);
                  jumpTo(item.target);
                }}
              >
                <NavIcon id={item.id} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="empire-nav-utils">
          <div className="empire-search-wrap">
            <label className="empire-search-box">
              <span className="sr-only">Search the Empire</span>
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && searchHits.length > 0) {
                    event.preventDefault();
                    const first = searchHits[0];
                    if (first.worldId) {
                      setSelectedWorldId(first.worldId);
                      triggerWorldFx(first.worldId);
                    }
                    onEnterDocs(first.targetSectionId);
                  }
                }}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={
                  locale === "ID" ? "Cari di Empire..." : "Search the Empire..."
                }
                className="empire-search-input"
              />
              <svg
                className="empire-search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.6-3.6" />
              </svg>
            </label>

            {searchFocused && searchQuery.trim().length > 0 ? (
              <div
                className="empire-search-dropdown"
                role="listbox"
                aria-label="Empire search results"
              >
                {searchHits.length > 0 ? (
                  searchHits.map((hit) => (
                    <button
                      key={hit.id}
                      type="button"
                      role="option"
                      className="empire-search-hit"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        if (hit.worldId) {
                          setSelectedWorldId(hit.worldId);
                          triggerWorldFx(hit.worldId);
                        }
                        onEnterDocs(hit.targetSectionId);
                      }}
                    >
                      <span className="empire-search-hit-title">{hit.title}</span>
                      <span className="empire-search-hit-sub">{hit.subtitle}</span>
                    </button>
                  ))
                ) : (
                  <div className="empire-search-empty">
                    {locale === "ID"
                      ? "Tidak ada dunia atau komponen cocok."
                      : "No matching worlds or DOCS components."}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="empire-fx-btn"
            data-active={fxEnabled ? "true" : "false"}
            aria-pressed={fxEnabled}
            aria-label={fxEnabled ? "Disable PixelFX animations" : "Enable PixelFX animations"}
            onClick={onToggleFx}
            title="Toggle patch-gg/pixelfx live canvas effects"
          >
            <span className="empire-fx-dot" aria-hidden="true" />
            <span>FX</span>
          </button>

          <button
            type="button"
            className="empire-locale-btn"
            aria-label="Open global command search"
            onClick={openCommandPalette}
            title="Global Empire Search (Cmd+K)"
            data-testid="portal-cmd-btn"
          >
            <span>⌘K</span>
          </button>

          <button
            type="button"
            className="empire-locale-btn"
            aria-label="Toggle language between English and Indonesian"
            data-testid="portal-locale-btn"
            onClick={() => setStoreLocale(storeLocale === "en" ? "id" : "en")}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" />
              <path d="M2.5 10h15M10 2.5a10 10 0 0 1 0 15M10 2.5a10 10 0 0 0 0 15" />
            </svg>
            <span>{locale}</span>
            <span className="empire-locale-caret" aria-hidden="true">▾</span>
          </button>

          {activeUser ? (
            <button
              type="button"
              className="empire-portal-auth-btn"
              data-signed-in="true"
              data-testid="portal-account-btn"
              onClick={() => navigateRoute({ view: "community", tab: "profile" })}
              title={`Signed in as ${activeUser.name} (${activeUser.role})`}
            >
              <span>{activeUser.name.split(" ")[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              className="empire-portal-auth-btn"
              data-testid="portal-signin-btn"
              onClick={() => openAuthDialog()}
            >
              <span>{locale === "ID" ? "MASUK" : "SIGN IN"}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Monumental Moonlit Citadel & RockSoul DX Hero Stage */}
      <section className="empire-hero-stage" aria-label="Empire of Light Hero">
        <img
          src={heroCitadelArt}
          alt="Moonlit cyber-Islamic citadel with glowing golden dome, neon cyan waterfalls, and RockSoul DX hero on the cliff"
          className="empire-hero-bg"
          referrerPolicy="no-referrer"
        />
        <div className="empire-hero-scrim" aria-hidden="true" />
        <div className="empire-hero-halftone" aria-hidden="true" />
        <div className="empire-hero-splatter empire-hero-splatter-left" aria-hidden="true" />
        <div className="empire-hero-splatter empire-hero-splatter-right" aria-hidden="true" />

        {/* Live patch-gg/pixelfx ambient meteor trails over moonlit sky */}
        {fxEnabled ? (
          <div className="empire-hero-pixelfx" aria-hidden="true">
            <PixelFxCanvas
              effectId="weather/shooting-stars"
              paletteId="empire-yellow"
              layer="front"
              loop
              active={fxEnabled}
              speed={0.85}
              seed={4}
              lightK={1.25}
              className="empire-hero-pixelfx-canvas"
            />
          </div>
        ) : null}

        {/* Left Interactive Domain Checklist + Crosshatched Inked Manga Eye */}
        <aside className="empire-left-rail" aria-label="Empire domains">
          <ul className="empire-checklist">
            {LEFT_CHECKLIST.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  className="empire-check-btn"
                  onClick={() => jumpTo(item.sectionId)}
                >
                  <span className="empire-check-box" aria-hidden="true">✓</span>
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="empire-rail-caption">CONNECT · EXPLORE · DREAM</p>
          <div className="empire-manga-eye-frame" aria-hidden="true">
            <img
              src={mangaEyeArt}
              alt=""
              className="empire-manga-eye-img"
              referrerPolicy="no-referrer"
            />
          </div>
        </aside>

        {/* Center-Left Monumental Hand-Brushed Transparent PNG Sticker Lockup */}
        <div className="empire-hero-center">
          <h1 className="sr-only">A-L-L-A-H.COM — EMPIRE OF LIGHT</h1>
          <div className="empire-sticker-hero-stack">
            <img
              src={EMPIRE_STICKERS.allahCom}
              alt="A-L-L-A-H.COM hand-brushed crown wordmark"
              className="empire-sticker-allah"
              referrerPolicy="no-referrer"
            />
            <img
              src={EMPIRE_STICKERS.empireOfLight}
              alt="EMPIRE OF LIGHT hand-brushed banner"
              className="empire-sticker-empire"
              referrerPolicy="no-referrer"
            />
          </div>

          <p className="empire-hero-sub">
            {locale === "ID"
              ? "SEMESTA PENGETAHUAN,\nPERJALANAN IMAN"
              : "A UNIVERSE OF KNOWLEDGE,\nA JOURNEY OF FAITH"}
          </p>
        </div>

        {/* Right Handwritten Moon Quote + Bleeding Neon Magenta Checklist Tape */}
        <div className="empire-right-rail">
          <p className="empire-moon-quote">
            In the end,
            <br />
            we are all
            <br />
            witnesses...
          </p>

          <div className="empire-magenta-tape" aria-label="Quick studio actions">
            <svg
              className="empire-tape-crown"
              viewBox="0 0 64 42"
              fill="none"
              stroke="currentColor"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 35 L4 10 L20 22 L32 5 L44 22 L60 10 L56 35 Z" />
            </svg>
            <ul>
              {RIGHT_CHECKLIST.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    className="empire-tape-btn"
                    onClick={() => jumpTo(item.sectionId)}
                  >
                    <span className="empire-tape-check" aria-hidden="true">✓</span>
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* THE NINE WORLDS — Single-Row 10-Column Panoramic Zine Showcase */}
      <section className="empire-worlds-band" id="empire-nine-worlds" aria-label="The Nine Worlds">
        <div className="empire-worlds-header">
          <div className="empire-worlds-title-group">
            <h2 className="sr-only">THE NINE WORLDS</h2>
            <img
              src={EMPIRE_STICKERS.theNineWorlds}
              alt="THE NINE WORLDS"
              className="empire-worlds-sticker-badge"
              referrerPolicy="no-referrer"
            />
            <img
              src={arrowMagenta}
              alt=""
              className="empire-worlds-arrow"
              aria-hidden="true"
            />
          </div>
          <p className="empire-worlds-hint">
            {locale === "ID"
              ? "Arahkan kursor untuk memicu PixelFX tiap dunia · klik kartu untuk memilih & buka Workspace aktif."
              : "Hover any world to ignite its PixelFX aura · click to inspect or open its live Workspace."}
          </p>
        </div>

        <div className="empire-worlds-panorama" role="list" aria-label="The Nine Worlds">
          {NINE_WORLDS.map((world, index) => {
            const selected = world.id === activeWorld.id;
            const hovered = world.id === hoveredWorldId;
            const fxPreset = WORLD_PIXELFX_MAP[world.id];
            const triggered = (worldBurstMap[world.id] ?? 0) > 0;
            const showCardFx = fxEnabled && (hovered || triggered);
            return (
              <div key={world.id} role="listitem" className="empire-world-slot">
                <button
                  type="button"
                  className="empire-world-card"
                  data-world-id={world.id}
                  data-accent={world.accent}
                  data-selected={selected ? "true" : "false"}
                  data-tilt={index % 2 === 0 ? "left" : "right"}
                  aria-pressed={selected}
                  aria-label={`${world.num} ${world.name}`}
                  style={{
                    ["--world-border" as string]: world.borderColor,
                    ["--world-glow" as string]: world.glowColor,
                  }}
                  onMouseEnter={() => {
                    setHoveredWorldId(world.id);
                    triggerWorldFx(world.id);
                  }}
                  onMouseLeave={() =>
                    setHoveredWorldId((prev) => (prev === world.id ? null : prev))
                  }
                  onFocus={() => {
                    setHoveredWorldId(world.id);
                    triggerWorldFx(world.id);
                  }}
                  onClick={() => {
                    if (selected) {
                      navigateRoute({ view: "world", worldId: world.id as WorldId });
                      return;
                    }
                    setSelectedWorldId(world.id);
                    triggerWorldFx(world.id);
                  }}
                  onDoubleClick={() =>
                    navigateRoute({ view: "world", worldId: world.id as WorldId })
                  }
                >
                  <JaggedBorderSvg color={world.borderColor} className="empire-world-jagged-svg" />

                  {world.hasCrown ? (
                    <img
                      src={crownYellow}
                      alt=""
                      className="empire-world-crown"
                      aria-hidden="true"
                    />
                  ) : null}

                  <div className="empire-world-art-frame">
                    <WorldEmblemVisual world={world} />
                    <div className="empire-world-art-shade" aria-hidden="true" />
                    {showCardFx && fxPreset ? (
                      <div className="empire-world-pixelfx" aria-hidden="true">
                        <PixelFxCanvas
                          effectId={fxPreset.effectId}
                          paletteId={fxPreset.paletteId}
                          layer={fxPreset.layer}
                          loop={hovered}
                          active={showCardFx}
                          speed={fxPreset.speed}
                          seed={fxPreset.seed}
                          triggerKey={worldBurstMap[world.id] ?? 1}
                          lightK={1.25}
                          className="empire-world-pixelfx-canvas"
                        />
                      </div>
                    ) : null}
                  </div>

                  <div className="empire-world-body">
                    <span className="empire-world-num">{world.num}</span>
                    <strong className="empire-world-name">{world.name}</strong>
                    <ul className="empire-world-points">
                      {world.lines.map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </ul>
                  </div>
                </button>
              </div>
            );
          })}

          <div className="empire-join-card">
            <JaggedBorderSvg color="var(--mw-yellow)" className="empire-world-jagged-svg" />
            <div className="empire-join-heading">
              JOIN THE
              <br />
              EMPIRE
            </div>
            <svg
              className="empire-join-arrow-svg"
              viewBox="0 0 110 26"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 17 C36 12, 70 11, 102 12 M84 4 L104 12 L84 22"
                stroke="var(--mw-yellow)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="empire-join-copy">
              Together
              <br />
              we build a
              <br />
              brighter world.
            </p>
            <button
              type="button"
              className="empire-join-cta"
              onClick={() => onEnterDocs("playground")}
            >
              {locale === "ID" ? "BUKA DOCS" : "OPEN DOCS"}
            </button>
          </div>
        </div>

        {/* Sleek Interactive World Spotlight Bar */}
        <div
          className="empire-world-spotlight"
          data-accent={activeWorld.accent}
          role="region"
          aria-live="polite"
          aria-label={`Selected world: ${activeWorld.name}`}
          style={{
            ["--spotlight-accent" as string]: activeWorld.borderColor,
          }}
        >
          <div className="empire-world-spotlight-copy">
            <div className="empire-world-spotlight-meta">
              <span className="empire-world-spotlight-num">
                WORLD {activeWorld.num} · {activeWorld.name}
              </span>
              {liveActiveWorld ? (
                <span className="empire-world-spotlight-fx">
                  {liveActiveWorld.status.toUpperCase()} · {liveActiveWorld.tagline}
                </span>
              ) : activeWorldFx ? (
                <span className="empire-world-spotlight-fx">
                  pixelfx: {activeWorldFx.label}
                </span>
              ) : null}
            </div>
            <p>
              {liveActiveWorld
                ? locale === "ID"
                  ? liveActiveWorld.summaryId
                  : liveActiveWorld.summaryEn
                : locale === "ID"
                  ? activeWorld.summaryId
                  : activeWorld.summaryEn}
            </p>
          </div>
          <div className="empire-world-spotlight-actions">
            <button
              type="button"
              className="empire-world-spotlight-fx-btn"
              onClick={() => onEnterDocs(activeWorld.sectionId)}
            >
              DOCS · {activeWorld.sectionLabel}
            </button>
            <button
              type="button"
              className="empire-world-spotlight-btn"
              data-testid="spotlight-open-world-btn"
              onClick={() =>
                navigateRoute({ view: "world", worldId: activeWorld.id as WorldId })
              }
            >
              {locale === "ID" ? "Buka Workspace" : "Open Workspace"} {activeWorld.num} ➔
            </button>
          </div>
        </div>
      </section>

      {/* Six Pillars + Full-Bleed Lower Sanctuary Panorama */}
      <section className="empire-sanctuary-band" aria-label="Empire of Light Sanctuary">
        <div className="empire-pillars-strip">
          {EMPIRE_PILLARS.map((pillar) => (
            <span
              key={pillar.id}
              className="empire-pillar-item"
              data-color={pillar.color}
            >
              <PillarGlyph id={pillar.id} />
              <span>{pillar.label}</span>
            </span>
          ))}
        </div>

        <div className="empire-sanctuary-stage">
          <img
            src={footerSanctuaryArt}
            alt="Glowing open golden manuscript, stacked wisdom books, brass astrolabe, hourglass, sakura viaduct bridge, and glowing cyan world globe"
            className="empire-sanctuary-bg"
            referrerPolicy="no-referrer"
          />
          <div className="empire-sanctuary-scrim" aria-hidden="true" />

          {/* Live patch-gg/pixelfx falling sakura petals over sanctuary */}
          {fxEnabled ? (
            <div className="empire-sanctuary-pixelfx" aria-hidden="true">
              <PixelFxCanvas
                effectId="weather/cherry-blossoms"
                paletteId="neon-magenta"
                layer="front"
                loop
                active={fxEnabled}
                speed={0.9}
                seed={12}
                lightK={1.2}
                className="empire-sanctuary-pixelfx-canvas"
              />
            </div>
          ) : null}

          <div className="empire-sanctuary-top-row">
            <button
              type="button"
              className="empire-community-crest"
              onClick={() => navigateRoute({ view: "community", tab: "feed" })}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <circle cx="7" cy="6.5" r="2.4" />
                <circle cx="13" cy="7" r="2" />
                <path d="M2.5 15.5c.5-2.6 2.2-4 4.5-4s4 1.4 4.5 4H2.5zm9.6 0c.4-2 1.6-3.2 3.2-3.4 1.4.2 2.4 1.3 2.7 3.4h-5.9z" />
              </svg>
              <span>COMMUNITY EMPIRE</span>
            </button>

            <div className="empire-limitless-lockup">
              <span className="empire-limitless-top">EXPLORE THE LIMITLESS</span>
              <span className="empire-limitless-brand">WITH A-L-L-A-H</span>
            </div>

            <button
              type="button"
              className="empire-enter-cta"
              data-testid="portal-enter-empire-btn"
              onClick={() =>
                navigateRoute({ view: "world", worldId: "moonwitness" })
              }
            >
              <span>{locale === "ID" ? "MASUK KE EMPIRE" : "ENTER THE EMPIRE"}</span>
              <span className="empire-enter-arrow" aria-hidden="true">➔</span>
            </button>
          </div>

          <div className="empire-sanctuary-seal">
            <img
              src={crownYellow}
              alt=""
              className="empire-seal-crown"
              aria-hidden="true"
            />
            <div className="empire-seal-text">
              <strong>A-L-L-A-H.COM</strong>
              <span>| Empire of Light |</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
