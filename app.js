(() => {
  const SCREENSHOTS = [
    {
      title: 'Multi-Tab Browser Shell',
      caption: 'Custom frameless titlebar with tab strip, back/forward/reload controls, and profile switcher.',
      src: 'https://github.com/user-attachments/assets/8316338f-c63b-4ea6-8eb9-18761542bcc4',
      alt: 'YouTube Desktop multi-tab browser shell wrapping YouTube'
    },
    {
      title: 'Watch & Fullscreen Controls',
      caption: 'Titlebar viewing controls for Picture-in-Picture, Theater mode, Clean View, and native fullscreen.',
      src: 'https://github.com/user-attachments/assets/8ec497cd-7d24-4669-a82b-7b6a7bd73e98',
      alt: 'Watch page showing viewing controls and recommendations sidebar'
    },
    {
      title: 'Clean View — Hide Shorts',
      caption: 'Toggle Hide Shorts to strip Shorts shelves and links from your YouTube feed.',
      src: 'https://github.com/user-attachments/assets/dba4ae65-17f3-41db-bd67-0f12098da516',
      alt: 'Clean View menu with Hide Shorts checked'
    },
    {
      title: 'Clean View — Distraction-Free Layout',
      caption: 'Hide the masthead, guide drawer, comments, chat, and recommendations to focus purely on the video.',
      src: 'https://github.com/user-attachments/assets/401c448f-9374-4cac-861e-1ad61734dcd6',
      alt: 'Distraction-free layout hiding sidebar, header, comments, and recommendations'
    },
    {
      title: 'Isolated Profiles',
      caption: 'Separate WebView2 sessions with independent cookies, tabs, history, bookmarks, and queues.',
      src: 'https://github.com/user-attachments/assets/07ce27b2-3b9c-49e4-91a9-6702001f270b',
      alt: 'Isolated YouTube profile session'
    },
    {
      title: 'Direct WebView & Google Sign-In',
      caption: 'Native WebView2 navigation directly to YouTube and Google sign-in with Windows URL handler support.',
      src: 'https://github.com/user-attachments/assets/f6b5d8df-d90e-48c0-8b2a-642e6864623a',
      alt: 'Direct Google Sign-In inside the desktop window'
    }
  ];

  const COMPARE_MODES = {
    standard: {
      src: 'https://github.com/user-attachments/assets/8ec497cd-7d24-4669-a82b-7b6a7bd73e98',
      alt: 'Standard watch view showing the video player, recommendations sidebar, and titlebar viewing controls',
      caption: 'Full watch page with recommendations, viewing controls tooltip, and sidebar queue context.'
    },
    'distraction-free': {
      src: 'https://github.com/user-attachments/assets/401c448f-9374-4cac-861e-1ad61734dcd6',
      alt: 'Distraction-free watch view hiding header, sidebar, comments, and recommendations',
      caption: 'Distraction-free mode enabled: masthead, guide drawer, comments, and recommendations hidden.'
    }
  };

  // Before / After Clean View toggle
  const compareImage = document.getElementById('compare-image');
  const compareCaption = document.getElementById('compare-caption');
  const compareButtons = document.querySelectorAll('[data-compare]');

  compareButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const mode = COMPARE_MODES[button.dataset.compare];
      if (!mode || !compareImage || !compareCaption) return;
      compareImage.src = mode.src;
      compareImage.alt = mode.alt;
      compareCaption.textContent = mode.caption;
      compareButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    });
  });

  // Native <dialog> lightbox
  const dialog = document.getElementById('lightbox');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  let activeIndex = 0;

  function renderLightbox(index) {
    activeIndex = (index + SCREENSHOTS.length) % SCREENSHOTS.length;
    const item = SCREENSHOTS[activeIndex];
    if (!item || !lightboxImg || !lightboxTitle || !lightboxCaption || !lightboxCounter) return;
    lightboxTitle.textContent = item.title;
    lightboxCaption.textContent = item.caption;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCounter.textContent = `${activeIndex + 1} / ${SCREENSHOTS.length}`;
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!dialog) return;
      const index = Number(trigger.dataset.lightboxIndex) || 0;
      renderLightbox(index);
      dialog.showModal();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => renderLightbox(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => renderLightbox(activeIndex + 1));
  }

  if (dialog) {
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        renderLightbox(activeIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        renderLightbox(activeIndex + 1);
      }
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });

    // Progressive enhancement fallback where <dialog closedby="any"> is unsupported
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const rect = dialog.getBoundingClientRect();
        return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e)) dialog.close();
      });
    }
  }

  // Live GitHub Releases API refresh (keeps v0.1.0 fallback intact if offline/rate-limited)
  function formatMegabytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return null;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  async function hydrateLatestRelease() {
    try {
      const response = await fetch('https://api.github.com/repos/HaggaiMakungo/youtube-desktop/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!response.ok) return;
      const release = await response.json();
      if (!release || !release.tag_name || !Array.isArray(release.assets)) return;

      const version = release.tag_name;
      const exeAsset = release.assets.find((asset) => asset.name && asset.name.endsWith('-setup.exe'))
        || release.assets.find((asset) => asset.name && asset.name.endsWith('.exe'));
      const msiAsset = release.assets.find((asset) => asset.name && asset.name.endsWith('.msi'));

      const exeSize = exeAsset ? formatMegabytes(exeAsset.size) : null;
      const msiSize = msiAsset ? formatMegabytes(msiAsset.size) : null;

      const pillText = document.getElementById('release-pill-text');
      if (pillText) {
        pillText.textContent = exeSize
          ? `${version} · Windows 10/11 x64 · ${exeSize}`
          : `${version} · Windows 10/11 x64`;
      }

      const statSize = document.getElementById('stat-size');
      if (statSize && exeSize) statSize.textContent = exeSize;

      const releaseSummary = document.getElementById('release-summary');
      if (releaseSummary) {
        releaseSummary.innerHTML = `Latest release: <strong>${version}</strong> · Requires Windows 10 or later (x64). WebView2 is bundled and installed automatically if missing.`;
      }

      if (exeAsset && exeAsset.browser_download_url) {
        const heroExe = document.getElementById('hero-exe-btn');
        const cardExe = document.getElementById('card-exe-btn');
        if (heroExe) heroExe.href = exeAsset.browser_download_url;
        if (cardExe) cardExe.href = exeAsset.browser_download_url;
      }

      if (msiAsset && msiAsset.browser_download_url) {
        const heroMsi = document.getElementById('hero-msi-btn');
        const cardMsi = document.getElementById('card-msi-btn');
        if (heroMsi) heroMsi.href = msiAsset.browser_download_url;
        if (cardMsi) cardMsi.href = msiAsset.browser_download_url;
      }

      const exeVersion = document.getElementById('exe-version');
      const exeSizeEl = document.getElementById('exe-size');
      const msiVersion = document.getElementById('msi-version');
      const msiSizeEl = document.getElementById('msi-size');
      if (exeVersion) exeVersion.textContent = version;
      if (exeSizeEl && exeSize) exeSizeEl.textContent = exeSize;
      if (msiVersion) msiVersion.textContent = version;
      if (msiSizeEl && msiSize) msiSizeEl.textContent = msiSize;
    } catch (_) {
      // Keep static fallback metadata on network or rate-limit errors.
    }
  }

  hydrateLatestRelease();
})();
