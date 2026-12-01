const { contextBridge, ipcRenderer } = require('electron');

// Expose secure, sandboxed WordLoop Native Bridge to renderer (React UI)
contextBridge.exposeInMainWorld('WordLoopNative', {
  isNativeAvailable: true,
  platform: process.platform,
  arch: process.arch,
  electronVersion: process.versions.electron,
  nodeVersion: process.versions.node,

  // 1. Audio Engine DLL Interface Bridge
  audioEngine: {
    isAvailable: () => process.platform === 'win32',
    processVAD: (pcmData, threshold) =>
      ipcRenderer.invoke('native:audio:processVAD', { pcmData, threshold }),
    comparePronunciation: (nativePcm, userPcm) =>
      ipcRenderer.invoke('native:audio:comparePronunciation', { nativePcm, userPcm }),
  },

  // 2. FastDB In-Memory MMap DLL Interface Bridge
  fastDB: {
    isAvailable: () => process.platform === 'win32',
    searchWord: (query) =>
      ipcRenderer.invoke('native:db:searchWord', query),
  },

  // 3. SRS Neural Engine FSRS & Fuzzy Search DLL Bridge
  srsEngine: {
    isAvailable: () => process.platform === 'win32',
    calculateInterval: (record) =>
      ipcRenderer.invoke('native:srs:calculateInterval', record),
    fuzzySearch: (query, maxDistance) =>
      ipcRenderer.invoke('native:srs:fuzzySearch', { query, maxDistance }),
  },

  // 4. Morphological G2P IPA & Syllable Stress DLL Bridge
  morphEngine: {
    isAvailable: () => process.platform === 'win32',
    analyzeWord: (word) =>
      ipcRenderer.invoke('native:morph:analyzeWord', word),
    lemmatize: (inflectedWord) =>
      ipcRenderer.invoke('native:morph:lemmatize', inflectedWord),
  },

  // 5. Tray & Global Hook DLL Interface Bridge
  systemHook: {
    isAvailable: () => process.platform === 'win32',
    registerHotkey: (hotkey) =>
      ipcRenderer.invoke('native:hook:registerHotkey', hotkey),
    toggleFloatingWidget: () =>
      ipcRenderer.invoke('native:hook:toggleFloatingWidget'),
  },

  // 6. Emotional Adaptive Tone Polyphonic Sound & Nag BGM Synthesis DLL Bridge
  toneSynth: {
    isAvailable: () => process.platform === 'win32',
    generateBGM: (toneType, durationSec) =>
      ipcRenderer.invoke('native:synth:generateBGM', { toneType, durationSec }),
    getSpectrum: (pcmWindow, barCount) =>
      ipcRenderer.invoke('native:synth:getSpectrum', { pcmWindow, barCount }),
    synthesizeToneChord: (toneType, chordStep) =>
      ipcRenderer.invoke('native:synth:synthesizeToneChord', { toneType, chordStep }),
  },

  // 7. Local File System Auto-Backup & Sync Bridge
  fsSync: {
    isAvailable: () => true,
    pickDirectory: () => ipcRenderer.invoke('native:fs:pickDirectory'),
    getStatus: () => ipcRenderer.invoke('native:fs:getStatus'),
    writeBackupBundle: (payload) => ipcRenderer.invoke('native:fs:writeBackupBundle', payload),
    readLatestBundle: () => ipcRenderer.invoke('native:fs:readLatestBundle'),
  },

  // 8. Self-Replacing Auto-Update Bridge
  updater: {
    isAvailable: () => true,
    clearCacheAndReload: () => ipcRenderer.invoke('native:updater:clearCacheAndReload'),
    downloadAndReplace: (payload) => ipcRenderer.invoke('native:updater:downloadAndReplace', payload),
    onProgress: (cb) => {
      const handler = (_event, data) => cb(data);
      ipcRenderer.on('native:updater:progress', handler);
      return () => ipcRenderer.removeListener('native:updater:progress', handler);
    },
  },
});

window.addEventListener('DOMContentLoaded', () => {
  console.log('⚡ [WordLoop Native Bridge] Preload script and native IPC channels loaded.');
});
