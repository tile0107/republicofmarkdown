import {
  SUPPORTED_EXT,
  getFileExtension,
  getFileStem,
  convertFileToMarkdown,
} from './converters.js';
import { setMascotState, initMascot } from './mascot.js';

function boot() {
  // --- Stan aplikacji ---
  let queuedFiles = [];      // Pliki wrzucone przez użytkownika
  let convertedResults = []; // { id, name, content, selected, sourceExt }
  let currentPreviewText = '';
  let toastTimer = null;

  // --- Elementy DOM ---
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const chooseFilesBtn = document.getElementById('choose-files-btn');
  const convertBtn = document.getElementById('convert-btn');
  const clearQueueBtn = document.getElementById('clear-queue-btn');
  const queueStatus = document.getElementById('queue-status');
  const queueListWrapper = document.getElementById('queue-list-wrapper');
  const queueList = document.getElementById('queue-list');

  const resultsCount = document.getElementById('results-count');
  const resultsEmpty = document.getElementById('results-empty');
  const resultsList = document.getElementById('results-list');
  const toggleSelectAllBtn = document.getElementById('toggle-select-all-btn');
  const downloadZipBtn = document.getElementById('download-zip-btn');
  const mergeBar = document.getElementById('merge-bar');
  const mergeFilenameInput = document.getElementById('merge-filename');
  const mergeBtn = document.getElementById('merge-btn');
  const selectedMergeCount = document.getElementById('selected-merge-count');

  const logBox = document.getElementById('log-box');
  const clearLogBtn = document.getElementById('clear-log-btn');

  const previewModal = document.getElementById('preview-modal');
  const previewTitle = document.getElementById('preview-title');
  const previewContent = document.getElementById('preview-content');
  const previewCopyBtn = document.getElementById('preview-copy-btn');
  const previewCloseBtn = document.getElementById('preview-close-btn');

  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');

  // ===================================================================
  // NARZĘDZIA POMOCNICZE (Logi, Toast, Schowek, Pobieranie plików)
  // ===================================================================
  function appendLog(message, type = 'info') {
    const line = document.createElement('div');
    const time = new Date().toLocaleTimeString('pl-PL', { hour12: false });
    const colorMap = {
      info: 'text-ghText',
      ok: 'text-emerald-400',
      err: 'text-rose-400',
      accent: 'text-ghAccent',
    };
    line.className = colorMap[type] || 'text-ghText';
    line.textContent = `[${time}] ${message}`;
    logBox.appendChild(line);
    logBox.scrollTop = logBox.scrollHeight;
  }

  function showToast(message) {
    toastMsg.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 2600);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Skopiowano do schowka!'))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    showToast(ok ? 'Skopiowano do schowka!' : 'Nie udało się skopiować.');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadMarkdown(filename, content) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    downloadBlob(blob, filename);
  }

  // ===================================================================
  // ZARZĄDZANIE KOLEJKĄ I RENDEROWANIE WYNIKÓW
  // ===================================================================
  function addFilesToQueue(fileList) {
    let added = 0;
    let skipped = 0;

    Array.from(fileList).forEach((file) => {
      const ext = getFileExtension(file.name);
      if (!SUPPORTED_EXT.has(ext)) {
        skipped += 1;
        return;
      }
      const alreadyExists = queuedFiles.some(
        (f) => f.name === file.name && f.size === file.size
      );
      if (!alreadyExists) {
        queuedFiles.push(file);
        added += 1;
      }
    });

    renderQueue();

    if (added > 0) {
      appendLog(`Dodano ${added} plik(ów) do kolejki.`, 'accent');
      setMascotState('idle', `Mam ${queuedFiles.length} plik(ów)!\nKliknij zielony przycisk~`);
    }
    if (skipped > 0) {
      appendLog(`Pominięto ${skipped} nieobsługiwany(ch) plik(ów).`, 'err');
    }
  }

  function renderQueue() {
    queueStatus.textContent = `Kolejka: ${queuedFiles.length} plików`;
    if (!queuedFiles.length) {
      queueListWrapper.classList.add('hidden');
      queueList.innerHTML = '';
      return;
    }

    queueListWrapper.classList.remove('hidden');
    queueList.innerHTML = '';

    queuedFiles.forEach((file, idx) => {
      const li = document.createElement('li');
      li.className =
        'inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-ghBg border border-ghBorder font-mono text-xs text-ghText';

      const nameSpan = document.createElement('span');
      nameSpan.textContent = file.name;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = '×';
      removeBtn.className = 'text-ghMuted hover:text-rogRed font-bold cursor-pointer';
      removeBtn.title = 'Usuń z kolejki';
      removeBtn.addEventListener('click', () => {
        queuedFiles.splice(idx, 1);
        renderQueue();
      });

      li.appendChild(nameSpan);
      li.appendChild(removeBtn);
      queueList.appendChild(li);
    });
  }

  function updateMergeControls() {
    const selectedCount = convertedResults.filter((r) => r.selected).length;
    selectedMergeCount.textContent = String(selectedCount);
    mergeBtn.disabled = selectedCount < 2;
  }

  function renderResults() {
    resultsCount.textContent = String(convertedResults.length);
    const hasResults = convertedResults.length > 0;

    resultsEmpty.classList.toggle('hidden', hasResults);
    resultsList.classList.toggle('hidden', !hasResults);
    mergeBar.classList.toggle('hidden', !hasResults);
    toggleSelectAllBtn.disabled = !hasResults;
    downloadZipBtn.disabled = !hasResults;

    resultsList.innerHTML = '';

    convertedResults.forEach((item) => {
      const li = document.createElement('li');
      li.className =
        'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-ghBg/70 border border-ghBorder hover:border-ghAccent/50 transition-colors';

      const left = document.createElement('label');
      left.className = 'flex items-center gap-3 min-w-0 cursor-pointer flex-1';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = item.selected;
      checkbox.className = 'w-4 h-4 accent-ghBlue rounded cursor-pointer shrink-0';
      checkbox.addEventListener('change', () => {
        item.selected = checkbox.checked;
        updateMergeControls();
      });

      const info = document.createElement('div');
      info.className = 'min-w-0';

      const title = document.createElement('p');
      title.className = 'font-mono text-xs sm:text-sm font-medium text-ghText truncate';
      title.textContent = item.name;

      const meta = document.createElement('p');
      meta.className = 'text-[11px] font-mono text-ghMuted';
      const kb = Math.max(0.1, new Blob([item.content]).size / 1024).toFixed(1);
      meta.textContent = `Źródło: ${item.sourceExt} • ${kb} KB`;

      info.appendChild(title);
      info.appendChild(meta);
      left.appendChild(checkbox);
      left.appendChild(info);

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-1.5 shrink-0';

      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.textContent = 'Podgląd';
      previewBtn.className =
        'px-2.5 py-1.5 rounded-md text-xs font-medium bg-ghPanel hover:bg-ghBorder text-ghText border border-ghBorder transition-colors cursor-pointer';
      previewBtn.addEventListener('click', () => openPreview(item.name, item.content));

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = 'Kopiuj';
      copyBtn.className =
        'px-2.5 py-1.5 rounded-md text-xs font-medium bg-ghPanel hover:bg-ghBorder text-ghText border border-ghBorder transition-colors cursor-pointer';
      copyBtn.addEventListener('click', () => copyToClipboard(item.content));

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.textContent = 'Pobierz .md';
      dlBtn.className =
        'px-2.5 py-1.5 rounded-md text-xs font-semibold bg-ghGreen hover:bg-ghGreenHover text-white transition-colors cursor-pointer';
      dlBtn.addEventListener('click', () => downloadMarkdown(item.name, item.content));

      actions.appendChild(previewBtn);
      actions.appendChild(copyBtn);
      actions.appendChild(dlBtn);

      li.appendChild(left);
      li.appendChild(actions);
      resultsList.appendChild(li);
    });

    updateMergeControls();
  }

  // ===================================================================
  // KONWERSJA ZBIORCZA I SCALANIE
  // ===================================================================
  async function runConversion() {
    if (!queuedFiles.length) {
      appendLog('Najpierw wrzuć lub wybierz jakieś pliki.', 'err');
      setMascotState('error', 'Najpierw wybierz pliki,\nSenpai!');
      return;
    }

    convertBtn.disabled = true;
    convertBtn.textContent = 'Konwertuję...';
    setMascotState('working', 'Przerabiam pliki na\nMarkdown... (ง •̀_•́)ง');

    let okCount = 0;
    let errCount = 0;

    for (const file of queuedFiles) {
      const ext = getFileExtension(file.name);
      try {
        const mdContent = await convertFileToMarkdown(file);
        const outName = `${getFileStem(file.name)}.md`;

        convertedResults.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: outName,
          content: mdContent,
          selected: true,
          sourceExt: ext,
        });
        okCount += 1;
        appendLog(`[OK] ${file.name} → ${outName}`, 'ok');
      } catch (error) {
        errCount += 1;
        appendLog(`[BŁĄD] ${file.name}: ${error.message || error}`, 'err');
      }
    }

    queuedFiles = [];
    renderQueue();
    renderResults();

    convertBtn.disabled = false;
    convertBtn.textContent = 'Konwertuj do Markdown';

    if (errCount > 0) {
      setMascotState('error', `Gotowe (${okCount} OK),\nale ${errCount} z błędem...`);
    } else {
      setMascotState('happy', `Gotowe! ✨\nPrzerobiono: ${okCount}`);
      showToast(`Przerobiono ${okCount} plik(ów)!`);
    }
  }

  function mergeSelectedFiles() {
    const selected = convertedResults.filter((r) => r.selected);
    if (selected.length < 2) {
      appendLog('Zaznacz co najmniej 2 pliki .md do scalenia.', 'err');
      setMascotState('error', 'Zaznacz min. 2 pliki .md\ndo scalenia, Senpai!');
      return;
    }

    let filename = (mergeFilenameInput.value || 'scalone.md').trim();
    if (!filename.toLowerCase().endsWith('.md')) {
      filename += '.md';
    }

    const mergedContent =
      selected.map((item) => item.content.trim()).join('\n\n---\n\n') + '\n';

    downloadMarkdown(filename, mergedContent);
    appendLog(`[SCALONO] Połączono ${selected.length} plików → ${filename}`, 'ok');
    setMascotState('happy', `Scalono ${selected.length} plików\nw jeden! ✨`);
    showToast(`Pobrano scalony plik: ${filename}`);
  }

  async function downloadAllAsZip() {
    if (!convertedResults.length) return;
    if (typeof window.JSZip === 'undefined') {
      appendLog('Brak biblioteki JSZip — pobierz pliki pojedynczo.', 'err');
      return;
    }

    const zip = new window.JSZip();
    const usedNames = new Map();

    convertedResults.forEach((item) => {
      let finalName = item.name;
      if (usedNames.has(finalName)) {
        const count = usedNames.get(finalName) + 1;
        usedNames.set(finalName, count);
        finalName = `${getFileStem(item.name)}_${count}.md`;
      } else {
        usedNames.set(finalName, 1);
      }
      zip.file(finalName, item.content);
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'skonwertowane_markdown.zip');
    appendLog(`Spakowano ${convertedResults.length} plików do archiwum ZIP.`, 'ok');
    showToast('Pobrano archiwum ZIP!');
  }

  // ===================================================================
  // MODAL PODGLĄDU
  // ===================================================================
  function openPreview(filename, content) {
    currentPreviewText = content;
    previewTitle.textContent = filename;
    previewContent.textContent = content;
    previewModal.classList.remove('hidden');
    previewModal.classList.add('flex');
  }

  function closePreview() {
    previewModal.classList.add('hidden');
    previewModal.classList.remove('flex');
  }

  previewCloseBtn.addEventListener('click', closePreview);
  previewCopyBtn.addEventListener('click', () => copyToClipboard(currentPreviewText));
  previewModal.addEventListener('click', (e) => {
    if (e.target === previewModal) closePreview();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !previewModal.classList.contains('hidden')) {
      closePreview();
    }
  });

  // ===================================================================
  // ZDARZENIA INTERFEJSU
  // ===================================================================
  dropZone.addEventListener('click', () => fileInput.click());
  chooseFilesBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    if (e.target.files?.length) {
      addFilesToQueue(e.target.files);
      fileInput.value = '';
    }
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('border-rogRed', 'bg-rogRed/5');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('border-rogRed', 'bg-rogRed/5');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    if (e.dataTransfer?.files?.length) {
      addFilesToQueue(e.dataTransfer.files);
    }
  });

  convertBtn.addEventListener('click', runConversion);
  mergeBtn.addEventListener('click', mergeSelectedFiles);
  downloadZipBtn.addEventListener('click', downloadAllAsZip);

  toggleSelectAllBtn.addEventListener('click', () => {
    const allSelected = convertedResults.every((r) => r.selected);
    convertedResults.forEach((r) => {
      r.selected = !allSelected;
    });
    renderResults();
  });

  clearQueueBtn.addEventListener('click', () => {
    queuedFiles = [];
    convertedResults = [];
    renderQueue();
    renderResults();
    appendLog('Wyczyszczono kolejkę oraz wyniki.', 'info');
    setMascotState('idle', 'Czysta karta!\nWrzuć nowe pliki~ ✨');
  });

  clearLogBtn.addEventListener('click', () => {
    logBox.innerHTML = '';
  });

  initMascot();
  appendLog('MD-chan ROG Edition gotowa do pracy. Obsługiwane: .txt, .xls, .xlsx, .pdf, .md');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}