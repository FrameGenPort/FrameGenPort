(() => {
  'use strict';

  // --- Theme Toggle (Black / White per BRAND.md) ---
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeLabel.textContent = theme === 'white' ? 'White Theme' : 'Black Theme';
    try { localStorage.setItem('frameport-theme', theme); } catch (_) {}
  }

  const savedTheme = (() => {
    try { return localStorage.getItem('frameport-theme'); } catch (_) { return null; }
  })();
  if (savedTheme === 'white' || savedTheme === 'black') {
    applyTheme(savedTheme);
  }

  function toggleTheme() {
    const next = root.getAttribute('data-theme') === 'white' ? 'black' : 'white';
    applyTheme(next);
  }

  themeToggle.addEventListener('click', toggleTheme);

  // --- Interactive Studio Workspace Canvas & A/B Split ---
  const canvas = document.getElementById('previewCanvas');
  const ctx = canvas.getContext('2d');
  const viewport = document.getElementById('studioViewport');
  const splitLine = document.getElementById('splitLine');
  const splitHandle = document.getElementById('splitHandle');
  const peekBtn = document.getElementById('peekBtn');
  const enhancedLabel = document.getElementById('enhancedLabel');

  const toggleFsr = document.getElementById('toggleFsr');
  const toggleNr = document.getElementById('toggleNr');
  const toggleSharpen = document.getElementById('toggleSharpen');
  const toggleLut = document.getElementById('toggleLut');
  const toggleFg = document.getElementById('toggleFg');

  const totalCostLabel = document.getElementById('totalCostLabel');
  const hudPass = document.getElementById('hudPass');
  const hudOut = document.getElementById('hudOut');
  const timeNr = document.getElementById('timeNr');
  const timeFsr = document.getElementById('timeFsr');
  const timeLut = document.getElementById('timeLut');
  const timeFg = document.getElementById('timeFg');

  let splitPct = 52;
  let isDragging = false;
  let isPeekingRaw = false;
  let animTick = 0;

  function updateSplit(pct) {
    splitPct = Math.max(5, Math.min(95, pct));
    splitLine.style.left = `${splitPct}%`;
    splitHandle.setAttribute('aria-valuenow', String(Math.round(splitPct)));
  }

  function pointerToPct(clientX) {
    const rect = viewport.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * 100;
  }

  splitHandle.addEventListener('pointerdown', (e) => {
    isDragging = true;
    splitHandle.setPointerCapture(e.pointerId);
    updateSplit(pointerToPct(e.clientX));
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    updateSplit(pointerToPct(e.clientX));
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  splitHandle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') updateSplit(splitPct - 3);
    if (e.key === 'ArrowRight') updateSplit(splitPct + 3);
  });

  function setPeek(active) {
    isPeekingRaw = active;
    peekBtn.classList.toggle('active', active);
    splitLine.style.opacity = active ? '0.2' : '1';
    enhancedLabel.textContent = active ? 'PEEKING RAW INPUT' : buildEnhancedLabel();
  }

  peekBtn.addEventListener('pointerdown', () => setPeek(true));
  window.addEventListener('pointerup', () => { if (isPeekingRaw) setPeek(false); });
  peekBtn.addEventListener('click', () => {
    if (!isPeekingRaw) {
      setPeek(true);
      setTimeout(() => setPeek(false), 1200);
    }
  });

  function buildEnhancedLabel() {
    const parts = [];
    parts.push(toggleFsr.checked ? '4K FSR' : '1080p');
    if (toggleNr.checked) parts.push('NR');
    if (toggleSharpen.checked) parts.push('SHARP');
    if (toggleLut.checked) parts.push('LUT');
    if (toggleFg.checked) parts.push('FG 2×');
    return `ENHANCED · ${parts.join(' + ')}`;
  }

  function updateTelemetry() {
    const chroma = 0.11;
    const nr = toggleNr.checked ? 0.34 : 0;
    const fsr = toggleFsr.checked ? 0.78 : 0;
    const sharp = toggleSharpen.checked ? 0.13 : 0;
    const lut = toggleLut.checked ? 0.062 : 0;
    const fg = toggleFg.checked ? 0.81 : 0;
    const total = chroma + nr + fsr + sharp + lut + fg;

    timeNr.textContent = toggleNr.checked ? '0.34 ms' : 'OFF';
    timeFsr.textContent = toggleFsr.checked ? '0.78 ms' : 'OFF';
    timeLut.textContent = toggleLut.checked ? '0.062 ms' : 'OFF';
    timeFg.textContent = toggleFg.checked ? '0.81 ms' : 'OFF';

    const totalText = `${total.toFixed(2)} ms`;
    totalCostLabel.textContent = totalText;
    hudPass.textContent = totalText;

    const res = toggleFsr.checked ? '3840×2160' : '1920×1080';
    const fps = toggleFg.checked ? '120' : '60';
    hudOut.textContent = `${res} @ ${fps}`;
    if (!isPeekingRaw) enhancedLabel.textContent = buildEnhancedLabel();
  }

  [toggleFsr, toggleNr, toggleSharpen, toggleLut, toggleFg].forEach((el) => {
    el.addEventListener('change', updateTelemetry);
  });
  updateTelemetry();

  // Draw procedural studio test frame (Raw vs Enhanced)
  function drawScene(isEnhanced) {
    const w = canvas.width;
    const h = canvas.height;

    // Sky / background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (isEnhanced && toggleLut.checked) {
      bgGrad.addColorStop(0, '#0a0f18');
      bgGrad.addColorStop(0.55, '#1b2638');
      bgGrad.addColorStop(1, '#090b0f');
    } else {
      bgGrad.addColorStop(0, '#141414');
      bgGrad.addColorStop(0.55, '#262626');
      bgGrad.addColorStop(1, '#101010');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Horizon grid & architectural blocks
    const offset = Math.sin(animTick * 0.02) * 18;
    ctx.strokeStyle = isEnhanced && toggleSharpen.checked ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.10)';
    ctx.lineWidth = isEnhanced && toggleFsr.checked ? 1.2 : 2.0;

    for (let i = 0; i < 12; i++) {
      const y = h * 0.56 + i * i * 2.1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Perspective monoliths
    const blocks = [
      { x: 140 + offset * 0.4, y: 150, bw: 110, bh: 220 },
      { x: 310 + offset * 0.7, y: 110, bw: 140, bh: 280 },
      { x: 520 + offset * 0.5, y: 140, bw: 125, bh: 240 },
      { x: 710 + offset * 0.3, y: 170, bw: 115, bh: 200 },
    ];

    blocks.forEach((b, idx) => {
      const shade = isEnhanced && toggleLut.checked ? (28 + idx * 12) : (38 + idx * 8);
      ctx.fillStyle = `rgb(${shade}, ${shade + (isEnhanced && toggleLut.checked ? 6 : 0)}, ${shade + (isEnhanced && toggleLut.checked ? 14 : 0)})`;
      ctx.fillRect(b.x, b.y, b.bw, b.bh);

      ctx.strokeStyle = isEnhanced && toggleSharpen.checked ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = isEnhanced ? 1.5 : 2.5;
      ctx.strokeRect(b.x, b.y, b.bw, b.bh);

      // Fine detail window slits (shows FSR crispness vs Raw softness)
      const step = isEnhanced && toggleFsr.checked ? 12 : 18;
      ctx.fillStyle = isEnhanced ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.35)';
      for (let wy = b.y + 18; wy < b.y + b.bh - 20; wy += step) {
        ctx.fillRect(b.x + 14, wy, b.bw - 28, isEnhanced ? 2 : 3);
      }
    });

    // Simulate subtle sensor noise on RAW side (reduced when NR is enabled)
    if (!isEnhanced || !toggleNr.checked) {
      ctx.fillStyle = isEnhanced ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.08)';
      for (let i = 0; i < (isEnhanced ? 120 : 420); i++) {
        const nx = (Math.sin(i * 91.7 + animTick * 0.7) * 0.5 + 0.5) * w;
        const ny = (Math.cos(i * 47.3 + animTick * 0.9) * 0.5 + 0.5) * h;
        ctx.fillRect(nx, ny, 2, 2);
      }
    }
  }

  function renderFrame() {
    animTick += 1;
    const w = canvas.width;
    const h = canvas.height;
    const splitX = isPeekingRaw ? w : Math.round((splitPct / 100) * w);

    // Draw RAW on left [0..splitX]
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    drawScene(false);
    ctx.restore();

    // Draw ENHANCED on right [splitX..w]
    if (splitX < w) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, w - splitX, h);
      ctx.clip();
      drawScene(true);
      ctx.restore();
    }

    requestAnimationFrame(renderFrame);
  }
  requestAnimationFrame(renderFrame);

  // --- Pipeline Stage Tabs ---
  const stages = {
    source: {
      title: '01 · FrameSource — Native Capture, File & Desktop',
      desc: 'Media Foundation async capture ranks native uncompressed formats ahead of card-scaled modes (e.g. USB3.0 Video YUY2 1920×1080 @ 60.00 fps BT709/SDR/Limited ranked #0), paired with WASAPI 48 kHz stereo audio passthrough, FFmpeg D3D11VA file playback, and DXGI Desktop Duplication.',
      specs: [
        ['CAPTURE FORMAT', 'YUY2 / NV12 / P010'],
        ['AUDIO SYNC', '-200 .. +500 ms'],
        ['AUTO-RECONNECT', 'Up to 5 Retries'],
      ],
    },
    preprocess: {
      title: '02 · Chroma & Denoise — Catmull-Rom + Sobel NR',
      desc: 'Catmull-Rom 4:2:2 / 4:2:0 chroma upsampling preserves crisp edges before scaling, followed by Sobel edge-preserving motion-adaptive temporal noise reduction (≥ 30% NR with ≤ 5% edge sharpness loss).',
      specs: [
        ['CHROMA FILTER', 'Catmull-Rom 4:2:2/4:2:0'],
        ['TEMPORAL NR', '≥ 30% Noise Reduction'],
        ['EDGE PRESERVATION', '≤ 5% Sharpness Loss'],
      ],
    },
    fsr: {
      title: '03 · FidelityFX FSR — Official ffx-api DX12 Upscaler',
      desc: 'Runs amd_fidelityfx_upscaler_dx12.dll (FSR 4.1.2 ML / FSR 3.1.6 default) in Balanced or Basic mode, scaling cleanly to Auto, 2K, 4K, 5K, or 8K with post-SR Adaptive Sharpening.',
      specs: [
        ['UPSCALER DLL', 'FSR 4.1.2 ML / 3.1.6'],
        ['TARGET OUTPUTS', 'Auto / 2K / 4K / 5K / 8K'],
        ['POST-SR PASS', 'Adaptive Sharpening'],
      ],
    },
    colour: {
      title: '04 · Colour Pipeline — Custom Presets, Curves & 3D LUTs',
      desc: 'Full RGB Range (Auto / Full / Limited), YUV Matrix (Auto / BT.709 / BT.2020 / BT.601), SDR Output Curve, custom user colour presets (Save / Rename / Import / Export), and 33³ .cube LUTs.',
      specs: [
        ['LUT PRECISION', '33³ .cube (≤ 1 LSB)'],
        ['LUT PASS COST', '0.062 ms @ 1080p'],
        ['COLOUR PRESETS', 'Custom Save / Import / Export'],
      ],
    },
    fg: {
      title: '05 · 2× Frame Generation — FSR 4 ML & AMD FRC',
      desc: 'Hardware-verified 2× interpolation via FSR 4 ML (0.74 ms Optical Flow), FSR 3.1, or AMD FRC with 30-in-60 duplicate frame removal, VRR-aware pacing, and 114–117 FPS 1% lows.',
      specs: [
        ['BACKENDS', 'FSR 4 ML / FSR 3.1 / AMD FRC'],
        ['OPTICAL FLOW', '0.74 ms @ 1080p (RX 9070 XT)'],
        ['CADENCE LOCK', '30-in-60 Dedup + VRR Pacing'],
      ],
    },
    swapchain: {
      title: '06 · Native D3D12 Swapchain — OBS Clean Output & Low Latency',
      desc: 'Physical HWND client-rect synchronization, fullscreen OBS Game Capture compatibility, optional Clean Stream Output zero-overlay window, MMCSS scheduling, and ADLX Anti-Lag.',
      specs: [
        ['OBS COMPATIBILITY', 'Fullscreen + Clean Capture Window'],
        ['LATENCY TUNING', 'MMCSS + ADLX Anti-Lag'],
        ['RECORD / UPDATE', 'F8 AMF · Ed25519 Auto-Updater'],
      ],
    },
  };

  const stageTitle = document.getElementById('stageTitle');
  const stageDesc = document.getElementById('stageDesc');
  const stageSpecs = document.getElementById('stageSpecs');
  const pipelineNodes = document.querySelectorAll('.pipeline-node');

  pipelineNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const key = node.getAttribute('data-stage');
      const data = stages[key];
      if (!data) return;

      pipelineNodes.forEach((n) => {
        n.classList.remove('active');
        n.setAttribute('aria-selected', 'false');
      });
      node.classList.add('active');
      node.setAttribute('aria-selected', 'true');

      stageTitle.textContent = data.title;
      stageDesc.textContent = data.desc;
      stageSpecs.innerHTML = data.specs
        .map(([label, val]) => `<div class="spec-item"><span>${label}</span><strong>${val}</strong></div>`)
        .join('');
    });
  });

  // --- Command Palette (Ctrl+K) & Keyboard Shortcuts ---
  const cmdModal = document.getElementById('cmdModal');
  const cmdPaletteBtn = document.getElementById('cmdPaletteBtn');
  const cmdClose = document.getElementById('cmdClose');
  const cmdInput = document.getElementById('cmdInput');
  const cmdItems = Array.from(document.querySelectorAll('#cmdList li'));

  function openCmdPalette() {
    cmdModal.hidden = false;
    cmdInput.value = '';
    filterCmds('');
    cmdInput.focus();
  }

  function closeCmdPalette() {
    cmdModal.hidden = true;
  }

  function filterCmds(query) {
    const q = query.trim().toLowerCase();
    cmdItems.forEach((li) => {
      const text = li.textContent.toLowerCase();
      li.hidden = q.length > 0 && !text.includes(q);
    });
  }

  cmdPaletteBtn.addEventListener('click', openCmdPalette);
  cmdClose.addEventListener('click', closeCmdPalette);
  cmdModal.addEventListener('click', (e) => {
    if (e.target === cmdModal) closeCmdPalette();
  });
  cmdInput.addEventListener('input', () => filterCmds(cmdInput.value));

  cmdItems.forEach((li) => {
    li.querySelector('button').addEventListener('click', () => {
      const action = li.getAttribute('data-action');
      if (action === 'theme') toggleTheme();
      if (action === 'peek') {
        setPeek(true);
        setTimeout(() => setPeek(false), 1200);
      }
      if (action === 'goto') {
        const target = document.querySelector(li.getAttribute('data-target'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }
      closeCmdPalette();
    });
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal.hidden) openCmdPalette();
      else closeCmdPalette();
    } else if (e.key === 'Escape' && !cmdModal.hidden) {
      closeCmdPalette();
    } else if (e.key.toLowerCase() === 'b' && cmdModal.hidden && document.activeElement.tagName !== 'INPUT') {
      if (!isPeekingRaw) setPeek(true);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key.toLowerCase() === 'b' && isPeekingRaw) {
      setPeek(false);
    }
  });

  // --- Real Capture Showcase & Full-Resolution Lightbox ---
  const showcaseTabs = document.querySelectorAll('.showcase-tab');
  const videoWrap = document.getElementById('showcaseVideoWrap');
  const imageWrap = document.getElementById('showcaseImageWrap');
  const demoVideo = document.getElementById('demoVideo');
  const studioScreenshot = document.getElementById('studioScreenshot');
  const mediaMetaLabel = document.getElementById('mediaMetaLabel');
  const lightboxBtn = document.getElementById('lightboxBtn');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxRes = document.getElementById('lightboxRes');

  function updateMediaMeta(mode) {
    if (mode === 'video') {
      const res = demoVideo.videoWidth ? `${demoVideo.videoWidth}×${demoVideo.videoHeight}` : 'Native Resolution';
      mediaMetaLabel.textContent = `${res} · Live Recording (Uncompressed Source)`;
      lightboxBtn.hidden = true;
    } else {
      const res = studioScreenshot.naturalWidth ? `${studioScreenshot.naturalWidth}×${studioScreenshot.naturalHeight}` : 'Native Resolution';
      mediaMetaLabel.textContent = `${res} · Studio Screenshot (1:1 Inspectable)`;
      lightboxRes.textContent = `Native ${res}`;
      lightboxBtn.hidden = false;
    }
  }

  showcaseTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-media');
      showcaseTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      if (mode === 'video') {
        videoWrap.hidden = false;
        imageWrap.hidden = true;
      } else {
        demoVideo.pause();
        videoWrap.hidden = true;
        imageWrap.hidden = false;
      }
      updateMediaMeta(mode);
    });
  });

  demoVideo.addEventListener('loadedmetadata', () => updateMediaMeta('video'));
  studioScreenshot.addEventListener('load', () => {
    if (!imageWrap.hidden) updateMediaMeta('screenshot');
  });

  function openLightbox() {
    updateMediaMeta('screenshot');
    lightboxModal.hidden = false;
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightboxModal.hidden = true;
  }

  lightboxBtn.addEventListener('click', openLightbox);
  studioScreenshot.addEventListener('click', openLightbox);
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightboxModal.hidden) closeLightbox();
  });
})();
