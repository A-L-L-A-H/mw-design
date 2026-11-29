from pathlib import Path
p=Path(r"z:\repo\mw-design\apps\ui-catalog\src\catalog.tsx")
raw=p.read_text(encoding="utf-8")
start=raw.index('<header className="catalog-topbar" id="top">')
end=raw.index('<div className="catalog-content">', start)
header='''<header className="catalog-topbar" id="top">
            <div>
              <span className="catalog-breadcrumb">Design system / UI package</span>
              <span className="catalog-version">v1.0.0-rc.1</span>
            </div>
            <div>
              <Select value={skin} onValueChange={(nextSkin) => selectSkin(nextSkin)}>
                <SelectTrigger
                  aria-label="Switch skin"
                  style={{ minHeight: '2rem', height: '2rem', width: '9.5rem', maxWidth: '100%' }}
                >
                  <SelectValue placeholder="Skin" />
                </SelectTrigger>
                <SelectContent>
                  {themeRegistry.list().map((entry) => (
                    <SelectItem key={entry.id} value={entry.id}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <AppearanceMenu
                buttonSize="icon-sm"
                buttonVariant="outline"
                align="end"
                ariaLabel="Display & theme preferences"
                mode={themeMode}
                onModeChange={(nextMode) => selectThemeMode(nextMode)}
                density={density}
                onDensityChange={(nextDensity) => selectDensity(nextDensity)}
              />
            </div>
          </header>

            '''
raw=raw[:start]+header+raw[end:]
p.write_text(raw,encoding="utf-8")
print('repaired header')
