(() => {
  const button = document.getElementById('music-toggle');
  const icon = document.getElementById('music-toggle-icon');
  const label = document.getElementById('music-toggle-label');
  const status = document.getElementById('music-status');
  const playerHost = document.getElementById('music-player');
  const videoId = 'LlN8MPS7KQs';
  const preferenceKey = 'irodori-snowfall-resume';
  if (!button || !icon || !label || !status || !playerHost) return;

  let player = null;
  let playerReady = false;
  let isPlaying = false;
  let isLoading = false;
  let playRequested = false;
  let resumeOnReturn = readPreference();
  let playTimeout = 0;

  function readPreference() {
    try { return window.localStorage.getItem(preferenceKey) === '1'; }
    catch { return false; }
  }

  function savePreference(enabled) {
    resumeOnReturn = enabled;
    try {
      if (enabled) window.localStorage.setItem(preferenceKey, '1');
      else window.localStorage.removeItem(preferenceKey);
    } catch { /* Playback still works if storage is unavailable. */ }
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function render(state) {
    const playing = state === 'playing';
    isPlaying = playing;
    isLoading = state === 'loading';
    button.classList.toggle('is-playing', playing);
    button.classList.toggle('is-loading', isLoading);
    button.setAttribute('aria-pressed', String(playing));

    if (playing) {
      icon.textContent = 'Ⅱ';
      label.textContent = 'Jeda';
      button.setAttribute('aria-label', 'Jeda snowfall');
    } else if (isLoading) {
      icon.textContent = '…';
      label.textContent = 'Memuat';
      button.setAttribute('aria-label', 'Memuat snowfall');
    } else {
      icon.textContent = '▶';
      label.textContent = 'Putar';
      button.setAttribute('aria-label', 'Putar snowfall');
    }
  }

  function clearPlayTimeout() {
    window.clearTimeout(playTimeout);
    playTimeout = 0;
  }

  function requestPlayback(isResumeAttempt = false) {
    playRequested = true;
    render('loading');
    setStatus(isResumeAttempt ? 'Mencoba melanjutkan musik…' : 'Memuat musik…');
    if (player && playerReady) player.playVideo();

    clearPlayTimeout();
    playTimeout = window.setTimeout(() => {
      if (!isLoading || isPlaying) return;
      playRequested = false;
      render('idle');
      setStatus(resumeOnReturn
        ? 'Jika autoplay diblokir, ketuk Putar.'
        : 'Ketuk Putar untuk mencoba lagi.');
    }, 9000);
  }

  function createPlayer() {
    if (player || !window.YT || !window.YT.Player) return;
    player = new window.YT.Player('music-player', {
      width: '200',
      height: '200',
      videoId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        enablejsapi: 1,
        loop: 1,
        playlist: videoId,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady(event) {
          playerReady = true;
          const iframe = event.target.getIframe();
          iframe.setAttribute('title', 'Pemutar YouTube: snowfall oleh Øneheart dan reidenshi');
          iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; web-share');
          iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          if (playRequested || resumeOnReturn) requestPlayback(resumeOnReturn && !playRequested);
        },
        onStateChange(event) {
          const states = window.YT.PlayerState;
          if (event.data === states.PLAYING) {
            clearPlayTimeout();
            playRequested = false;
            render('playing');
            setStatus('snowfall diputar berulang.');
          } else if (event.data === states.PAUSED) {
            clearPlayTimeout();
            playRequested = false;
            render('idle');
            setStatus('Musik dijeda.');
          } else if (event.data === states.ENDED) {
            // The playlist parameter enables YouTube's single-video loop; this is a fallback.
            event.target.seekTo(0);
            event.target.playVideo();
          }
        },
        onAutoplayBlocked() {
          clearPlayTimeout();
          playRequested = false;
          render('idle');
          setStatus('Browser memblokir autoplay. Ketuk Putar untuk melanjutkan.');
        },
        onError() {
          clearPlayTimeout();
          playRequested = false;
          render('idle');
          setStatus('Video YouTube tidak dapat diputar. Coba lagi nanti.');
        }
      }
    });
  }

  button.addEventListener('click', () => {
    if (isPlaying || isLoading || playRequested) {
      playRequested = false;
      clearPlayTimeout();
      savePreference(false);
      if (player && playerReady) player.pauseVideo();
      render('idle');
      setStatus('Musik dijeda.');
      return;
    }

    // Remember this explicit choice so the next visit can try to resume.
    savePreference(true);
    requestPlayback(false);
  });

  const apiScript = document.createElement('script');
  apiScript.src = 'https://www.youtube.com/iframe_api';
  apiScript.async = true;
  apiScript.onerror = () => setStatus('Pemutar YouTube tidak tersedia. Coba muat ulang halaman.');
  window.onYouTubeIframeAPIReady = createPlayer;
  document.head.appendChild(apiScript);

  window.addEventListener('pageshow', (event) => {
    if (event.persisted && resumeOnReturn && playerReady && !isPlaying) {
      requestPlayback(true);
    }
  });
})();
