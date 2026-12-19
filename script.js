const PHOTO_LIMIT = 13;
const SLIDE_DURATION = 4000;
const MUSIC_TRACK = "./tubidymp3.nu - KS Bloom - Joyeux Anniversaire ( Clip Officiel ).mp3";
const introScreen = document.querySelector("#intro-screen");
const siteShell = document.querySelector("#site-shell");
const musicToggle = document.querySelector("#music-toggle");
const musicStatus = document.querySelector("#music-status");
const birthdayAudio = document.querySelector("#birthday-audio");
const photoPlaceholder = document.querySelector("#photo-placeholder");
const albumCard = document.querySelector(".album-card");
const activePhoto = document.querySelector("#active-photo");
const photoCounter = document.querySelector("#photo-counter");
const photoCaption = document.querySelector("#photo-caption");
const previousButton = document.querySelector("#previous-photo");
const nextButton = document.querySelector("#next-photo");
const toggleButton = document.querySelector("#toggle-slideshow");
const progress = document.querySelector("#gallery-progress");
const wishButton = document.querySelector("#wish-button");
const wishReveal = document.querySelector("#wish-reveal");
const blowButton = document.querySelector("#blow-button");
const microphoneButton = document.querySelector("#microphone-button");
const blowStatus = document.querySelector("#blow-status");
const birthdayReveal = document.querySelector("#birthday-reveal");
const closeBirthdayReveal = document.querySelector("#close-birthday-reveal");
const birthdayCandles = Array.from(document.querySelectorAll(".birthday-candle"));
const scratchCanvas = document.querySelector("#scratch-canvas");
const scratchMessage = document.querySelector("#scratch-message");
const scratchContext = scratchCanvas.getContext("2d", { willReadFrequently: true });
const photos = [
  { src: "./WhatsApp Image 2026-12-07 at 15.22.42.jpeg", alt: "Souvenir 1 de Theodora", caption: "Souvenir 1" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.42 (1).jpeg", alt: "Souvenir 2 de Theodora", caption: "Souvenir 2" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.42 (2).jpeg", alt: "Souvenir 3 de Theodora", caption: "Souvenir 3" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.41.jpeg", alt: "Souvenir 4 de Theodora", caption: "Souvenir 4" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.38.jpeg", alt: "Souvenir 5 de Theodora", caption: "Souvenir 5" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.37.jpeg", alt: "Souvenir 6 de Theodora", caption: "Souvenir 6" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.36.jpeg", alt: "Souvenir 7 de Theodora", caption: "Souvenir 7" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.35.jpeg", alt: "Souvenir 8 de Theodora", caption: "Souvenir 8" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.32.jpeg", alt: "Souvenir 9 de Theodora", caption: "Souvenir 9" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.31.jpeg", alt: "Souvenir 10 de Theodora", caption: "Souvenir 10" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.31 (1).jpeg", alt: "Souvenir 11 de Theodora", caption: "Souvenir 11" },
  { src: "./WhatsApp Image 2026-12-07 at 15.22.30.jpeg", alt: "Souvenir 12 de Theodora", caption: "Souvenir 12" },
  { src: "./WhatsApp Image 2026-12-19 at 10.51.51.jpeg", alt: "Nouvelle photo de Theodora", caption: "Nouvelle photo" },
];
let currentPhoto = 0;
let slideTimer;
let isPaused = false;
let isAlbumOpened = false;
let isScratching = false;
let isScratchRevealed = false;
let scratchCheckCount = 0;
let previousScratchPoint;
let blownCandles = 0;
let microphoneStream;
let microphoneAnimation;
let microphoneWasBlowing = false;

function launchFlowers(amount = 70) {
  const layer = document.querySelector("#confetti-layer");
  const flowers = ["🌸", "🌺", "🌷", "🌼", "💐", "🌹"];
  for (let index = 0; index < amount; index += 1) {
    const flower = document.createElement("span");
    flower.className = "flower-piece";
    flower.textContent = flowers[index % flowers.length];
    flower.style.left = `${Math.random() * 100}%`;
    flower.style.setProperty("--drift", `${Math.round(Math.random() * 220 - 110)}px`);
    flower.style.setProperty("--fall-time", `${3 + Math.random() * 3}s`);
    flower.style.animationDelay = `${Math.random() * 1.2}s`;
    layer.append(flower);
    flower.addEventListener("animationend", () => flower.remove(), { once: true });
  }
}

function celebrateBirthday() {
  blowStatus.textContent = "Les 3 bougies sont soufflées !";
  blowButton.disabled = true;
  birthdayReveal.hidden = false;
  launchConfetti(140);
  launchFlowers(90);
}

function blowCandle() {
  if (blownCandles >= birthdayCandles.length) return;
  birthdayCandles[blownCandles].classList.add("is-out");
  blownCandles += 1;
  if (blownCandles === birthdayCandles.length) {
    celebrateBirthday();
  } else {
    blowStatus.textContent = `${birthdayCandles.length - blownCandles} bougie${birthdayCandles.length - blownCandles > 1 ? "s" : ""} encore allumée${birthdayCandles.length - blownCandles > 1 ? "s" : ""}`;
  }
}

async function enableMicrophone() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    blowStatus.textContent = "Le micro n’est pas disponible ici. Utilise le bouton pour souffler.";
    return;
  }
  try {
    microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(microphoneStream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const samples = new Uint8Array(analyser.frequencyBinCount);
    microphoneButton.textContent = "Micro activé ✓";

    const listen = () => {
      analyser.getByteFrequencyData(samples);
      const average = samples.reduce((sum, value) => sum + value, 0) / samples.length / 255;
      const isBlowing = average > 0.12;
      if (isBlowing && !microphoneWasBlowing) blowCandle();
      microphoneWasBlowing = isBlowing;
      if (blownCandles < birthdayCandles.length) microphoneAnimation = window.requestAnimationFrame(listen);
    };
    listen();
  } catch {
    blowStatus.textContent = "Accès au micro refusé. Utilise le bouton pour souffler.";
  }
}

if (MUSIC_TRACK) {
  birthdayAudio.src = MUSIC_TRACK;
  musicToggle.hidden = false;
}

function openSurprise() {
  introScreen.classList.add("is-opening");
  siteShell.classList.add("is-open");
  siteShell.setAttribute("aria-hidden", "false");
  const previousScrollBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  window.setTimeout(() => introScreen.remove(), 750);
  window.setTimeout(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
  }, 760);
  launchConfetti(90);
  if (birthdayAudio.src) playMusic();
}

function updateMusicButton() {
  if (!birthdayAudio.src) {
    musicToggle.hidden = true;
    return;
  }

  musicToggle.textContent = birthdayAudio.paused ? "♫" : "Ⅱ";
  musicToggle.setAttribute("aria-label", birthdayAudio.paused ? "Reprendre la musique" : "Mettre la musique en pause");
  musicToggle.setAttribute("aria-pressed", String(!birthdayAudio.paused));
}

async function playMusic() {
  try {
    await birthdayAudio.play();
    musicStatus.textContent = "";
    updateMusicButton();
  } catch {
    musicStatus.textContent = "La musique n’a pas démarré. Appuie sur ♫ pour réessayer.";
    updateMusicButton();
  }
}

function updateSlide() {
  photoCounter.innerHTML = `${String(currentPhoto + 1).padStart(2, "0")} <span>/</span> ${String(PHOTO_LIMIT).padStart(2, "0")}`;
  Array.from(progress.children).forEach((dot, index) => {
    dot.classList.toggle("is-active", index === currentPhoto);
    dot.setAttribute("aria-current", index === currentPhoto ? "true" : "false");
  });
  const canNavigate = isAlbumOpened && photos.length > 1;
  previousButton.hidden = !canNavigate;
  nextButton.hidden = !canNavigate;
  toggleButton.hidden = !canNavigate;
  progress.hidden = !canNavigate;

  if (!isAlbumOpened || photos.length === 0) {
    photoPlaceholder.hidden = false;
    activePhoto.hidden = true;
    photoPlaceholder.setAttribute("aria-pressed", String(isAlbumOpened));
    photoCaption.textContent = "Clique sur la carte pour ouvrir tes souvenirs";
    return;
  }

  const photo = photos[currentPhoto];
  photoPlaceholder.hidden = true;
  albumCard.classList.add("is-open");
  activePhoto.hidden = false;
  activePhoto.src = photo.src;
  activePhoto.alt = photo.alt;
  photoCaption.textContent = photo.caption;
  activePhoto.style.animation = "none";
  requestAnimationFrame(() => { activePhoto.style.animation = ""; });
}

function showPhoto(index) {
  if (photos.length === 0) return;
  currentPhoto = (index + photos.length) % photos.length;
  updateSlide();
}

function startSlideshow() {
  window.clearInterval(slideTimer);
  if (isAlbumOpened && photos.length > 1 && !isPaused) {
    slideTimer = window.setInterval(() => showPhoto(currentPhoto + 1), SLIDE_DURATION);
  }
}

function openAlbum() {
  if (isAlbumOpened || photos.length === 0) return;
  isAlbumOpened = true;
  currentPhoto = 0;
  updateSlide();
  startSlideshow();
}

function setPaused(paused) {
  isPaused = paused;
  toggleButton.innerHTML = paused ? "▶ <span>REPRENDRE</span>" : "Ⅱ <span>PAUSE DIAPORAMA</span>";
  toggleButton.setAttribute("aria-label", paused ? "Reprendre le diaporama" : "Mettre le diaporama en pause");
  toggleButton.setAttribute("aria-pressed", String(paused));
  startSlideshow();
}

function renderProgress() {
  progress.replaceChildren();
  photos.forEach((photo, index) => {
    const dot = document.createElement("button");
    dot.className = "progress-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Afficher la photo ${index + 1}`);
    dot.addEventListener("click", () => showPhoto(index));
    progress.append(dot);
  });
}

function launchConfetti(amount = 70) {
  const layer = document.querySelector("#confetti-layer");
  const colors = ["#ff4f9a", "#ffe66d", "#fffafc", "#a7e6cb", "#ff8cbb"];
  for (let index = 0; index < amount; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.setProperty("--drift", `${Math.round(Math.random() * 180 - 90)}px`);
    piece.style.setProperty("--fall-time", `${2.5 + Math.random() * 2.5}s`);
    piece.style.animationDelay = `${Math.random() * 0.8}s`;
    layer.append(piece);
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
  }
}

function drawScratchCard() {
  if (isScratchRevealed) return;
  const bounds = scratchCanvas.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0) return;

  const scale = Math.min(window.devicePixelRatio || 1, 2);
  scratchCanvas.width = Math.round(bounds.width * scale);
  scratchCanvas.height = Math.round(bounds.height * scale);
  scratchContext.setTransform(scale, 0, 0, scale, 0, 0);

  const gradient = scratchContext.createLinearGradient(0, 0, bounds.width, bounds.height);
  gradient.addColorStop(0, "#ff88b7");
  gradient.addColorStop(.52, "#ff5b9c");
  gradient.addColorStop(1, "#ffb0ca");
  scratchContext.globalCompositeOperation = "source-over";
  scratchContext.fillStyle = gradient;
  scratchContext.fillRect(0, 0, bounds.width, bounds.height);

  scratchContext.fillStyle = "rgba(255,255,255,.55)";
  for (let x = 20; x < bounds.width; x += 38) {
    for (let y = 18; y < bounds.height; y += 34) {
      scratchContext.beginPath();
      scratchContext.arc(x + ((y / 34) % 2) * 10, y, 1.6, 0, Math.PI * 2);
      scratchContext.fill();
    }
  }

  scratchContext.textAlign = "center";
  scratchContext.fillStyle = "white";
  scratchContext.font = "900 23px 'DM Sans', Arial, sans-serif";
  scratchContext.fillText("UN MESSAGE SECRET", bounds.width / 2, bounds.height / 2 - 7);
  scratchContext.font = "700 12px 'DM Sans', Arial, sans-serif";
  scratchContext.fillText("FROTTE POUR LE DÉCOUVRIR  ✨", bounds.width / 2, bounds.height / 2 + 23);
  scratchContext.globalCompositeOperation = "destination-out";
}

function scratchPoint(event) {
  const bounds = scratchCanvas.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}

function eraseScratch(point) {
  scratchContext.beginPath();
  if (previousScratchPoint) scratchContext.moveTo(previousScratchPoint.x, previousScratchPoint.y);
  else scratchContext.moveTo(point.x, point.y);
  scratchContext.lineTo(point.x, point.y);
  scratchContext.lineWidth = 48;
  scratchContext.lineCap = "round";
  scratchContext.lineJoin = "round";
  scratchContext.strokeStyle = "rgba(0,0,0,1)";
  scratchContext.stroke();
  previousScratchPoint = point;

  scratchCheckCount += 1;
  if (scratchCheckCount % 8 === 0) checkScratchProgress();
}

function checkScratchProgress() {
  const pixels = scratchContext.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  let clear = 0;
  let sampled = 0;
  for (let index = 3; index < pixels.length; index += 32) {
    sampled += 1;
    if (pixels[index] < 32) clear += 1;
  }
  if (clear / sampled >= .38) revealScratchMessage();
}

function revealScratchMessage() {
  if (isScratchRevealed) return;
  isScratchRevealed = true;
  isScratching = false;
  previousScratchPoint = undefined;
  scratchCanvas.classList.add("is-cleared");
  scratchCanvas.setAttribute("aria-hidden", "true");
  scratchCanvas.tabIndex = -1;
  scratchMessage.setAttribute("aria-hidden", "false");
  launchConfetti(36);
}

scratchCanvas.addEventListener("pointerdown", (event) => {
  if (isScratchRevealed) return;
  event.preventDefault();
  isScratching = true;
  scratchCanvas.setPointerCapture(event.pointerId);
  eraseScratch(scratchPoint(event));
});
scratchCanvas.addEventListener("pointermove", (event) => {
  if (isScratching) eraseScratch(scratchPoint(event));
});
scratchCanvas.addEventListener("pointerup", () => {
  isScratching = false;
  previousScratchPoint = undefined;
});
scratchCanvas.addEventListener("pointercancel", () => {
  isScratching = false;
  previousScratchPoint = undefined;
});
scratchCanvas.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    revealScratchMessage();
  }
});
window.addEventListener("resize", drawScratchCard);

document.querySelector("#open-gift").addEventListener("click", openSurprise);
photoPlaceholder.addEventListener("click", openAlbum);
musicToggle.addEventListener("click", () => {
  if (birthdayAudio.paused) playMusic();
  else {
    birthdayAudio.pause();
    updateMusicButton();
  }
});
birthdayAudio.addEventListener("play", updateMusicButton);
birthdayAudio.addEventListener("pause", updateMusicButton);

previousButton.addEventListener("click", () => showPhoto(currentPhoto - 1));
nextButton.addEventListener("click", () => showPhoto(currentPhoto + 1));
toggleButton.addEventListener("click", () => setPaused(!isPaused));
blowButton.addEventListener("click", blowCandle);
microphoneButton.addEventListener("click", enableMicrophone);
closeBirthdayReveal.addEventListener("click", () => { birthdayReveal.hidden = true; });
birthdayReveal.addEventListener("click", (event) => {
  if (event.target === birthdayReveal) birthdayReveal.hidden = true;
});
wishButton.addEventListener("click", () => {
  wishReveal.hidden = false;
  wishButton.textContent = "Le bonheur est lancé ! ♥";
  wishButton.disabled = true;
  wishButton.setAttribute("aria-describedby", "wish-reveal");
  launchConfetti(110);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) window.clearInterval(slideTimer);
  else if (isAlbumOpened) startSlideshow();
});

renderProgress();
updateSlide();
