# viere-ui

Farben, Marke und gemeinsame Bausteine für Plattform, Relais, Backoffice und Website. Die Apps binden ein Tag ein (`github:Erik4444/viere-ui#v0.4.0`). Das Repo ist **öffentlich**.

```bash
npm run check     # Typen, Kontrast und Drift der erzeugten Dateien
npm run tokens    # erzeugte Dateien neu schreiben, nach jeder Änderung an tokens.json
```

- `tokens/tokens.json` ist die einzige Quelle für Farben und Marke. `tokens/tokens.css`, `src/brand.ts` und `assets/` sind erzeugt, nie von Hand ändern.
- Reißt ein Farbpaar seinen Mindestkontrast, schreibt der Build nichts.
- `src/shell.tsx`: App-Rahmen, `src/site.tsx`: öffentliche Seiten, `src/drawing.tsx` und `src/product-drawing.tsx`: Zeichnungen, `styles/`: das CSS dazu
- **Neue Version:** `version` in `package.json` heben, taggen, dann in jeder App das Tag nachziehen und dort `npm run check`. Ein Push von Branch oder Tag ist sofort öffentlich.
- Die Website bindet das Paket nicht ein; ihre Farben stehen in `website/Frontend/tokens.css`.
