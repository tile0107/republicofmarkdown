⚔️ REPUBLIC OF MARKDOWN — Konwerter TXT / XLS / PDF → Markdown

Darmowy konwerter dokumentów działający w 100% lokalnie w przeglądarce, zaprojektowany pod hosting na GitHub Pages — bez backendu, bez wysyłania plików na zewnętrzne serwery i bez konieczności budowania paczek (npm/vite).

Całości towarzyszy maskotka MD-chan ROG Edition, reagująca na postęp konwersji, błędy oraz kliknięcia.

✨ Funkcje

Konwersja wielu formatów do .md:

.txt — automatyczne wykrywanie kodowania UTF-8 z fallbackiem na Windows-1250 (poprawna obsługa polskich znaków w starszych plikach tekstowych).

.xls / .xlsx — zamiana każdego arkusza w osobną sekcję z czytelną tabelą Markdown.

.pdf — ekstrakcja warstwy tekstowej strona po stronie z zachowaniem podziału na wiersze.

.md — wczytywanie gotowych plików Markdown w celu połączenia ich z innymi dokumentami.

Scalanie plików Markdown — możliwość zaznaczenia dwóch lub więcej plików wynikowych i połączenia ich w jeden dokument oddzielony separatorami ---.

Podgląd, kopiowanie i eksport zbiorczy — szybki podgląd wygenerowanego kodu w oknie modalnym, kopiowanie do schowka jednym kliknięciem oraz pobieranie wszystkich plików naraz jako archiwum .zip.

Pełna prywatność — wszystkie operacje parsujące odbywają się wyłącznie w pamięci Twojej przeglądarki.

📁 Struktura projektu

├── index.html             # Główna struktura interfejsu oraz grafika SVG maskotki MD-chan
├── README.md              # Dokumentacja projektu
└── js/
    ├── tailwind-config.js # Konfiguracja palety kolorów (GitHub Dark + akcenty ROG) i fontów
    ├── converters.js      # Logika parsowania plików (.txt, .xls, .xlsx, .pdf, .md)
    ├── mascot.js          # Obsługa stanów emocjonalnych oraz cytatów MD-chan
    └── app.js             # Zarządzanie kolejką, renderowanie wyników, scalanie i eksport ZIP
