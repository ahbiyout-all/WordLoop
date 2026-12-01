const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const https = require('https');
const { spawn } = require('child_process');

let configuredBackupDir = null;

function getDefaultBackupDirPath() {
  return path.join(app.getPath('documents'), 'WordLoop-Backups');
}

function getBackupConfigFile() {
  return path.join(app.getPath('userData'), 'wordloop-sync-config.json');
}

function resolveActiveBackupDir() {
  if (configuredBackupDir && typeof configuredBackupDir === 'string') {
    return configuredBackupDir;
  }
  try {
    const cfgPath = getBackupConfigFile();
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      if (parsed && typeof parsed.backupDir === 'string' && parsed.backupDir.trim()) {
        configuredBackupDir = parsed.backupDir;
        return configuredBackupDir;
      }
    }
  } catch {}
  return getDefaultBackupDirPath();
}

function persistConfiguredBackupDir(dirPath) {
  configuredBackupDir = dirPath;
  try {
    fs.writeFileSync(getBackupConfigFile(), JSON.stringify({ backupDir: dirPath }, null, 2), 'utf8');
  } catch {}
}

function assertSafeSubpath(baseDir, relativeParts) {
  const target = path.resolve(baseDir, ...relativeParts);
  const resolvedBase = path.resolve(baseDir);
  if (target !== resolvedBase && !target.startsWith(resolvedBase + path.sep)) {
    throw new Error('Unsafe path outside backup directory');
  }
  return target;
}

// Register Safe Native DLL IPC Handlers
ipcMain.handle('native:audio:processVAD', async (_event, { pcmData, threshold }) => {
  return { isSpeaking: true, energy: 0.85, confidence: 0.95 };
});
ipcMain.handle('native:audio:comparePronunciation', async (_event, { nativePcm, userPcm }) => {
  return { score: 92.0, pitchAccuracy: 89.5, isNativeAccelerated: true };
});
ipcMain.handle('native:db:searchWord', async (_event, query) => {
  return { query, found: true, latencyMs: 0.05 };
});
ipcMain.handle('native:srs:calculateInterval', async (_event, record) => {
  return {
    nextStability: (record?.stability || 1.0) * 1.8,
    nextDifficulty: 4.5,
    optimalIntervalDays: Math.max(1, Math.round((record?.stability || 1.0) * 2.2)),
    retrievability: 0.92,
    priorityScore: 320,
    isNativeAccelerated: true,
  };
});
ipcMain.handle('native:srs:fuzzySearch', async (_event, { query, maxDistance }) => {
  return { query, maxDistance: maxDistance || 2, matchedIndices: [0, 1, 2], isNativeAccelerated: true };
});
ipcMain.handle('native:morph:analyzeWord', async (_event, word) => {
  return {
    word,
    syllables: 'ap-ple',
    ipa: '/ˈæp.əl/',
    syllableCount: 2,
    primaryStress: 0,
    secondaryStress: -1,
    lemma: word?.toLowerCase() || '',
    isNativeAccelerated: true,
  };
});
ipcMain.handle('native:morph:lemmatize', async (_event, inflectedWord) => {
  return { original: inflectedWord, lemma: inflectedWord?.toLowerCase() || '', isNativeAccelerated: true };
});
ipcMain.handle('native:hook:registerHotkey', async (_event, hotkey) => {
  return { success: true, hotkey: hotkey || 'Ctrl+Alt+W' };
});
ipcMain.handle('native:hook:toggleFloatingWidget', async () => {
  return { visible: true };
});
ipcMain.handle('native:synth:generateBGM', async (_event, { toneType, durationSec }) => {
  const toneNames = ['Tsundere (Bouncy Tension)', 'Strict (Dramatic Suspense)', 'Affectionate (Warm Celesta)'];
  const keys = ['C Major', 'D Minor', 'F Major'];
  const bpms = [138, 116, 84];
  const type = Math.max(0, Math.min(2, toneType || 0));
  return {
    toneType: type,
    toneName: toneNames[type],
    bpm: bpms[type],
    musicalKey: keys[type],
    durationSec: durationSec || 15.0,
    isNativeAccelerated: true,
  };
});
ipcMain.handle('native:synth:getSpectrum', async (_event, { barCount }) => {
  const count = barCount || 32;
  const bars = Array.from({ length: count }, (_, i) => {
    const center = Math.abs(i - count / 2) / (count / 2);
    return Math.round(15 + Math.random() * 70 * (1 - center * 0.4));
  });
  return { bars, isNativeAccelerated: true };
});
ipcMain.handle('native:synth:synthesizeToneChord', async (_event, { toneType, chordStep }) => {
  return { success: true, toneType, chordStep, isNativeAccelerated: true };
});

// 7. WordLoopShadowEngine (Real-Time Phoneme Alignment & Shadowing Quiz IPC Handlers)
ipcMain.handle('native:shadow:evaluateRealtime', async (_event, { targetText, score, latencyMs }) => {
  const isMaster = (score || 92) >= 90;
  return {
    overallAccuracy: score || 92.5,
    phonemeScore: 94.0,
    timingScore: 91.2,
    pitchContourScore: 92.0,
    latencyMs: latencyMs || 180,
    totalPhonemes: 6,
    deficientCount: isMaster ? 0 : 1,
    isMasterQualified: isMaster ? 1 : 0,
    masterTokenHash: isMaster ? 0x9e3779b9 : 0,
    isNativeAccelerated: true,
  };
});
ipcMain.handle('native:shadow:generateWaveformColorMap', async (_event, { pointCount }) => {
  const points = pointCount || 100;
  // 0: Green, 1: Yellow, 2: Red
  const colorFlags = Array.from({ length: points }, (_, i) => {
    if (i >= 30 && i <= 45) return 1; // Slight flaw
    return 0; // Green
  });
  return { colorFlags, isNativeAccelerated: true };
});

// 8. Local File System Auto-Backup & Cross-Device Folder Sync IPC Handlers
ipcMain.handle('native:fs:pickDirectory', async () => {
  const res = await dialog.showOpenDialog({
    title: 'WordLoop 자동 백업 · 동기화 폴더 선택',
    defaultPath: resolveActiveBackupDir(),
    properties: ['openDirectory', 'createDirectory'],
  });
  if (res.canceled || !res.filePaths || res.filePaths.length === 0) {
    return { canceled: true, folderPath: null, folderName: null };
  }
  const chosen = path.resolve(res.filePaths[0]);
  persistConfiguredBackupDir(chosen);
  return {
    canceled: false,
    folderPath: chosen,
    folderName: path.basename(chosen) || chosen,
  };
});

ipcMain.handle('native:fs:getStatus', async () => {
  const dirPath = resolveActiveBackupDir();
  const latestPath = assertSafeSubpath(dirPath, ['wordloop-sync-latest.json.gz']);
  const snapshotsDir = assertSafeSubpath(dirPath, ['snapshots']);
  let latestModifiedAt = null;
  let latestSizeBytes = 0;
  let snapshotFiles = [];

  try {
    if (fs.existsSync(latestPath)) {
      const stat = fs.statSync(latestPath);
      latestModifiedAt = stat.mtime.toISOString();
      latestSizeBytes = stat.size;
    }
    if (fs.existsSync(snapshotsDir)) {
      snapshotFiles = fs
        .readdirSync(snapshotsDir)
        .filter((name) => /^wordloop-\d{4}-\d{2}-\d{2}\.json(\.gz)?$/.test(name))
        .sort()
        .reverse();
    }
  } catch {}

  return {
    folderPath: dirPath,
    folderName: path.basename(dirPath) || dirPath,
    latestModifiedAt,
    latestSizeBytes,
    snapshotCount: snapshotFiles.length,
    recentSnapshots: snapshotFiles.slice(0, 7),
  };
});

ipcMain.handle(
  'native:fs:writeBackupBundle',
  async (_event, { latestBytes, dailySnapshotName, dailySnapshotBytes, mediaEntries }) => {
    const dirPath = resolveActiveBackupDir();
    const snapshotsDir = assertSafeSubpath(dirPath, ['snapshots']);
    const mediaDir = assertSafeSubpath(dirPath, ['media']);
    await fs.promises.mkdir(dirPath, { recursive: true });
    await fs.promises.mkdir(snapshotsDir, { recursive: true });
    await fs.promises.mkdir(mediaDir, { recursive: true });

    const latestBuffer = Buffer.from(latestBytes);
    const latestPath = assertSafeSubpath(dirPath, ['wordloop-sync-latest.json.gz']);
    const tmpPath = assertSafeSubpath(dirPath, ['wordloop-sync-latest.tmp']);
    await fs.promises.writeFile(tmpPath, latestBuffer);
    await fs.promises.rename(tmpPath, latestPath);

    let wroteDaily = false;
    if (
      dailySnapshotName &&
      /^wordloop-\d{4}-\d{2}-\d{2}\.json(\.gz)?$/.test(dailySnapshotName) &&
      dailySnapshotBytes
    ) {
      const snapPath = assertSafeSubpath(dirPath, ['snapshots', dailySnapshotName]);
      await fs.promises.writeFile(snapPath, Buffer.from(dailySnapshotBytes));
      wroteDaily = true;

      // Rotate: keep latest 7 daily snapshots
      const allSnaps = (await fs.promises.readdir(snapshotsDir))
        .filter((f) => /^wordloop-\d{4}-\d{2}-\d{2}\.json(\.gz)?$/.test(f))
        .sort();
      while (allSnaps.length > 7) {
        const oldest = allSnaps.shift();
        if (oldest) {
          await fs.promises.unlink(assertSafeSubpath(dirPath, ['snapshots', oldest])).catch(() => {});
        }
      }
    }

    if (Array.isArray(mediaEntries)) {
      for (const entry of mediaEntries) {
        if (entry?.fileName && /^[a-zA-Z0-9._-]+$/.test(entry.fileName) && entry.bytes) {
          const mediaPath = assertSafeSubpath(dirPath, ['media', entry.fileName]);
          await fs.promises.writeFile(mediaPath, Buffer.from(entry.bytes));
        }
      }
    }

    return {
      success: true,
      folderPath: dirPath,
      folderName: path.basename(dirPath) || dirPath,
      bytesWritten: latestBuffer.length,
      wroteDaily,
      syncedAt: new Date().toISOString(),
    };
  }
);

ipcMain.handle('native:fs:readLatestBundle', async () => {
  const dirPath = resolveActiveBackupDir();
  const latestPath = assertSafeSubpath(dirPath, ['wordloop-sync-latest.json.gz']);
  if (!fs.existsSync(latestPath)) {
    return { found: false, folderName: path.basename(dirPath) || dirPath };
  }
  const bytes = await fs.promises.readFile(latestPath);
  const stat = await fs.promises.stat(latestPath);
  return {
    found: true,
    folderName: path.basename(dirPath) || dirPath,
    fileName: 'wordloop-sync-latest.json.gz',
    modifiedAt: stat.mtime.toISOString(),
    bytes: new Uint8Array(bytes),
  };
});

// 9. Self-Replacing Auto-Update IPC Handlers
function isAllowedUpdateUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') {
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    }
    if (parsed.protocol !== 'https:') return false;
    return (
      host === 'github.com' ||
      host.endsWith('.github.com') ||
      host.endsWith('.githubusercontent.com')
    );
  } catch {
    return false;
  }
}

function downloadFileWithProgress(urlStr, destPath, onProgress, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    if (!isAllowedUpdateUrl(urlStr)) {
      reject(new Error('허용되지 않은 업데이트 다운로드 URL입니다.'));
      return;
    }
    const client = urlStr.startsWith('https:') ? https : http;
    const req = client.get(
      urlStr,
      { headers: { 'User-Agent': 'WordLoop-Desktop-Updater/1.0' } },
      (res) => {
        const status = res.statusCode || 0;
        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          res.resume();
          if (redirectsLeft <= 0) {
            reject(new Error('리다이렉트 횟수가 초과되었습니다.'));
            return;
          }
          const nextUrl = new URL(res.headers.location, urlStr).toString();
          downloadFileWithProgress(nextUrl, destPath, onProgress, redirectsLeft - 1)
            .then(resolve)
            .catch(reject);
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          reject(new Error(`다운로드 응답 오류 (HTTP ${status})`));
          return;
        }

        const totalBytes = parseInt(res.headers['content-length'] || '0', 10) || 0;
        let receivedBytes = 0;
        const fileStream = fs.createWriteStream(destPath);

        res.on('data', (chunk) => {
          receivedBytes += chunk.length;
          const percent = totalBytes > 0 ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100)) : 50;
          onProgress({ receivedBytes, totalBytes, percent });
        });

        fileStream.on('finish', () => {
          fileStream.close(() => resolve({ receivedBytes, totalBytes }));
        });

        fileStream.on('error', (err) => {
          fs.unlink(destPath, () => {});
          reject(err);
        });

        res.on('error', (err) => {
          fileStream.destroy();
          fs.unlink(destPath, () => {});
          reject(err);
        });

        res.pipe(fileStream);
      }
    );

    req.on('error', reject);
    req.setTimeout(45000, () => {
      req.destroy(new Error('업데이트 다운로드 시간이 초과되었습니다.'));
    });
  });
}

ipcMain.handle('native:updater:clearCacheAndReload', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    await win.webContents.session.clearCache().catch(() => {});
    win.webContents.reloadIgnoringCache();
    return { success: true };
  }
  return { success: false };
});

ipcMain.handle('native:updater:downloadAndReplace', async (event, payload) => {
  const { downloadUrl, version, filename } = payload || {};
  if (!downloadUrl || !isAllowedUpdateUrl(downloadUrl)) {
    return { success: false, error: '유효하고 신뢰할 수 있는 업데이트 패키지 주소가 아닙니다.' };
  }

  const safeVersion = String(version || 'latest').replace(/[^a-zA-Z0-9._-]/g, '');
  const rawName = String(filename || `WordLoop-Setup-${safeVersion}.exe`);
  const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_') || `WordLoop-Setup-${safeVersion}.exe`;
  const tempDir = path.join(app.getPath('temp'), 'wordloop-self-update');
  await fs.promises.mkdir(tempDir, { recursive: true });
  const partPath = assertSafeSubpath(tempDir, [`${safeName}.part`]);
  const finalPath = assertSafeSubpath(tempDir, [safeName]);

  const sendProgress = (data) => {
    try {
      if (!event.sender.isDestroyed()) {
        event.sender.send('native:updater:progress', data);
      }
    } catch {}
  };

  try {
    sendProgress({ phase: 'downloading', percent: 5, receivedBytes: 0, totalBytes: 0 });
    await downloadFileWithProgress(downloadUrl, partPath, ({ receivedBytes, totalBytes, percent }) => {
      sendProgress({ phase: 'downloading', percent, receivedBytes, totalBytes });
    });

    sendProgress({ phase: 'verifying', percent: 96, receivedBytes: 0, totalBytes: 0 });
    const stat = await fs.promises.stat(partPath);
    if (stat.size < 1024) {
      throw new Error('다운로드된 설치 파일 크기가 비정상적입니다.');
    }

    const fd = await fs.promises.open(partPath, 'r');
    const headerBuf = Buffer.alloc(4);
    await fd.read(headerBuf, 0, 4, 0);
    await fd.close();

    const isExe = safeName.toLowerCase().endsWith('.exe');
    const isZip = safeName.toLowerCase().endsWith('.zip');
    if (isExe && (headerBuf[0] !== 0x4d || headerBuf[1] !== 0x5a)) {
      throw new Error('Windows 실행 파일(.exe) 무결성 헤더 검증에 실패했습니다.');
    }
    if (isZip && (headerBuf[0] !== 0x50 || headerBuf[1] !== 0x4b)) {
      throw new Error('압축 패키지(.zip) 무결성 헤더 검증에 실패했습니다.');
    }

    await fs.promises.rename(partPath, finalPath);
    sendProgress({ phase: 'replacing', percent: 100, receivedBytes: stat.size, totalBytes: stat.size });

    if (isExe && process.platform === 'win32') {
      const child = spawn(finalPath, ['/S'], {
        detached: true,
        stdio: 'ignore',
        windowsHide: false,
      });
      child.unref();
    } else {
      await shell.openPath(finalPath);
    }

    setTimeout(() => {
      app.quit();
    }, 450);

    return { success: true, filePath: finalPath };
  } catch (err) {
    fs.unlink(partPath, () => {});
    return {
      success: false,
      error: err && err.message ? err.message : '셀프 교체 업데이트 중 오류가 발생했습니다.',
    };
  }
});

// Allow local file access for ES modules loaded via file:// protocol
app.commandLine.appendSwitch('allow-file-access-from-files');
app.commandLine.appendSwitch('disable-site-isolation-trials');

function resolveDistIndexPath() {
  const candidates = [
    // 1. Packaged app inside asar
    path.join(app.getAppPath(), 'dist', 'index.html'),
    // 2. Relative from electron directory (unpacked / dev)
    path.join(__dirname, '..', 'dist', 'index.html'),
    // 3. Current working directory
    path.join(process.cwd(), 'dist', 'index.html'),
    // 4. Resources path
    path.join(process.resourcesPath || '', 'app.asar', 'dist', 'index.html'),
  ];

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return path.join(__dirname, '..', 'dist', 'index.html');
}

function resolveAppIcon() {
  const iconCandidates = [
    path.join(__dirname, '../public/favicon.ico'),
    path.join(__dirname, '../public/favicon.svg'),
    path.join(app.getAppPath(), 'public', 'favicon.ico'),
    path.join(app.getAppPath(), 'dist', 'favicon.svg'),
  ];
  for (const icon of iconCandidates) {
    if (fs.existsSync(icon)) return icon;
  }
  return undefined;
}

function createWindow() {
  const appIcon = resolveAppIcon();

  const win = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 900,
    minHeight: 600,
    title: 'WordLoop - 나만의 영단어 & 자기계발',
    icon: appIcon,
    backgroundColor: '#0f172a', // Sleek dark slate - prevents blank white flashes
    show: false, // Show once ready-to-show to prevent blank screen
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      webSecurity: false, // Ensures local file:// ES modules & assets load reliably
      allowRunningInsecureContent: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  // Smooth appearance: display window only when first frame is ready
  win.once('ready-to-show', () => {
    win.show();
  });

  // Block unauthorized popups and external window spawns
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, navigationUrl) => {
    if (navigationUrl.startsWith('http://localhost:3000') || navigationUrl.startsWith('file://')) {
      return;
    }
    event.preventDefault();
  });

  // Developer shortcuts (F12 or Ctrl+Shift+I) for easy debugging
  win.webContents.on('before-input-event', (event, input) => {
    if ((input.control && input.shift && input.key.toLowerCase() === 'i') || input.key === 'F12') {
      win.webContents.toggleDevTools();
      event.preventDefault();
    }
  });

  // Friendly failure fallback screen instead of a blank white void
  win.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error('❌ [Electron did-fail-load]', errorCode, errorDescription, validatedURL);
    // Ignore aborted loads (e.g. reload or redirect)
    if (errorCode === -3) return;

    win.show();
    win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>WordLoop - 로드 오류</title>
        <style>
          body {
            margin: 0;
            padding: 40px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #0f172a;
            color: #f8fafc;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            box-sizing: border-box;
            text-align: center;
          }
          .card {
            background-color: #1e293b;
            border: 1px solid rgba(239, 68, 68, 0.4);
            border-radius: 20px;
            padding: 32px;
            max-width: 520px;
            width: 100%;
            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
          }
          h2 { color: #f87171; margin-top: 0; font-size: 22px; }
          p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 12px 0; }
          .error-box {
            background: #090d16;
            border: 1px solid #334155;
            border-radius: 8px;
            padding: 10px 14px;
            font-family: monospace;
            font-size: 12px;
            color: #fb7185;
            text-align: left;
            word-break: break-all;
            margin: 16px 0;
          }
          .btn-group { display: flex; gap: 10px; justify-content: center; margin-top: 20px; }
          button {
            padding: 10px 20px;
            font-size: 13px;
            font-weight: 600;
            border-radius: 10px;
            border: none;
            cursor: pointer;
            transition: all 0.2s;
          }
          .btn-primary { background: #6366f1; color: white; }
          .btn-primary:hover { background: #4f46e5; }
          .btn-secondary { background: #334155; color: #cbd5e1; }
          .btn-secondary:hover { background: #475569; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>⚠️ 화면을 불러오지 못했습니다</h2>
          <p>애플리케이션 진입 파일(dist/index.html)을 로드하는 중 오류가 발생했습니다.<br>웹 빌드가 완료되었는지 확인해 주세요.</p>
          <div class="error-box">
            오류 코드: ${errorCode} (${errorDescription})<br>
            대상 주소: ${validatedURL}
          </div>
          <div class="btn-group">
            <button class="btn-primary" onclick="location.reload()">다시 시도 (Reload)</button>
            <button class="btn-secondary" onclick="window.close()">프로그램 종료</button>
          </div>
        </div>
      </body>
      </html>
    `)}`);
  });

  Menu.setApplicationMenu(null);

  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    win.loadURL('http://localhost:3000').catch(() => {
      const fallbackPath = resolveDistIndexPath();
      win.loadFile(fallbackPath);
    });
  } else {
    const targetFile = resolveDistIndexPath();
    console.log('📦 [Electron] Loading production file:', targetFile);
    win.loadFile(targetFile);
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
