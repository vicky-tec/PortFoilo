(function () {
  'use strict';

  class SimpleMusicPlayer {
    constructor() {
      this.tracks = window.VICKY_MUSIC_COLLECTION || [];
      this.index = 0;
      this.playing = false;
      this.previousVolume = 0.8;
      this.seeking = false;
      this.audio = new Audio();
      this.audio.preload = 'metadata';
      this.audio.volume = 0.8;
    }

    init(selector) {
      const mount = document.querySelector(selector);
      if (!mount || !this.tracks.length) return;

      mount.innerHTML = `
        <div class="simple-vinyl-player" role="region" aria-label="AI music player">
          <div class="simple-vinyl-deck">
            <div class="simple-vinyl-record" id="simpleVinyl" title="Play or pause">
              <div class="simple-vinyl-grooves"></div>
              <div class="simple-vinyl-cover" id="simpleCoverWrap">
                <img class="simple-vinyl-cover-image" id="simpleCover" alt="" />
                <div class="simple-vinyl-cover-shade"></div>
                <div class="simple-vinyl-cover-title" id="simpleCoverTitle"></div>
              </div>
              <span class="simple-vinyl-hole"></span>
            </div>
            <div class="simple-tonearm" id="simpleTonearm" aria-hidden="true">
              <span></span>
            </div>
          </div>

          <div class="simple-player-panel">
            <div>
              <p class="simple-player-label">MY AI MUSIC</p>
              <h3 class="simple-player-title" id="simpleTitle"></h3>
              <p class="simple-player-artist" id="simpleArtist"></p>
            </div>

            <select class="simple-track-select" id="simpleTrackSelect" aria-label="Choose a song"></select>

            <div class="simple-progress-wrap">
              <input id="simpleSeek" class="simple-seek" type="range" min="0" max="100" value="0"
                step="0.1" aria-label="Playback position" />
              <div class="simple-time">
                <span id="simpleCurrent">0:00</span>
                <span id="simpleDuration">0:00</span>
              </div>
            </div>

            <div class="simple-player-status" id="simpleStatus" role="status" aria-live="polite"></div>

            <div class="simple-controls">
              <button type="button" class="simple-control" id="simplePrev" aria-label="Previous song">
                <i class="fas fa-backward-step"></i>
              </button>
              <button type="button" class="simple-play" id="simplePlay" aria-label="Play">
                <i class="fas fa-play" id="simplePlayIcon"></i>
              </button>
              <button type="button" class="simple-control" id="simpleNext" aria-label="Next song">
                <i class="fas fa-forward-step"></i>
              </button>

              <button type="button" class="simple-volume-btn" id="simpleMute" aria-label="Mute">
                <i class="fas fa-volume-high" id="simpleVolumeIcon"></i>
              </button>
              <input id="simpleVolume" class="simple-volume" type="range" min="0" max="1"
                step="0.02" value="0.8" aria-label="Volume" />
            </div>
          </div>
        </div>
      `;

      this.dom = {
        vinyl: mount.querySelector('#simpleVinyl'),
        tonearm: mount.querySelector('#simpleTonearm'),
        cover: mount.querySelector('#simpleCover'),
        coverWrap: mount.querySelector('#simpleCoverWrap'),
        coverTitle: mount.querySelector('#simpleCoverTitle'),
        title: mount.querySelector('#simpleTitle'),
        artist: mount.querySelector('#simpleArtist'),
        select: mount.querySelector('#simpleTrackSelect'),
        seek: mount.querySelector('#simpleSeek'),
        current: mount.querySelector('#simpleCurrent'),
        duration: mount.querySelector('#simpleDuration'),
        status: mount.querySelector('#simpleStatus'),
        prev: mount.querySelector('#simplePrev'),
        play: mount.querySelector('#simplePlay'),
        playIcon: mount.querySelector('#simplePlayIcon'),
        next: mount.querySelector('#simpleNext'),
        mute: mount.querySelector('#simpleMute'),
        muteIcon: mount.querySelector('#simpleVolumeIcon'),
        volume: mount.querySelector('#simpleVolume')
      };

      this.dom.select.innerHTML = this.tracks.map((track, index) =>
        `<option value="${index}">${track.title}</option>`
      ).join('');

      this.bindEvents();
      this.loadTrack(0, false);
    }

    bindEvents() {
      this.dom.vinyl.addEventListener('click', () => this.toggle());
      this.dom.play.addEventListener('click', () => this.toggle());
      this.dom.prev.addEventListener('click', () => this.previous());
      this.dom.next.addEventListener('click', () => this.next());
      this.dom.select.addEventListener('change', (event) => {
        this.loadTrack(Number(event.target.value), true);
      });

      this.dom.seek.addEventListener('input', (event) => {
        this.seeking = true;
        if (this.audio.duration && Number.isFinite(this.audio.duration)) {
          this.audio.currentTime = (Number(event.target.value) / 100) * this.audio.duration;
        }
      });
      this.dom.seek.addEventListener('change', () => {
        this.seeking = false;
      });

      this.dom.volume.addEventListener('input', (event) => {
        this.setVolume(Number(event.target.value));
      });
      this.dom.mute.addEventListener('click', () => this.toggleMute());

      this.audio.addEventListener('loadstart', () => this.setStatus('Loading…'));
      this.audio.addEventListener('canplay', () => this.setStatus('Ready'));
      this.audio.addEventListener('waiting', () => this.setStatus('Buffering…'));
      this.audio.addEventListener('timeupdate', () => this.updateTime());
      this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
      this.audio.addEventListener('durationchange', () => this.updateDuration());
      this.audio.addEventListener('ended', () => this.next());
      this.audio.addEventListener('error', () => this.setStatus('Audio unavailable'));
      this.audio.addEventListener('play', () => this.setPlaying(true));
      this.audio.addEventListener('pause', () => this.setPlaying(false));
    }

    loadTrack(index, autoplay) {
      this.index = (index + this.tracks.length) % this.tracks.length;
      const track = this.tracks[this.index];

      this.audio.pause();
      this.audio.src = track.audio;
      this.audio.load();

      this.dom.title.textContent = track.title;
      this.dom.artist.textContent = track.artist;
      this.dom.cover.src = track.cover;
      this.dom.cover.alt = `${track.title} cover`;
      this.dom.cover.onerror = () => {
        this.dom.cover.removeAttribute('src');
        this.dom.coverWrap.style.background =
          `radial-gradient(circle at 30% 20%, ${track.accentColor || '#1bc4f8'}55, transparent 32%),` +
          `linear-gradient(135deg, #172033, #090b12)`;
      };
      this.dom.coverTitle.textContent = track.title;
      this.dom.coverWrap.style.setProperty('--cover-accent', track.accentColor || '#1bc4f8');
      this.dom.select.value = String(this.index);
      this.dom.seek.value = '0';
      this.dom.current.textContent = '0:00';
      this.dom.duration.textContent = '0:00';
      this.setStatus('Loading…');
      this.setPlaying(false);

      if (autoplay) this.play();
    }

    async play() {
      try {
        await this.audio.play();
      } catch (error) {
        this.setStatus('Playback could not start');
        this.setPlaying(false);
      }
    }

    pause() {
      this.audio.pause();
    }

    toggle() {
      if (this.audio.paused) this.play();
      else this.pause();
    }

    previous() {
      this.loadTrack(this.index - 1, this.playing);
    }

    next() {
      this.loadTrack(this.index + 1, true);
    }

    setPlaying(playing) {
      this.playing = playing;
      this.dom.vinyl.classList.toggle('is-playing', playing);
      this.dom.vinyl.classList.toggle('is-paused', !playing);
      this.dom.tonearm.classList.toggle('is-on-record', playing);
      this.dom.playIcon.className = `fas ${playing ? 'fa-pause' : 'fa-play'}`;
      this.dom.play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }

    updateTime() {
      if (this.seeking || !this.audio.duration || !Number.isFinite(this.audio.duration)) return;
      this.dom.seek.value = String((this.audio.currentTime / this.audio.duration) * 100);
      this.dom.current.textContent = this.formatTime(this.audio.currentTime);
    }

    updateDuration() {
      if (this.audio.duration && Number.isFinite(this.audio.duration)) {
        this.dom.duration.textContent = this.formatTime(this.audio.duration);
      }
    }

    setVolume(volume) {
      volume = Math.max(0, Math.min(1, volume));
      this.audio.volume = volume;
      this.dom.volume.value = String(volume);
      this.updateVolumeIcon(volume);
    }

    toggleMute() {
      if (this.audio.volume > 0) {
        this.previousVolume = this.audio.volume;
        this.setVolume(0);
      } else {
        this.setVolume(this.previousVolume || 0.8);
      }
    }

    updateVolumeIcon(volume) {
      this.dom.muteIcon.className =
        volume === 0 ? 'fas fa-volume-xmark' :
        volume < 0.5 ? 'fas fa-volume-low' : 'fas fa-volume-high';
    }

    setStatus(text) {
      if (this.dom.status) this.dom.status.textContent = text;
    }

    formatTime(seconds) {
      if (!Number.isFinite(seconds)) return '0:00';
      const minutes = Math.floor(seconds / 60);
      const remainder = Math.floor(seconds % 60);
      return `${minutes}:${remainder.toString().padStart(2, '0')}`;
    }
  }

  window.VickyMusicPlayer = new SimpleMusicPlayer();

  document.addEventListener('DOMContentLoaded', () => {
    window.VickyMusicPlayer.init('#ai-music-studio-mount');
  });
})();
