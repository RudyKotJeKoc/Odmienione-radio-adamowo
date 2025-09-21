# Radio Adamowo – MVP Todo

Cel: Jednostronicowy dashboard (PL) z ciemnym, minimalistycznym motywem i neonowymi akcentami (Mint/Magenta), zawierający:
- Odtwarzacz radia (HLS/playlist URL konfigurowalny przez użytkownika).
- "Słuchaj na żywo" + news ticker.
- Zakładki: Archiwum (oś czasu + wyszukiwanie), Muzyka (lista nagrań), Społeczność (komentarze + reakcje w localStorage), Analizy (karty artykułów), Sklep/Wsparcie (CTA), O Projekcie (opis/manifest).
- CTA: "Słuchaj na żywo", "Wesprzyj Radio Adamowo", "Dołącz do społeczności".
- Responsywność (mobile-first).

Backend (tymczasowo): localStorage (do czasu decyzji o Supabase).

Pliki (max 8):
1) index.html – zmiana tytułu i metatagów na "Radio Adamowo".
2) src/pages/Index.tsx – pełny dashboard (UI, logika odtwarzacza, news ticker, zakładki, komentarze/reactions przez localStorage).
(Brak nowych komponentów/plików, aby trzymać limit i uprościć MVP.)

Zakres w Index.tsx:
- Główny układ: topbar z logo/brandem, CTA przyciski.
- Player: pole URL streamu + przycisk "Słuchaj na żywo" + <audio>.
- News Ticker: pasek przewijanych aktualności.
- Tabs:
  - Archiwum: timeline (mock dane), filtr po słowie kluczowym, dialog szczegółów i link do pliku (jeśli podany).
  - Muzyka: siatka kart (mock), przycisk odtwórz ustawia audio src.
  - Społeczność: lista komentarzy, formularz dodawania, reakcje 👍 👎 😂 😡 — wszystko w localStorage.
  - Analizy: karty artykułów z linkami (placeholdery).
  - Sklep/Wsparcie: CTA do Patronite/PayPal/Stripe (placeholdery URL).
  - O Projekcie: opis idei/symbolika/manifest.
- Styl: tailwind (ciemny motyw), akcenty neonowe jako kolory arbitralne (Mint #3DF1C9, Magenta #FF2BA6) — do podmiany po potwierdzeniu.

Po wdrożeniu:
- Lint + build.
- Kolejny krok: Supabase (auth/roles, realtime, storage, edge), PWA (manifest + SW), prawdziwy CMS.