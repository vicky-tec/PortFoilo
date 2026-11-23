/**
 * Vicky's AI Music Studio — Turntable Vinyl Player Engine
 * Handles real HTML5 audio playback, vinyl rotation synchronization,
 * tonearm physics, progress seeking, volume, category filtering,
 * and collection interaction.
 */

(function () {
  'use strict';

  class MusicPlayerEngine {
    constructor() {
      this.tracks = window.VICKY_MUSIC_COLLECTION || [];
      this.currentTrackIndex = 0;
      this.isPlaying = false;
      this.isSeeking = false;
      this.currentCategory = 'all';
      this.previousVolume = 0.8;

      // Audio setup
      this.audio = new Audio();
      this.audio.preload = 'metadata';
      this.audio.volume = 0.8;

      // DOM Elements will be bound in init()
      this.dom = {};
    }

    init(mountSelector) {
      const container = typeof mountSelector === 'string'
        ? document.querySelector(mountSelector)
        : (mountSelector || document.querySelector('#ai-music-studio-mount'));
      if (!container) return;

      this.renderPlayer(container);
      this.bindDOMElements(container);
      this.attachEvents();
      const firstPlayableIndex = this.tracks.findIndex(track => Boolean(track.audio));
      if (firstPlayableIndex >= 0) {
        this.loadTrack(firstPlayableIndex, false); // Load first real track without autoplaying
      } else {
        this.renderEmptyState();
      }
      this.renderCollection();
    }

    renderPlayer(container) {
      container.innerHTML = `
        <div class="ai-music-studio-wrapper">
          <!-- Studio Header -->
          <header class="music-studio-header">
            <div class="music-badge-pill">
              <span class="pulse-dot"></span>
              Original AI Music Studio
            </div>
            <h2 class="music-studio-title">
              Vicky's AI Music Studio &mdash; <span class="highlight-orange">Vinyl Sessions</span>
            </h2>
            <p class="music-studio-subtitle">
              Original generative sounds, Indian regional folk fusions, Vedic cyber-chants, and cinematic scores.
              Crafted with algorithmic harmony and structured prompt engineering.
            </p>
          </header>

          <!-- Turntable Vinyl Record Player Chassis -->
          <div class="turntable-chassis" role="region" aria-label="Interactive Vinyl Music Player">
            
            <!-- Left: Turntable Deck & Vinyl Record -->
            <div class="turntable-deck">
              <div class="platter-rim"></div>

              <!-- Rotating Vinyl Record -->
              <div class="vinyl-record" id="vinylRecord" title="Click to Play/Pause">
                <div class="vinyl-sheen"></div>
                
                <!-- Center Album Label -->
                <div class="vinyl-label">
                  <div class="vinyl-label-art vinyl-label-placeholder" id="vinylLabelArt" aria-label="No album artwork selected"></div>
                  <div class="vinyl-spindle-hole"></div>
                </div>
              </div>

              <!-- Turntable Tonearm Assembly -->
              <div class="tonearm-assembly" id="turntableTonearm">
                <div class="tonearm-counterweight"></div>
                <div class="tonearm-pivot"></div>
                <div class="tonearm-rod">
                  <div class="tonearm-cartridge"></div>
                </div>
              </div>
            </div>

            <!-- Right: Track Metadata & Controls -->
            <div class="player-controls-panel">
              <div class="track-meta-badge-row">
                <span class="track-genre-pill" id="playerGenre">AI Originals</span>
                <div class="flex items-center gap-3">
                  <div class="player-equalizer-bars" id="playerEqualizer" aria-hidden="true">
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                  </div>
                  <span class="turntable-rpm-pill">33⅓ RPM STEREO</span>
                </div>
              </div>
              <div>
                <h3 class="player-track-title" id="playerTitle">No track selected</h3>
                <div class="player-artist-name" id="playerArtist">Vicky Raj &bull; AI Music</div>
              </div>

              <div class="player-description-box" id="playerDescription">Add a real audio file to start the AI music collection.</div>

              <div class="player-load-status" id="playerLoadStatus" role="status" aria-live="polite"></div>

              <!-- Progress Bar -->
              <div class="player-scrubber-group">
                <div class="player-progress-bar-container" id="progressBarContainer" role="slider" aria-label="Audio scrubber" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
                  <div class="player-progress-buffered" id="progressBuffered"></div>
                  <div class="player-progress-fill" id="progressFill"></div>
                  <div class="player-progress-thumb" id="progressThumb"></div>
                </div>
                <div class="player-time-display">
                  <span id="currentTimeDisplay">0:00</span>
                  <span id="totalDurationDisplay">2:40</span>
                </div>
              </div>

              <!-- Action Controls Row -->
              <div class="player-buttons-row">
                <!-- Transport buttons -->
                <div class="transport-controls">
                  <button class="btn-transport" id="btnPrevTrack" aria-label="Previous Track" title="Previous Track (Left Arrow)">
                    <i class="fas fa-backward-step"></i>
                  </button>

                  <button class="btn-play-pause-main" id="btnPlayPause" aria-label="Play or Pause" title="Play / Pause (Spacebar)">
                    <i class="fas fa-play" id="playPauseIcon"></i>
                  </button>

                  <button class="btn-transport" id="btnNextTrack" aria-label="Next Track" title="Next Track (Right Arrow)">
                    <i class="fas fa-forward-step"></i>
                  </button>
                </div>

                <!-- Volume Control -->
                <div class="volume-group">
                  <button class="volume-btn" id="btnVolumeMute" aria-label="Mute / Unmute" title="Toggle Mute">
                    <i class="fas fa-volume-high" id="volumeIcon"></i>
                  </button>
                  <input type="range" class="volume-slider" id="volumeSlider" min="0" max="1" step="0.02" value="0.8" aria-label="Volume level" />
                </div>
              </div>
            </div>

          </div>

          <!-- AI Music Collection Header & Filters -->
          <div class="music-collection-section">
            <nav class="music-category-nav" aria-label="Music Genre Categories">
              <button class="music-category-chip active" data-category="all">
                <i class="fas fa-compact-disc"></i> All Tracks
              </button>
              <button class="music-category-chip" data-category="ai-original">
                <i class="fas fa-wand-magic-sparkles"></i> AI Originals
              </button>
              <button class="music-category-chip" data-category="regional">
                <i class="fas fa-mountain-sun"></i> Bhojpuri &amp; Regional
              </button>
              <button class="music-category-chip" data-category="chhath">
                <i class="fas fa-sun"></i> Chhath Specials
              </button>
              <button class="music-category-chip" data-category="festival">
                <i class="fas fa-gifts"></i> Holi &amp; Festivals
              </button>
              <button class="music-category-chip" data-category="cinematic">
                <i class="fas fa-film"></i> Cinematic Scores
              </button>
              <button class="music-category-chip" data-category="experimental">
                <i class="fas fa-atom"></i> Experimental
              </button>
            </nav>

            <!-- Song Collection Grid -->
            <div class="music-collection-grid" id="musicCollectionGrid">
              <!-- Dynamically populated from data -->
            </div>
          </div>
        </div>
      `;
    }

    bindDOMElements(container) {
      this.dom = {
        container,
        vinylRecord: container.querySelector('#vinylRecord'),
        vinylLabelArt: container.querySelector('#vinylLabelArt'),
        tonearm: container.querySelector('#turntableTonearm'),
        genrePill: container.querySelector('#playerGenre'),
        title: container.querySelector('#playerTitle'),
        artist: container.querySelector('#playerArtist'),
        description: container.querySelector('#playerDescription'),
        loadStatus: container.querySelector('#playerLoadStatus'),
        equalizer: container.querySelector('#playerEqualizer'),
        progressBarContainer: container.querySelector('#progressBarContainer'),
        progressFill: container.querySelector('#progressFill'),
        progressBuffered: container.querySelector('#progressBuffered'),
        progressThumb: container.querySelector('#progressThumb'),
        currentTime: container.querySelector('#currentTimeDisplay'),
        totalDuration: container.querySelector('#totalDurationDisplay'),
        btnPrev: container.querySelector('#btnPrevTrack'),
        btnNext: container.querySelector('#btnNextTrack'),
        btnPlayPause: container.querySelector('#btnPlayPause'),
        playPauseIcon: container.querySelector('#playPauseIcon'),
        btnVolumeMute: container.querySelector('#btnVolumeMute'),
        volumeIcon: container.querySelector('#volumeIcon'),
        volumeSlider: container.querySelector('#volumeSlider'),
        collectionGrid: container.querySelector('#musicCollectionGrid'),
        categoryChips: container.querySelectorAll('.music-category-chip')
      };
    }

    renderEmptyState() {
      this.currentTrackIndex = -1;
      this.syncPlayState(false);

      if (this.dom.genrePill) this.dom.genrePill.textContent = 'AI Music';
      if (this.dom.title) this.dom.title.textContent = 'No track selected';
      if (this.dom.artist) this.dom.artist.textContent = 'Vicky Raj • AI Music';
      if (this.dom.description) this.dom.description.textContent = 'Add a real audio file to start the AI music collection.';
      if (this.dom.loadStatus) {
        this.dom.loadStatus.textContent = 'No playable tracks';
        this.dom.loadStatus.className = 'player-load-status is-coming-soon';
      }
      if (this.dom.totalDuration) this.dom.totalDuration.textContent = '--:--';
      if (this.dom.currentTime) this.dom.currentTime.textContent = '0:00';
      if (this.dom.btnPlayPause) this.dom.btnPlayPause.disabled = true;
      if (this.dom.btnPrev) this.dom.btnPrev.disabled = true;
      if (this.dom.btnNext) this.dom.btnNext.disabled = true;
      this.updateProgressBar(0);
    }

    attachEvents() {
      // Vinyl Record click toggle
      this.dom.vinylRecord.addEventListener('click', () => this.togglePlayPause());

      // Play/Pause button
      this.dom.btnPlayPause.addEventListener('click', () => this.togglePlayPause());

      // Next / Previous buttons
      this.dom.btnPrev.addEventListener('click', () => this.prevTrack());
      this.dom.btnNext.addEventListener('click', () => this.nextTrack());

      // Audio element listeners
      this.audio.addEventListener('timeupdate', () => this.onTimeUpdate());
      this.audio.addEventListener('loadedmetadata', () => this.onMetadataLoaded());
      this.audio.addEventListener('loadstart', () => {
        if (this.dom.loadStatus) {
          this.dom.loadStatus.textContent = 'Loading…';
          this.dom.loadStatus.className = 'player-load-status';
        }
      });
      this.audio.addEventListener('canplay', () => {
        if (this.dom.loadStatus) {
          this.dom.loadStatus.textContent = 'Ready';
          this.dom.loadStatus.className = 'player-load-status';
        }
      });
      this.audio.addEventListener('waiting', () => {
        if (this.dom.loadStatus) {
          this.dom.loadStatus.textContent = 'Buffering…';
          this.dom.loadStatus.className = 'player-load-status';
        }
      });
      this.audio.addEventListener('ended', () => this.onTrackEnded());
      this.audio.addEventListener('progress', () => this.onProgressBuffered());
      this.audio.addEventListener('error', (e) => this.onAudioError(e));
      this.audio.addEventListener('play', () => this.syncPlayState(true));
      this.audio.addEventListener('pause', () => this.syncPlayState(false));

      // Scrubber interaction (Click & Drag)
      this.initScrubber();

      // Volume slider & mute
      this.dom.volumeSlider.addEventListener('input', (e) => {
        this.setVolume(parseFloat(e.target.value));
      });

      this.dom.btnVolumeMute.addEventListener('click', () => {
        this.toggleMute();
      });

      // Category filters
      this.dom.categoryChips.forEach(chip => {
        chip.addEventListener('click', () => {
          this.dom.categoryChips.forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          this.currentCategory = chip.getAttribute('data-category');
          this.renderCollection();
        });
      });

      // Keyboard Controls (Accessibility)
      window.addEventListener('keydown', (e) => {
        // Only trigger if focus isn't in an input/textarea
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

        if (e.code === 'Space' && (this.dom.container.contains(document.activeElement) || this.isElementInViewport(this.dom.container))) {
          e.preventDefault();
          this.togglePlayPause();
        } else if (e.code === 'ArrowRight' && e.shiftKey) {
          e.preventDefault();
          this.nextTrack();
        } else if (e.code === 'ArrowLeft' && e.shiftKey) {
          e.preventDefault();
          this.prevTrack();
        }
      });
    }

    initScrubber() {
      const container = this.dom.progressBarContainer;

      const handleSeek = (clientX) => {
        const rect = container.getBoundingClientRect();
        const offsetX = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const pct = offsetX / rect.width;
        
        if (this.audio.duration && !isNaN(this.audio.duration)) {
          this.audio.currentTime = pct * this.audio.duration;
          this.updateProgressBar(pct * 100);
        }
      };

      container.addEventListener('click', (e) => handleSeek(e.clientX));

      // Drag support
      const onMouseMove = (e) => {
        if (!this.isSeeking) return;
        handleSeek(e.clientX);
      };

      const onMouseUp = () => {
        if (this.isSeeking) {
          this.isSeeking = false;
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
        }
      };

      container.addEventListener('mousedown', (e) => {
        this.isSeeking = true;
        handleSeek(e.clientX);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
      });

      // Touch scrubber support
      container.addEventListener('touchstart', (e) => {
        this.isSeeking = true;
        handleSeek(e.touches[0].clientX);
      }, { passive: true });

      container.addEventListener('touchmove', (e) => {
        if (!this.isSeeking) return;
        handleSeek(e.touches[0].clientX);
      }, { passive: true });

      container.addEventListener('touchend', () => {
        this.isSeeking = false;
      });
    }

    loadTrack(index, autoPlay = true) {
      if (index < 0) index = this.tracks.length - 1;
      if (index >= this.tracks.length) index = 0;

      this.currentTrackIndex = index;
      const track = this.tracks[this.currentTrackIndex];
      if (!track) return;

      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();

      // Update Metadata Display
      this.dom.title.textContent = track.title;
      this.dom.artist.textContent = `${track.artist} • ${track.year || '2026'}`;
      this.dom.genrePill.textContent = track.genre;
      this.dom.description.textContent = track.description;
      this.dom.totalDuration.textContent = track.duration || '--:--';
      this.dom.currentTime.textContent = '0:00';

      // Update Vinyl Label Artwork
      if (this.dom.vinylLabelArt instanceof HTMLImageElement) {
        this.dom.vinylLabelArt.src = track.cover;
        this.dom.vinylLabelArt.alt = `${track.title} Cover Art`;
      }

      // Reset progress
      this.updateProgressBar(0);

      // Only real audio sources are playable.
      if (!track.audio) {
        this.dom.loadStatus.textContent = track.externalUrl ? 'Open on FlowMusic' : 'Audio coming soon';
        this.dom.loadStatus.className = track.externalUrl
          ? 'player-load-status is-external'
          : 'player-load-status is-coming-soon';
        this.dom.btnPlayPause.disabled = false;
        this.syncPlayState(false);
      } else {
        this.dom.loadStatus.textContent = 'Ready';
        this.dom.loadStatus.className = 'player-load-status';
        this.dom.btnPlayPause.disabled = false;
        this.audio.src = track.audio;
        this.audio.load();

        if (autoPlay) {
          this.play();
        } else {
          this.syncPlayState(false);
        }
      }

      this.highlightPlayingCard();
    }

    play() {
      const track = this.tracks[this.currentTrackIndex];
      if (!track) {
        this.dom.loadStatus.textContent = 'No playable tracks';
        this.dom.loadStatus.className = 'player-load-status is-coming-soon';
        this.syncPlayState(false);
        return;
      }

      if (!track.audio && track.externalUrl) {
        this.dom.loadStatus.textContent = 'Open on FlowMusic';
        this.dom.loadStatus.className = 'player-load-status is-external';
        this.syncPlayState(false);
        window.open(track.externalUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      if (!track.audio) {
        this.dom.loadStatus.textContent = 'Audio coming soon';
        this.dom.loadStatus.className = 'player-load-status is-coming-soon';
        this.syncPlayState(false);
        return;
      }
      const playPromise = this.audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.syncPlayState(true);
          })
          .catch((err) => {
            this.dom.loadStatus.textContent = 'Playback blocked or audio unavailable';
            this.dom.loadStatus.className = 'player-load-status is-error';
            this.syncPlayState(false);
            console.warn('[MusicPlayer] Audio playback failed:', err);
          });
      }
    }

    pause() {
      this.audio.pause();
      this.syncPlayState(false);
    }

    togglePlayPause() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    }

    prevTrack() {
      const playableIndexes = this.tracks
        .map((track, index) => track.audio ? index : -1)
        .filter(index => index >= 0);
      if (!playableIndexes.length) return;

      const currentPosition = playableIndexes.indexOf(this.currentTrackIndex);
      const nextPosition = currentPosition <= 0
        ? playableIndexes.length - 1
        : currentPosition - 1;
      this.loadTrack(playableIndexes[nextPosition], true);
    }

    nextTrack() {
      const playableIndexes = this.tracks
        .map((track, index) => track.audio ? index : -1)
        .filter(index => index >= 0);
      if (!playableIndexes.length) return;

      const currentPosition = playableIndexes.indexOf(this.currentTrackIndex);
      const nextPosition = currentPosition < 0
        ? 0
        : (currentPosition + 1) % playableIndexes.length;
      this.loadTrack(playableIndexes[nextPosition], true);
    }

    syncPlayState(isPlaying) {
      this.isPlaying = isPlaying;

      if (isPlaying) {
        // Start vinyl spinning
        this.dom.vinylRecord.classList.add('spinning');
        this.dom.vinylRecord.classList.remove('paused');
        
        // Lower tonearm onto the record
        this.dom.tonearm.classList.add('on-record');

        // Animate equalizer
        this.dom.equalizer.classList.add('active');

        // Update button icon to Pause
        this.dom.playPauseIcon.className = 'fas fa-pause';
        this.dom.btnPlayPause.setAttribute('aria-label', 'Pause Audio');
      } else {
        // Pause vinyl rotation in place
        this.dom.vinylRecord.classList.add('paused');

        // Lift tonearm
        this.dom.tonearm.classList.remove('on-record');

        // Stop equalizer
        this.dom.equalizer.classList.remove('active');

        // Update button icon to Play
        this.dom.playPauseIcon.className = 'fas fa-play';
        this.dom.btnPlayPause.setAttribute('aria-label', 'Play Audio');
      }

      this.highlightPlayingCard();
    }

    onTimeUpdate() {
      if (this.isSeeking || !this.audio.duration) return;

      const current = this.audio.currentTime;
      const duration = this.audio.duration;
      const pct = (current / duration) * 100;

      this.updateProgressBar(pct);
      this.dom.currentTime.textContent = this.formatTime(current);

      if (duration && !isNaN(duration)) {
        this.dom.totalDuration.textContent = this.formatTime(duration);
      }
    }

    onMetadataLoaded() {
      if (this.audio.duration && !isNaN(this.audio.duration)) {
        this.dom.totalDuration.textContent = this.formatTime(this.audio.duration);
      }
    }

    onProgressBuffered() {
      if (this.audio.buffered.length > 0 && this.audio.duration) {
        const bufferedEnd = this.audio.buffered.end(this.audio.buffered.length - 1);
        const pct = (bufferedEnd / this.audio.duration) * 100;
        this.dom.progressBuffered.style.width = `${pct}%`;
      }
    }

    onTrackEnded() {
      // Auto advance to next track
      this.nextTrack();
    }

    onAudioError(e) {
      this.dom.loadStatus.textContent = 'Audio unavailable';
      this.dom.loadStatus.className = 'player-load-status is-error';
      this.syncPlayState(false);
      console.warn('[MusicPlayer] Audio source failed to load.');
    }

    updateProgressBar(pct) {
      this.dom.progressFill.style.width = `${pct}%`;
      this.dom.progressThumb.style.left = `${pct}%`;
      this.dom.progressBarContainer.setAttribute('aria-valuenow', Math.round(pct));
    }

    setVolume(val) {
      val = Math.max(0, Math.min(1, val));
      this.audio.volume = val;
      this.dom.volumeSlider.value = val;

      if (val === 0) {
        this.dom.volumeIcon.className = 'fas fa-volume-xmark';
      } else if (val < 0.5) {
        this.dom.volumeIcon.className = 'fas fa-volume-low';
      } else {
        this.dom.volumeIcon.className = 'fas fa-volume-high';
      }
    }

    toggleMute() {
      if (this.audio.volume > 0) {
        this.previousVolume = this.audio.volume;
        this.setVolume(0);
      } else {
        this.setVolume(this.previousVolume || 0.8);
      }
    }

    formatTime(sec) {
      if (isNaN(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    renderCollection() {
      const filtered = this.currentCategory === 'all'
        ? this.tracks
        : this.tracks.filter(t => t.category === this.currentCategory);

      this.dom.collectionGrid.innerHTML = filtered.map((track) => {
        const actualIndex = this.tracks.findIndex(t => t.id === track.id);
        const isCurrent = actualIndex === this.currentTrackIndex;
        const isCurrentPlaying = isCurrent && this.isPlaying;

        return `
          <article class="song-card ${isCurrent ? 'now-playing' : ''}" data-index="${actualIndex}" role="button" tabindex="0" aria-label="Play ${track.title}">
            <div class="song-card-art-wrap">
              <img src="${track.cover}" alt="${track.title} Cover" class="song-card-art" loading="lazy" />
              <div class="song-card-play-overlay">
                <div class="card-play-btn">
                  <i class="fas ${isCurrentPlaying ? 'fa-pause' : 'fa-play'}"></i>
                </div>
              </div>
            </div>

            <div>
              <div class="song-card-genre">${track.genre}</div>
              <h4 class="song-card-title">${track.title}</h4>
              <p class="song-card-desc">${track.description}</p>
            </div>

            <div class="song-card-footer">
              <span>${track.duration || (track.audio ? 'Audio' : 'Coming soon')}</span>
              ${isCurrentPlaying ? `
                <span class="now-playing-pill">
                  <span class="mini-bar"></span>
                  <span class="mini-bar"></span>
                  <span class="mini-bar"></span>
                  Playing
                </span>
              ` : !track.audio && track.externalUrl ? `
                <span class="coming-soon-pill">Listen on FlowMusic</span>
              ` : !track.audio ? `
                <span class="coming-soon-pill">Coming soon</span>
              ` : `
                <span>Available</span>
              `}
            </div>
          </article>
        `;
      }).join('');

      // Attach card click handlers
      const cards = this.dom.collectionGrid.querySelectorAll('.song-card');
      cards.forEach(card => {
        const idx = parseInt(card.getAttribute('data-index'), 10);
        card.addEventListener('click', () => {
          if (idx === this.currentTrackIndex) {
            this.togglePlayPause();
          } else {
            this.loadTrack(idx, true);
          }
        });
        card.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            card.click();
          }
        });
      });
    }

    highlightPlayingCard() {
      if (!this.dom.collectionGrid) return;
      const cards = this.dom.collectionGrid.querySelectorAll('.song-card');
      cards.forEach(card => {
        const idx = parseInt(card.getAttribute('data-index'), 10);
        const isCurrent = idx === this.currentTrackIndex;
        card.classList.toggle('now-playing', isCurrent);

        const icon = card.querySelector('.card-play-btn i');
        if (icon) {
          icon.className = `fas ${isCurrent && this.isPlaying ? 'fa-pause' : 'fa-play'}`;
        }
      });
    }

    isElementInViewport(el) {
      const rect = el.getBoundingClientRect();
      return (
        rect.top < (window.innerHeight || document.documentElement.clientHeight) &&
        rect.bottom > 0
      );
    }
  }

  // Expose global instance
  window.VickyMusicPlayer = new MusicPlayerEngine();

  // Auto initialize on DOMContentLoaded if mount exists
  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('ai-music-studio-mount')) {
      window.VickyMusicPlayer.init('#ai-music-studio-mount');
    }
  });

})();
