/**
 * VIKRAM.DEV — Personal Introduction Video Controller (About Section Integration)
 * 
 * Manages stateful activation of the digital twin introduction video player:
 * - Direct local HTML5 <video> playback from /assets/vikram-twin.mp4 for 0ms instant start
 * - Seamless crossfade between workspace photography and video
 * - Synchronized with both the on-card "MEET MY DIGITAL TWIN" button and header speaker icon
 * - Auto-closes the exact millisecond video playback finishes
 * - Cleanly cuts off audio on close to eliminate background sound leakage
 */
import { soundEngine } from './audio-feedback.js';

class AboutVideoState {
  constructor() {
    this.isActive = false;
    this.isPlaying = false;
    this.isLoaded = false;
    this.videoEl = null;
    this.videoSrc = '/assets/vikram-twin.mp4';
    this.iframe = null;
    this.embedUrl = 'https://app.heygen.com/embeds/ef14b6707b8444708e95758417222c17';
    this.visualBox = null;
    this.videoContainer = null;
    this.videoFrameWrap = null;
    this.placeholder = null;
    this.playTrigger = null;
    this.closeBtn = null;
    this.toggleButtons = [];
    this.unloadTimeout = null;
    this.autoReturnTimer = null;
    this.videoStartTimeout = null;
    this.fallbackStartTimeout = null;
    this.videoDuration = 10200; // Fallback duration (~10.20s for vikram-twin.mp4)
  }

  init() {
    this.visualBox = document.getElementById('about-visual-box') || document.querySelector('.about-visual-box');
    this.videoContainer = document.getElementById('about-video-container');
    this.videoFrameWrap = document.getElementById('about-video-frame-wrap');
    this.placeholder = document.getElementById('about-video-placeholder');
    this.playTrigger = document.getElementById('about-video-play-btn');
    this.closeBtn = document.getElementById('about-video-close-btn');

    this.toggleButtons = Array.from(document.querySelectorAll('.audio-toggle-btn'));

    if (!this.visualBox || !this.videoContainer || !this.videoFrameWrap) return;

    // 1. Direct Play Trigger on the About workspace card
    if (this.playTrigger) {
      this.playTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggle();
      });
    }

    // 2. Navigation Header Speaker Button(s)
    this.toggleButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggle();
      });

      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggle();
        }
      });
    });

    // 3. Return to Photo button on the active video frame
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.deactivate();
      });
    }
  }

  toggle() {
    if (this.isActive) {
      this.deactivate();
    } else {
      this.activate();
    }
  }

  activate() {
    if (this.isActive) return;
    this.isActive = true;
    this.isPlaying = false;

    // Clear any pending timeouts
    this.clearAllTimers();

    // Play subtle audio click feedback
    try {
      soundEngine.playSuccess();
    } catch (_) {}

    // 1. Activate Visual Box & Video Container
    this.visualBox.classList.add('video-active');
    this.videoContainer.setAttribute('aria-hidden', 'false');

    // 2. Display the Loading Placeholder immediately
    if (this.placeholder) {
      this.placeholder.classList.add('is-visible');
    }

    // 3. Update Trigger Button on top of card to Connecting state
    if (this.playTrigger) {
      this.playTrigger.classList.add('active');
      const badge = this.playTrigger.querySelector('.play-btn-badge span:last-child');
      if (badge) badge.textContent = 'CONNECTING...';
      const meta = this.playTrigger.querySelector('.play-btn-meta');
      if (meta) meta.textContent = 'Connecting Digital Twin stream...';
    }

    // 4. Update Header Speaker Icon state
    this.toggleButtons.forEach((btn) => {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      btn.setAttribute('title', 'Return to Photo / Close Video');
      btn.setAttribute('aria-label', 'Return to Photo / Close Video');
    });

    // 5. If user activated via header while away from About section, scroll smoothly to it
    const rect = this.visualBox.getBoundingClientRect();
    const isVisibleInViewport = rect.top >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight);
    if (!isVisibleInViewport) {
      const aboutSec = document.getElementById('about');
      if (aboutSec) {
        aboutSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    // 6. Play native HTML5 video directly for instant 0ms start
    if (this.videoSrc) {
      if (!this.videoEl) {
        this.videoEl = document.createElement('video');
        this.videoEl.src = this.videoSrc;
        this.videoEl.playsInline = true;
        this.videoEl.preload = 'auto';
        this.videoEl.setAttribute('playsinline', '');
        this.videoEl.setAttribute('webkit-playsinline', '');
        this.videoEl.style.width = '100%';
        this.videoEl.style.height = '100%';
        this.videoEl.style.objectFit = 'cover';

        this.videoEl.addEventListener('playing', () => {
          this.startVideoPlayback();
        });

        this.videoEl.addEventListener('ended', () => {
          this.deactivate();
        });

        this.videoEl.addEventListener('error', () => {
          console.warn('[AboutVideo] Native video failed to load, falling back to iframe');
          this.loadIframeFallback();
        });

        this.videoFrameWrap.appendChild(this.videoEl);
      }

      this.videoEl.muted = false;
      this.videoEl.currentTime = 0;
      const playPromise = this.videoEl.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('[AboutVideo] Video autoplay blocked, retrying muted:', err);
          this.videoEl.muted = true;
          this.videoEl.play();
        });
      }
    } else {
      this.loadIframeFallback();
    }

    // Safety fallback timer
    this.fallbackStartTimeout = setTimeout(() => {
      if (this.isActive && !this.isPlaying) {
        this.startVideoPlayback();
      }
    }, 2500);
  }

  loadIframeFallback() {
    const playerSrc = `${this.embedUrl}?autoplay=1&muted=0`;
    if (!this.iframe) {
      this.iframe = document.createElement('iframe');
      this.iframe.width = '560';
      this.iframe.height = '315';
      this.iframe.title = 'Vikram - Personal Introduction';
      this.iframe.setAttribute('frameborder', '0');
      this.iframe.setAttribute('allow', 'autoplay *; encrypted-media *; fullscreen *; picture-in-picture *');
      this.iframe.setAttribute('allowfullscreen', 'true');
      this.iframe.setAttribute('loading', 'eager');

      this.iframe.addEventListener('load', () => {
        this.startVideoPlayback();
      });

      this.iframe.src = playerSrc;
      this.videoFrameWrap.appendChild(this.iframe);
      this.isLoaded = true;
    } else {
      this.iframe.src = playerSrc;
    }
  }

  startVideoPlayback() {
    if (!this.isActive) return;
    this.isPlaying = true;

    // Fade out placeholder to reveal live video
    if (this.placeholder) {
      this.placeholder.classList.remove('is-visible');
    }

    // Update Trigger Button on top of card to Playing state
    if (this.playTrigger) {
      const badge = this.playTrigger.querySelector('.play-btn-badge span:last-child');
      if (badge) badge.textContent = 'PLAYING';
      const meta = this.playTrigger.querySelector('.play-btn-meta');
      if (meta) meta.textContent = 'Playing • Click Photo to return';
    }

    // Fallback auto-return in case ended event does not fire
    if (this.autoReturnTimer) clearTimeout(this.autoReturnTimer);
    const runtimeMs = (this.videoEl && Number.isFinite(this.videoEl.duration) && this.videoEl.duration > 0)
      ? Math.ceil(this.videoEl.duration * 1000)
      : this.videoDuration;
    this.autoReturnTimer = setTimeout(() => {
      if (this.isActive) {
        this.deactivate();
      }
    }, runtimeMs + 1000);
  }

  clearAllTimers() {
    if (this.unloadTimeout) {
      clearTimeout(this.unloadTimeout);
      this.unloadTimeout = null;
    }
    if (this.autoReturnTimer) {
      clearTimeout(this.autoReturnTimer);
      this.autoReturnTimer = null;
    }
    if (this.videoStartTimeout) {
      clearTimeout(this.videoStartTimeout);
      this.videoStartTimeout = null;
    }
    if (this.fallbackStartTimeout) {
      clearTimeout(this.fallbackStartTimeout);
      this.fallbackStartTimeout = null;
    }
  }

  deactivate() {
    if (!this.isActive) return;
    this.isActive = false;
    this.isPlaying = false;

    // Clear all pending playback timers
    this.clearAllTimers();

    // Pause native video immediately to eliminate any sound leak
    if (this.videoEl) {
      try {
        this.videoEl.pause();
        this.videoEl.currentTime = 0;
      } catch (_) {}
    }

    // Crossfade back to workspace image
    this.visualBox.classList.remove('video-active');
    this.videoContainer.setAttribute('aria-hidden', 'true');

    // Hide loading placeholder
    if (this.placeholder) {
      this.placeholder.classList.remove('is-visible');
    }

    // Reset Trigger Button on top of card
    if (this.playTrigger) {
      this.playTrigger.classList.remove('active');
      const badge = this.playTrigger.querySelector('.play-btn-badge span:last-child');
      if (badge) badge.textContent = 'WATCH INTRO';
      const meta = this.playTrigger.querySelector('.play-btn-meta');
      if (meta) meta.textContent = 'Interactive Video Briefing';
    }

    // Reset Header Speaker Button
    this.toggleButtons.forEach((btn) => {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('title', 'Meet My Digital Twin (Interactive Briefing)');
      btn.setAttribute('aria-label', 'Meet My Digital Twin (Interactive Briefing)');
    });

    // Stop iframe audio after crossfade completes if iframe fallback was active
    this.unloadTimeout = setTimeout(() => {
      if (!this.isActive && this.iframe) {
        this.iframe.src = 'about:blank';
      }
    }, 400);
  }
}

export const aboutVideoState = new AboutVideoState();

export function initHeroVideo() {
  aboutVideoState.init();
}
