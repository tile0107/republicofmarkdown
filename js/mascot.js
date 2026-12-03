const QUOTES = [
  'Hej! Zamiast klikać,\nwrzuć jakieś pliki! >.<',
  'Koledzy na pewno\ndocenią ten projekt~ ✨',
  'Na sprzęcie ROG Markdown\nkompiluje się w 240 FPS!',
  'GitHub Pages + Anime + RGB\n= +100 do produktywności!',
];

let patCounter = 0;

export function setMascotState(mood, speech) {
  const mascotSpeech = document.getElementById('mascot-speech');
  if (!mascotSpeech) return;

  mascotSpeech.textContent = speech;

  // Oczy
  document.getElementById('eyes-normal')?.classList.toggle('hidden', mood === 'happy');
  document.getElementById('eyes-happy')?.classList.toggle('hidden', mood !== 'happy');

  // Usta
  ['idle', 'working', 'happy', 'error'].forEach((m) => {
    document.getElementById(`mouth-${m}`)?.classList.toggle('hidden', mood !== m);
  });

  // Efekty
  document.getElementById('fx-happy')?.classList.toggle('hidden', mood !== 'happy');
  document.getElementById('fx-working')?.classList.toggle('hidden', mood !== 'working');
  document.getElementById('fx-error')?.classList.toggle('hidden', mood !== 'error');
}

function triggerMascotEasterEgg() {
  patCounter += 1;
  setMascotState('happy', QUOTES[patCounter % QUOTES.length]);
}

export function initMascot() {
  const mascotWrapper = document.getElementById('mascot-wrapper');
  if (!mascotWrapper) return;

  mascotWrapper.addEventListener('click', triggerMascotEasterEgg);
  mascotWrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerMascotEasterEgg();
    }
  });
}