<div align="center">

# 📄 REPUBLIC OF MARKDOWN
### Konwerter `TXT` / `XLS` / `XLSX` / `PDF` → `Markdown` (`MD-chan ROG Edition`)

[![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub%20Pages-238636?style=for-the-badge&logo=github)](https://pages.github.com/)
[![Client-Side](https://img.shields.io/badge/Przetwarzanie-100%25%20Lokalnie-ff003c?style=for-the-badge)](#prywatność-i-bezpieczeństwo)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)](#architektura-projektu)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)](#wykorzystane-biblioteki)

Przeglądarkowy konwerter dokumentów biurowych do czystego formatu **Markdown (`.md`)** z funkcją scalania wielu plików w jeden dokument oraz paczkowania wyników do `.zip`. Działa bez backendu i bez wysyłania plików na zewnętrzne serwery.

</div>

---

## ✨ Funkcje

- **Konwersja wsadowa (Drag & Drop):** jednoczesne przetwarzanie wielu plików `.txt`, `.xls`, `.xlsx` i `.pdf`.
- **Obsługa polskich znaków w `.txt`:** automatyczne wykrywanie kodowania `UTF-8` z fallbackiem na `Windows-1250` dla starszych plików tekstowych.
- **Arkusze kalkulacyjne jako tabele MD:** każdy arkusz z pliku `.xls` / `.xlsx` trafia pod osobny nagłówek `## NazwaArkusza` w formie tabeli Markdown.
- **Ekstrakcja tekstu z PDF:** podział treści na strony (`## Strona X`) z zachowaniem układu wierszy oraz wykrywaniem stron pozbawionych warstwy tekstowej (np. skanów).
- **Scalanie plików `.md`:** łączenie wybranych wyników (lub własnych, wrzuconych plików `.md`) w jeden plik rozdzielony separatorem `---`.
- **Podgląd i eksport:** podgląd wygenerowanego kodu w oknie modalnym, kopiowanie jednym kliknięciem, pobieranie pojedynczych plików `.md` lub zbiorczego archiwum `skonwertowane_markdown.zip`.
- **Interaktywna maskotka MD-chan ROG Edition:** wektorowa maskotka reagująca na stan kolejki, postęp konwersji i błędy.

---

## 📂 Obsługiwane formaty

| Format | Sposób przetwarzania | Biblioteka |
| :--- | :--- | :--- |
| **`.txt`** | Dekodowanie `UTF-8` / `Windows-1250`, normalizacja końców linii, czyszczenie pustych akapitów | Natywne Web API (`TextDecoder`) |
| **`.xls` / `.xlsx`** | Odczyt wszystkich arkuszy i konwersja komórek do tabel Markdown (z escapowaniem znaku `\|`) | [SheetJS (`xlsx`)](https://sheetjs.com/) |
| **`.pdf`** | Odczyt warstwy tekstowej strona po stronie na podstawie współrzędnych Y | [PDF.js](https://mozilla.github.io/pdf.js/) |
| **`.md`** | Wczytanie gotowych plików Markdown bezpośrednio na listę wyników w celu ich scalenia | Natywne Web API |

---

## 🗂️ Architektura projektu

Projekt nie wymaga bundlera ani `npm` — korzysta z natywnych modułów ES (`<script type="module">`) oraz bibliotek ładowanych z CDN:

```text
├── index.html              # Struktura interfejsu, modal podglądu i inline SVG maskotki
├── README.md               # Dokumentacja repozytorium
└── js/
    ├── tailwind-config.js  # Konfiguracja palety kolorów i fontów dla Tailwind CSS
    ├── converters.js       # Parsery formatów (.txt, .xls/.xlsx, .pdf, .md) oderwane od DOM
    ├── mascot.js           # Stany nastroju maskotki MD-chan oraz easter-eggi po kliknięciu
    └── app.js              # Zarządzanie kolejką, renderowanie wyników, scalanie i eksport ZIP
```

---
