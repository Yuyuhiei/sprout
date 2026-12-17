# Working on Sprout

- `index.html` is generated. Never edit it by hand: edit `src/`, run `python3 build.py`, commit both `src/` and `index.html`.
- Vanilla JS, no framework, no bundler. Keep it one self-contained file with no runtime dependencies except the Google Fonts stylesheet.
- Phone first (iPhone 11, 414 pt wide). Check every UI change at that width, in light and dark.
- Weights are stored in kg (`item.w[i]` per set); lb is display only. Day records live in `S.days['YYYY-MM-DD']`, body check-ins in `S.body['YYYY-MM']`.
- Saved data must keep loading after any change: keep the `sprout-v1` key and field names, or migrate.
- Exercise ids in `src/engine.js` are also storage keys. Rename the display name, not the id.
- Sync talks to Supabase over plain `fetch` (no SDK): auth at `/auth/v1`, data at `/rest/v1/docs`. One row per record key (`day_YYYY-MM-DD`, `body_YYYY-MM`, `settings`), `u` is the last-modified time in ms. Never put a service-role key in this repo.
