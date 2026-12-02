// Portfolio interactive controller
function initPortfolio() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = () =>
    window.matchMedia('(hover: none), (pointer: coarse)').matches || window.innerWidth < 640;

  // Theme switcher & GPU-composited particle burst
  const themeToggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }

  const darkIcons = [
    `<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:100%;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:100%;"><path d="M2 9c2-2 4-1 6-3 1 2 2 2 4 0 2 2 3 2 4 0 2 2 4 1 6 3 0 3-3 6-10 6S2 12 2 9z"/></svg>`,
    `<svg viewBox="0 0 24 24" style="width:100%;height:100%;"><circle cx="12" cy="12" r="6" fill="currentColor"/><ellipse cx="12" cy="12" rx="9" ry="2" fill="none" stroke="currentColor" stroke-width="1.5" transform="rotate(-15 12 12)"/></svg>`
  ];

  const lightIcons = [
    `<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:100%;"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:100%;"><path d="M12 13c1.5-2.5 4.5-4.5 9.5-4.5-4.5 1-7 3.5-9.5 7.5-2.5-4-5-6.5-9.5-7.5 5 0 8 2 9.5 4.5z"/></svg>`
  ];

  const darkColors = ['#fbbf24', '#f59e0b', '#a78bfa', '#c084fc', '#38bdf8', '#22d3ee', '#fb7185'];
  const lightColors = ['#93c5fd', '#60a5fa', '#94a3b8', '#cbd5e1', '#fdba74', '#f97316'];

  const createParticleBurst = (isLight) => {
    if (!themeToggleBtn || prefersReducedMotion) return;
    const rect = themeToggleBtn.getBoundingClientRect();
    const startX = rect.left + rect.width / 2;
    const startY = rect.top + rect.height / 2;
    const count = 18;
    const icons = isLight ? lightIcons : darkIcons;
    const colors = isLight ? lightColors : darkColors;

    const fragment = document.createDocumentFragment();
    const specs = [];
    let maxDuration = 0;

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.className = 'theme-particle';
      particle.innerHTML = icons[Math.floor(Math.random() * icons.length)];
      particle.style.color = colors[Math.floor(Math.random() * colors.length)];

      const size = Math.floor(16 + Math.random() * 16);
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.position = 'fixed';
      particle.style.left = `${startX - size / 2}px`;
      particle.style.top = `${startY - size / 2}px`;
      particle.style.pointerEvents = 'none';
      particle.style.zIndex = '9999';
      particle.style.opacity = '1';
      particle.style.willChange = 'transform, opacity';

      const angle = (45 + (Math.random() - 0.5) * 70) * (Math.PI / 180);
      const distance = 80 + Math.random() * 180;
      const targetX = Math.cos(angle) * distance;
      const targetY = Math.sin(angle) * distance;
      const rotation = (Math.random() - 0.5) * 720;
      const duration = 0.8 + Math.random() * 0.7;
      if (duration > maxDuration) maxDuration = duration;

      particle.style.transition = `transform ${duration}s cubic-bezier(0.1, 0.8, 0.3, 1), opacity ${duration}s cubic-bezier(0.5, 0, 0.7, 1)`;
      fragment.appendChild(particle);
      specs.push({ particle, targetX, targetY, rotation });
    }

    document.body.appendChild(fragment);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        for (const item of specs) {
          item.particle.style.transform = `translate3d(${item.targetX.toFixed(1)}px, ${item.targetY.toFixed(1)}px, 0) rotate(${item.rotation.toFixed(1)}deg)`;
          item.particle.style.opacity = '0';
        }
      });
    });

    setTimeout(() => {
      for (const item of specs) {
        item.particle.remove();
      }
    }, Math.ceil(maxDuration * 1000) + 60);
  };

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      localStorage.setItem('theme', isLight ? 'light' : 'dark');
      createParticleBurst(isLight);
    });
  }

  // Lazy modal image hydration
  const hydrateModal = (modal) => {
    if (!modal || modal.dataset.hydrated === '1') return;
    modal.dataset.hydrated = '1';
    const deferredImgs = modal.querySelectorAll('img[data-src]');
    deferredImgs.forEach((img) => {
      const src = img.getAttribute('data-src');
      if (src) {
        img.setAttribute('src', src);
        img.removeAttribute('data-src');
      }
    });
  };

  // App icon hover clamping, touch toggle, and About Me video lifecycle
  const appIcons = Array.from(document.querySelectorAll('.app-icon'));
  const aboutIcon = document.querySelector('.icon-firmware');
  const aboutVideo = document.querySelector('.about-me-video-sticker');
  const fretModal = document.getElementById('fret-modal');
  const kyotoModal = document.getElementById('kyoto-modal');
  const zaioModal = document.getElementById('zaio-modal');
  let aboutVideoTimer = null;

  const syncAboutVideo = (shouldPlay) => {
    if (!aboutVideo) return;
    if (aboutVideoTimer) {
      clearTimeout(aboutVideoTimer);
      aboutVideoTimer = null;
    }
    if (shouldPlay) {
      aboutVideoTimer = setTimeout(() => {
        aboutVideoTimer = null;
        if (aboutIcon && (aboutIcon.matches(':hover') || aboutIcon.classList.contains('is-active'))) {
          aboutVideo.play().catch(() => {});
        }
      }, 180);
    } else {
      aboutVideo.pause();
    }
  };

  const updateHoverShift = (icon) => {
    const hoverInfo = icon.querySelector('.hover-info');
    if (!hoverInfo) return;
    if (window.innerWidth >= 640) {
      icon.style.removeProperty('--hover-shift-x');
      return;
    }
    const iconRect = icon.getBoundingClientRect();
    const iconCenter = iconRect.left + iconRect.width / 2;
    const expectedWidth = (hoverInfo.offsetWidth || 296) * 1.08;
    const margin = 16;
    const minCenter = margin + expectedWidth / 2;
    const maxCenter = window.innerWidth - margin - expectedWidth / 2;
    const clampedCenter =
      minCenter <= maxCenter
        ? Math.max(minCenter, Math.min(maxCenter, iconCenter))
        : window.innerWidth / 2;
    const shiftPx = (clampedCenter - iconCenter) / 1.08;
    icon.style.setProperty('--hover-shift-x', `${shiftPx.toFixed(1)}px`);
  };

  const clearActiveIcon = (exceptIcon = null) => {
    for (const ic of appIcons) {
      if (ic !== exceptIcon) {
        ic.classList.remove('is-active');
      }
    }
    syncAboutVideo(Boolean(aboutIcon && aboutIcon.classList.contains('is-active')));
  };

  const hydrateForTrigger = (triggerEl, modal) => {
    if (!triggerEl || !modal) return;
    const hydrate = () => hydrateModal(modal);
    triggerEl.addEventListener('mouseenter', hydrate, { once: true });
    triggerEl.addEventListener('focus', hydrate, { once: true });
    triggerEl.addEventListener('touchstart', hydrate, { passive: true, once: true });
  };
  hydrateForTrigger(document.getElementById('fret-trigger'), fretModal);
  hydrateForTrigger(document.getElementById('kyoto-trigger'), kyotoModal);
  hydrateForTrigger(document.getElementById('zaio-trigger'), zaioModal);

  appIcons.forEach((icon) => {
    updateHoverShift(icon);

    icon.addEventListener('mouseenter', () => {
      updateHoverShift(icon);
      if (icon === aboutIcon) syncAboutVideo(true);
    });

    icon.addEventListener('mouseleave', () => {
      if (icon === aboutIcon && !icon.classList.contains('is-active')) {
        syncAboutVideo(false);
      }
    });

    icon.addEventListener('click', (e) => {
      if (e.target.closest('a.hover-button')) return;
      if (!isTouchDevice()) return;

      const willActivate = !icon.classList.contains('is-active');
      clearActiveIcon(willActivate ? icon : null);
      if (willActivate) {
        updateHoverShift(icon);
        icon.classList.add('is-active');
      } else {
        icon.classList.remove('is-active');
      }
      syncAboutVideo(Boolean(aboutIcon && aboutIcon.classList.contains('is-active')));
    });
  });

  // Expanding footer touch support
  const expandingFooter = document.querySelector('.expanding-footer');
  if (expandingFooter) {
    expandingFooter.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      if (isTouchDevice()) {
        expandingFooter.classList.toggle('is-expanded');
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.app-icon')) {
      clearActiveIcon();
    }
    if (expandingFooter && !e.target.closest('.expanding-footer')) {
      expandingFooter.classList.remove('is-expanded');
    }
  });

  window.addEventListener(
    'resize',
    () => {
      appIcons.forEach(updateHoverShift);
    },
    { passive: true }
  );

  // Gallery scroll progress sync + desktop wheel & drag support
  const gallerySyncUpdaters = new Map();
  document.querySelectorAll('.gallery-scroll').forEach((gallery) => {
    const container = gallery.closest('.showcase-container');
    const bar = container ? container.querySelector('.gallery-progress-bar') : null;

    gallery.querySelectorAll('img').forEach((img) => {
      img.draggable = false;
    });

    const updateProgress = () => {
      if (!bar || !bar.parentElement) return;
      const maxScroll = gallery.scrollWidth - gallery.clientWidth;
      const trackWidth = bar.parentElement.clientWidth;
      const barWidth = bar.offsetWidth;
      const maxTravel = Math.max(0, trackWidth - barWidth);
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, gallery.scrollLeft / maxScroll)) : 0;
      bar.style.transform = `translate3d(${(ratio * maxTravel).toFixed(1)}px, 0, 0)`;
    };

    const modal = gallery.closest('.project-modal');
    if (modal) {
      gallerySyncUpdaters.set(modal, updateProgress);
    }

    gallery.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();

    gallery.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && gallery.scrollWidth > gallery.clientWidth) {
          const atStart = gallery.scrollLeft <= 0 && e.deltaY < 0;
          const atEnd =
            gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 1 && e.deltaY > 0;
          if (!atStart && !atEnd) {
            e.preventDefault();
            gallery.scrollLeft += e.deltaY;
          }
        }
      },
      { passive: false }
    );

    let isDragging = false;
    let dragStartX = 0;
    let scrollStart = 0;
    let dragMoved = false;

    gallery.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      scrollStart = gallery.scrollLeft;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const delta = e.clientX - dragStartX;
      if (Math.abs(delta) > 4) dragMoved = true;
      gallery.scrollLeft = scrollStart - delta;
    });

    const stopDrag = () => {
      isDragging = false;
    };
    window.addEventListener('mouseup', stopDrag);
    gallery.addEventListener('click', (e) => {
      if (dragMoved) {
        e.preventDefault();
        dragMoved = false;
      }
    });
  });

  // Modal setup helper (hydrates images immediately, delays video playback until slide-up settles)
  const closeModal = (modal) => {
    if (!modal) return;
    if (modal._playTimer) {
      clearTimeout(modal._playTimer);
      modal._playTimer = null;
    }
    modal.classList.remove('active');
    document.body.style.overflow = '';
    const modalVideo = modal.querySelector('video');
    if (modalVideo) {
      modalVideo.pause();
    }
  };

  const setupModal = (triggerId, modalId, closeId) => {
    const trigger = document.getElementById(triggerId);
    const modal = document.getElementById(modalId);
    const closeBtn = document.getElementById(closeId);

    if (trigger && modal) {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        clearActiveIcon();
        hydrateModal(modal);
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        const updater = gallerySyncUpdaters.get(modal);
        if (updater) requestAnimationFrame(updater);

        if (modal._playTimer) {
          clearTimeout(modal._playTimer);
          modal._playTimer = null;
        }
        const modalVideo = modal.querySelector('video');
        if (modalVideo) {
          const delay = prefersReducedMotion ? 0 : 420;
          modal._playTimer = setTimeout(() => {
            modal._playTimer = null;
            if (modal.classList.contains('active')) {
              modalVideo.play().catch(() => {});
            }
          }, delay);
        }
      });
    }

    if (closeBtn && modal) {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal(modal);
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeModal(modal);
        }
      });
    }
  };

  setupModal('fret-trigger', 'fret-modal', 'fret-modal-close');
  setupModal('kyoto-trigger', 'kyoto-modal', 'kyoto-modal-close');
  setupModal('zaio-trigger', 'zaio-modal', 'zaio-modal-close');

  // Escape key closes active modal, active touch icon card, or expanded footer
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.project-modal.active');
      if (activeModal) {
        closeModal(activeModal);
        return;
      }
      clearActiveIcon();
      if (expandingFooter) expandingFooter.classList.remove('is-expanded');
    }
  });

  // Idle background pre-hydration of modals (delayed 2.5s after window load)
  if (fretModal || kyotoModal || zaioModal) {
    window.addEventListener(
      'load',
      () => {
        setTimeout(() => {
          const runIdle = () => {
            hydrateModal(fretModal);
            hydrateModal(kyotoModal);
            hydrateModal(zaioModal);
          };
          if ('requestIdleCallback' in window) {
            window.requestIdleCallback(runIdle, { timeout: 2000 });
          } else {
            runIdle();
          }
        }, 2500);
      },
      { once: true }
    );
  }

  // Pre-load local Ryzes font cleanly without blocking on Google Fonts
  if (document.fonts) {
    document.fonts.load("2.2rem 'Ryzes'").catch(() => {});
  }

  // Running character and typewriter setup
  const charCanvas = document.getElementById('character-canvas');
  const charArea = document.getElementById('character-area');
  const typingTextEl = document.getElementById('typing-text');

  if (charCanvas && charArea && typingTextEl) {
    const textToType =
      typingTextEl.getAttribute('data-text') ||
      typingTextEl.textContent.trim() ||
      'Welcome to my Digital Workspace';
    typingTextEl.textContent = '';

    charCanvas.width = 480;
    charCanvas.height = 270;

    let drawFrame = null;
    let clearCanvas = null;
    let lastRenderedTime = -1;

    // WebGL GPU-accelerated premultiplied chroma-key shader
    let gl = null;
    try {
      const ctxOpts = {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power'
      };
      gl = charCanvas.getContext('webgl', ctxOpts) || charCanvas.getContext('experimental-webgl', ctxOpts);
    } catch (e) {
      gl = null;
    }

    let video = document.getElementById('character-video');
    if (!video) {
      video = document.createElement('video');
      video.id = 'character-video';
      video.src = 'assests/running.mp4';
      video.className = 'character-source-video';
      charArea.insertBefore(video, charCanvas);
    }
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('preload', 'auto');

    if (gl) {
      const vsSource = `
        attribute vec2 a_pos;
        varying vec2 v_tex;
        void main() {
          gl_Position = vec4(a_pos, 0.0, 1.0);
          v_tex = vec2((a_pos.x + 1.0) * 0.5, 1.0 - (a_pos.y + 1.0) * 0.5);
        }
      `;
      const fsSource = `
        precision mediump float;
        uniform sampler2D u_tex;
        varying vec2 v_tex;
        void main() {
          float yTop = clamp(v_tex.y * 0.5, 0.0018, 0.4982);
          float yBot = clamp(0.5 + v_tex.y * 0.5, 0.5018, 0.9982);
          vec3 rgb = texture2D(u_tex, vec2(v_tex.x, yTop)).rgb;
          float a = texture2D(u_tex, vec2(v_tex.x, yBot)).r;
          float alpha = smoothstep(0.06, 0.94, a);
          gl_FragColor = vec4(rgb * alpha, alpha);
        }
      `;

      const createShader = (glCtx, type, source) => {
        const shader = glCtx.createShader(type);
        glCtx.shaderSource(shader, source);
        glCtx.compileShader(shader);
        if (!glCtx.getShaderParameter(shader, glCtx.COMPILE_STATUS)) {
          glCtx.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);

      if (vs && fs) {
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          const quadBuffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );

          const aPosLoc = gl.getAttribLocation(program, 'a_pos');
          gl.enableVertexAttribArray(aPosLoc);
          gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

          const texture = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

          gl.viewport(0, 0, charCanvas.width, charCanvas.height);
          gl.clearColor(0, 0, 0, 0);

          drawFrame = (force = false) => {
            if (video.readyState < 2) return;
            const t = video.currentTime;
            if (!force && t === lastRenderedTime) return;
            lastRenderedTime = t;
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          };

          clearCanvas = () => {
            lastRenderedTime = -1;
            gl.clear(gl.COLOR_BUFFER_BIT);
          };
        }
      }
    }

    // 2D Canvas fallback for stacked RGB + alpha matte video
    if (!drawFrame) {
      const ctx2d = charCanvas.getContext('2d', { willReadFrequently: true });
      const offCanvas = document.createElement('canvas');
      offCanvas.width = charCanvas.width;
      offCanvas.height = charCanvas.height * 2;
      const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
      const alphaLut = new Uint8Array(256);
      for (let i = 0; i < 256; i++) {
        const t = Math.max(0, Math.min(1, (i / 255 - 0.06) / 0.88));
        alphaLut[i] = Math.round(t * t * (3 - 2 * t) * 255);
      }

      drawFrame = (force = false) => {
        if (video.readyState < 2) return;
        const t = video.currentTime;
        if (!force && t === lastRenderedTime) return;
        lastRenderedTime = t;
        const w = charCanvas.width;
        const h = charCanvas.height;
        offCtx.drawImage(video, 0, 0, w, h * 2);
        const rgbData = offCtx.getImageData(0, 0, w, h);
        const alphaData = offCtx.getImageData(0, h, w, h);
        const rgb = rgbData.data;
        const alp = alphaData.data;
        for (let i = 0, len = rgb.length; i < len; i += 4) {
          rgb[i + 3] = alphaLut[alp[i]];
        }
        ctx2d.putImageData(rgbData, 0, 0);
      };
      clearCanvas = () => {
        lastRenderedTime = -1;
        ctx2d.clearRect(0, 0, charCanvas.width, charCanvas.height);
      };
    }

    const easeOutCubic = (t) => {
      const inv = 1 - t;
      return 1 - inv * inv * inv;
    };

    const syncCharacterPosition = (timeSec) => {
      const w = window.innerWidth;
      const startX = -(w * 0.5 + 200);
      const midX = -(w * 0.15);
      const endX = -12;
      let x;
      if (timeSec <= 0) {
        x = startX;
      } else if (timeSec < 1.0) {
        x = startX + (midX - startX) * easeOutCubic(timeSec / 1.0);
      } else if (timeSec < 3.5) {
        x = midX + (endX - midX) * easeOutCubic((timeSec - 1.0) / 2.5);
      } else {
        x = endX;
      }
      charArea.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    };

    let typingStarted = false;
    let typingRunId = 0;
    let typeRafId = null;
    let isLooping = false;
    let isAnimationComplete = false;
    let autoplayBlocked = false;
    let isSeatedFallback = false;
    let rafId = null;
    let rvfcId = null;

    const cancelTypewriter = () => {
      typingRunId++;
      if (typeRafId !== null) {
        cancelAnimationFrame(typeRafId);
        typeRafId = null;
      }
    };

    async function startTypewriter() {
      if (typingStarted) return;
      typingStarted = true;
      const runId = ++typingRunId;

      if (document.fonts) {
        try {
          await Promise.race([
            document.fonts.load("2.2rem 'Ryzes'"),
            new Promise((resolve) => setTimeout(resolve, 600))
          ]);
        } catch (e) {
          // Proceed with fallback or loaded metrics
        }
      }
      if (runId !== typingRunId) return;

      let charIndex = 0;
      let lastStep = performance.now();
      const charDelay = 65;
      typingTextEl.textContent = '';

      function stepType(now) {
        if (runId !== typingRunId) return;
        while (charIndex < textToType.length && now - lastStep >= charDelay) {
          typingTextEl.textContent += textToType.charAt(charIndex);
          charIndex++;
          lastStep += charDelay;
        }
        if (charIndex < textToType.length) {
          typeRafId = requestAnimationFrame(stepType);
        } else {
          typeRafId = null;
          isAnimationComplete = true;
          charArea.classList.add('complete');
        }
      }
      typeRafId = requestAnimationFrame(stepType);
    }

    const cancelLoop = () => {
      isLooping = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (rvfcId !== null && 'cancelVideoFrameCallback' in video) {
        video.cancelVideoFrameCallback(rvfcId);
        rvfcId = null;
      }
    };

    const scheduleFrameSync = () => {
      if (!isLooping || video.ended || video.paused || document.hidden) {
        isLooping = false;
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(onAnimFrame);
      }
      if ('requestVideoFrameCallback' in video && rvfcId === null) {
        rvfcId = video.requestVideoFrameCallback(onVideoFrame);
      }
    };

    function processFrame() {
      if (video.ended) {
        syncCharacterPosition(video.duration || 9.0);
        drawFrame(true);
        if (!typingStarted) startTypewriter();
        cancelLoop();
        return;
      }

      if (video.seeking) {
        if (!isSeatedFallback) {
          clearCanvas();
        }
      } else if (video.readyState < 2) {
        // Hold last decoded frame during brief network buffering to prevent flicker
      } else {
        if (!isSeatedFallback) {
          syncCharacterPosition(video.currentTime);
        }
        drawFrame(false);

        if (video.currentTime >= 8.2 && !typingStarted) {
          startTypewriter();
        }
      }
    }

    function onAnimFrame() {
      rafId = null;
      if (!isLooping) return;
      processFrame();
      scheduleFrameSync();
    }

    function onVideoFrame() {
      rvfcId = null;
      if (!isLooping) return;
      processFrame();
      scheduleFrameSync();
    }

    function startLoop() {
      if (isLooping || video.paused || video.ended || prefersReducedMotion) return;
      isLooping = true;
      scheduleFrameSync();
    }

    const seekSeatedFrame = () => {
      isSeatedFallback = true;
      syncCharacterPosition(7.5);
      const doSeek = () => {
        if (!isSeatedFallback) return;
        video.currentTime = 7.5;
      };
      if (video.readyState >= 1) {
        doSeek();
      } else {
        video.addEventListener('loadedmetadata', doSeek, { once: true });
      }
    };

    video.addEventListener('seeked', () => {
      if (isSeatedFallback || prefersReducedMotion) {
        drawFrame(true);
      }
    });

    video.addEventListener('loadeddata', () => {
      if (isSeatedFallback || prefersReducedMotion) {
        drawFrame(true);
      }
    });

    if (prefersReducedMotion) {
      typingTextEl.textContent = textToType;
      typingStarted = true;
      isAnimationComplete = true;
      charArea.classList.add('complete');
      seekSeatedFrame();
    } else {
      // Buffering stall safety: reveal heading if network is slow, without sliding a blank canvas
      const stallTimer = setTimeout(() => {
        if (video.readyState < 2 && !typingStarted) {
          startTypewriter();
        }
      }, 4500);

      video.addEventListener('playing', () => {
        clearTimeout(stallTimer);
        if (!autoplayBlocked && isSeatedFallback && video.currentTime < 1.0) {
          isSeatedFallback = false;
        }
        startLoop();
      });

      video.addEventListener('play', () => {
        startLoop();
      });

      video.addEventListener('ended', () => {
        processFrame();
      });

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !video.paused && !video.ended && !isLooping) {
          startLoop();
        }
      });

      window.addEventListener(
        'resize',
        () => {
          if (isSeatedFallback) {
            syncCharacterPosition(7.5);
          } else if (video.readyState >= 2) {
            syncCharacterPosition(video.currentTime);
          }
        },
        { passive: true }
      );

      syncCharacterPosition(0);

      // Click/tap character to replay sequence
      charArea.addEventListener('click', () => {
        if (!isAnimationComplete && !autoplayBlocked) return;
        clearTimeout(stallTimer);
        cancelLoop();
        cancelTypewriter();

        autoplayBlocked = false;
        isSeatedFallback = false;
        isAnimationComplete = false;
        typingStarted = false;
        charArea.classList.remove('complete');
        typingTextEl.textContent = '';

        clearCanvas();
        syncCharacterPosition(0);
        video.currentTime = 0;
        video
          .play()
          .then(startLoop)
          .catch(() => {
            autoplayBlocked = true;
            seekSeatedFrame();
            startTypewriter();
          });
      });

      // Kick off autoplay
      video
        .play()
        .then(() => {
          clearTimeout(stallTimer);
          startLoop();
        })
        .catch(() => {
          clearTimeout(stallTimer);
          autoplayBlocked = true;
          seekSeatedFrame();
          startTypewriter();
          charArea.classList.add('complete');
        });
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}
