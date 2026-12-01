import { useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
} from "@moonwitness/ui";
import {
  searchAcrossEmpire,
  type EmpireAppRoute,
  type EmpireSearchHit,
} from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";

export interface EmpireCommandPaletteProps {
  docsSections: readonly { id: string; label: string; title: string }[];
  onNavigate: (route: EmpireAppRoute) => void;
}

export function EmpireCommandPalette({
  docsSections,
  onNavigate,
}: EmpireCommandPaletteProps) {
  const { db, commandPaletteOpen, closeCommandPalette, t } = useEmpireStore();
  const [query, setQuery] = useState("");

  const hits = useMemo(
    () => searchAcrossEmpire(db, query, docsSections, 5),
    [db, query, docsSections],
  );

  const grouped = useMemo(() => {
    const map: Record<EmpireSearchHit["group"], EmpireSearchHit[]> = {
      worlds: [],
      items: [],
      posts: [],
      users: [],
      docs: [],
    };
    for (const hit of hits) {
      map[hit.group].push(hit);
    }
    return map;
  }, [hits]);

  function handleSelect(route: EmpireAppRoute) {
    closeCommandPalette();
    setQuery("");
    onNavigate(route);
  }

  const groupLabels: Record<EmpireSearchHit["group"], string> = {
    worlds: t("cmd.group.worlds"),
    items: t("cmd.group.items"),
    posts: t("cmd.group.posts"),
    users: t("cmd.group.users"),
    docs: t("cmd.group.docs"),
  };

  return (
    <Dialog
      open={commandPaletteOpen}
      onOpenChange={(open) => {
        if (!open) closeCommandPalette();
      }}
    >
      <DialogContent
        className="empire-cmd-dialog"
        data-testid="empire-command-palette"
        onPointerDownOutside={(event) => {
          event.preventDefault();
          closeCommandPalette();
        }}
        onFocusOutside={(event) => {
          event.preventDefault();
          closeCommandPalette();
        }}
      >
        <DialogHeader>
          <DialogTitle>{t("cmd.title")}</DialogTitle>
          <DialogDescription>
            {t("cmd.placeholder")}
          </DialogDescription>
        </DialogHeader>

        <div className="empire-cmd-input-row">
          <Input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("cmd.placeholder")}
            aria-label={t("cmd.title")}
            data-testid="empire-cmd-input"
          />
        </div>

        <div className="empire-cmd-quick-strip">
          <Button
            size="xs"
            variant="outline"
            onClick={() => handleSelect({ view: "portal" })}
          >
            {t("nav.portal")}
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => handleSelect({ view: "community", tab: "feed" })}
          >
            {t("nav.community")}
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => handleSelect({ view: "admin", tab: "analytics" })}
          >
            {t("admin.tab.analytics")}
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => handleSelect({ view: "docs", sectionId: "sdk-quickstart" })}
          >
            SDK Quickstart
          </Button>
        </div>

        <div className="empire-cmd-results" role="listbox" aria-label={t("cmd.title")}>
          {hits.length === 0 ? (
            <p className="empire-muted-note">{t("cmd.empty")}</p>
          ) : (
            (Object.keys(grouped) as EmpireSearchHit["group"][]).map((groupKey) => {
              const list = grouped[groupKey];
              if (list.length === 0) return null;
              return (
                <div key={groupKey} className="empire-cmd-group">
                  <div className="empire-cmd-group-label">{groupLabels[groupKey]}</div>
                  {list.map((hit) => (
                    <button
                      key={hit.id}
                      type="button"
                      className="empire-cmd-hit"
                      onClick={() => handleSelect(hit.route)}
                      data-testid={`cmd-hit-${hit.id}`}
                    >
                      <span className="empire-cmd-hit-title">{hit.title}</span>
                      <span className="empire-cmd-hit-sub">{hit.subtitle}</span>
                    </button>
                  ))}
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
