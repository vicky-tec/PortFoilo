/**
 * Vicky's AI Music Studio — Master Music Data
 * Centralized track data for GenAI Studio interactive vinyl player.
 * Easily add new tracks by appending to this collection array.
 */

window.VICKY_MUSIC_COLLECTION = [
  {
    id: "track-01",
    title: "Cybernetic Latent Drift",
    artist: "Vicky Raj",
    genre: "AI Original",
    category: "ai-original",
    year: "2026",
    bpm: 128,
    key: "D Minor",
    description: "Punchy 808 sidechain kick, analog Prophet-5 chords, and rolling 16th-note arp bassline with nostalgic tape warmth.",
    cover: "assets/music/covers/cybernetic-drift.svg",
    audio: "no-batidao-zxkai.mp3",
    accentColor: "#1bc4f8"
  },
  {
    id: "track-02",
    title: "Latent Dreams of Mithila",
    artist: "Vicky Raj",
    genre: "Bhojpuri & Regional Music",
    category: "regional",
    year: "2026",
    description: "Traditional folk melodies of Bihar fused with ambient electronic textures, acoustic mandolin, and subtle electronic dholak beats.",
    cover: "assets/music/covers/mithila-dreams.svg",
    audio: null,
    accentColor: "#a855f7"
  },
  {
    id: "track-03",
    title: "Shiva Tandava (Neural Resonance)",
    artist: "Vicky Raj",
    genre: "Chhath Puja Specials",
    category: "chhath",
    year: "2026",
    description: "Cosmic damru rhythms combined with Sanskrit stotram harmonics, powerful cinematic brass swells, and deep sub-bass frequencies.",
    cover: "assets/music/covers/shiva-tandava.svg",
    audio: null,
    accentColor: "#a855f7"
  },
  {
    id: "track-04",
    title: "Titan's Descent (Orbital Entry)",
    artist: "Vicky Raj",
    genre: "Cinematic Background Scores",
    category: "cinematic",
    year: "2026",
    description: "An orchestral hybrid score capturing deep space deceleration with colossal Taiko hits, tension strings, and surging synth brass.",
    cover: "assets/music/covers/titans-descent.svg",
    audio: null,
    accentColor: "#3b82f6"
  },
  {
    id: "track-05",
    title: "Neural Solitude (Late Night Code)",
    artist: "Vicky Raj",
    genre: "AI Original",
    category: "ai-original",
    year: "2026",
    description: "Smooth Rhodes electric piano chords layered over gentle vinyl dust crackle, soft rainy ambience, and warm lo-fi tape saturation.",
    cover: "assets/music/covers/neural-solitude.svg",
    audio: null,
    accentColor: "#1bc4f8"
  },
  {
    id: "track-06",
    title: "Ganga Ghat Sunset Echoes",
    artist: "Vicky Raj",
    genre: "Bhojpuri & Regional Music",
    category: "regional",
    year: "2026",
    description: "Sunset evening prayers at the river bank translated into an ethereal melody with ambient sarod strums, temple bells, and soft synth pads.",
    cover: "assets/music/covers/ganga-ghat.svg",
    audio: null,
    accentColor: "#a855f7"
  },
  {
    id: "track-07",
    title: "Aarti of the Silicon Dawn",
    artist: "Vicky Raj",
    genre: "Holi & Festival Music",
    category: "festival",
    year: "2026",
    description: "A meditative morning invocation blending acoustic sitar glissandos, rich tanpura drones, and algorithmic chord progressions.",
    cover: "assets/music/covers/silicon-aarti.svg",
    audio: null,
    accentColor: "#3b82f6"
  },
  {
    id: "track-08",
    title: "Quantum Entanglement in D Minor",
    artist: "Vicky Raj",
    genre: "AI Original",
    category: "ai-original",
    year: "2026",
    description: "A generative audio experiment exploring microtonal phase cancellation, granular vocal synthesis, and unpredictable Euclidean rhythms.",
    cover: "assets/music/covers/quantum-entanglement.svg",
    audio: null,
    accentColor: "#a855f7"
  }
];

// Helper export for ES modules if imported via bundling
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { musicCollection: window.VICKY_MUSIC_COLLECTION };
}
