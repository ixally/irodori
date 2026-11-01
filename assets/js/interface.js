/* Interface-only behavior. Learning data and quiz engines live in separate files. */
(() => {
  'use strict';

  const panelIds = ['materi', 'kotoba', 'belajar', 'kuis', 'catatan'];
  const picker = document.getElementById('level-picker');
  const nav = document.getElementById('study-nav');

  function selectPanel(id, { scroll = false, focus = false } = {}) {
    if (!panelIds.includes(id)) return;
    const panel = document.getElementById(id);
    if (!panel || panel.hidden) return;

    if (id === 'materi' && typeof window.openMaterialCatalog === 'function') window.openMaterialCatalog();
    if (id !== 'materi' && typeof window.pauseMaterialAudio === 'function') window.pauseMaterialAudio();
    history.replaceState(null, '', `#${id}`);
    for (const panelId of panelIds) {
      document.getElementById(panelId).classList.toggle('is-panel-hidden', panelId !== id);
    }
    for (const link of nav.querySelectorAll('a[href^="#"]')) {
      if (link.hash === `#${id}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }

    if (focus) {
      const heading = panel.querySelector('h2');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
    if (scroll) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function syncLearningState() {
    document.body.classList.toggle('is-learning', picker.hidden);
    document.getElementById('switch-level').hidden = !picker.hidden;
    if (!picker.hidden) {
      if (typeof window.pauseMaterialAudio === 'function') window.pauseMaterialAudio();
      for (const id of panelIds) document.getElementById(id).classList.remove('is-panel-hidden');
      for (const link of nav.querySelectorAll('a')) link.removeAttribute('aria-current');
    }
  }

  for (const card of document.querySelectorAll('.level-card[data-level]')) {
    card.addEventListener('click', () => {
      syncLearningState();
      selectPanel(card.dataset.level === 's2' ? 'belajar' : 'kotoba');
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('#study-nav a[href^="#"], .hero-links a[href^="#"]');
    if (!link) return;
    const id = link.hash.slice(1);
    if (!panelIds.includes(id)) return;
    event.preventDefault();
    selectPanel(id, { scroll: true, focus: true });
  });

  document.getElementById('switch-level').addEventListener('click', syncLearningState);
  document.getElementById('brand-home').addEventListener('click', syncLearningState);
  new MutationObserver(syncLearningState).observe(picker, { attributes: true, attributeFilter: ['hidden'] });
  syncLearningState();
})();
