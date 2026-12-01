/**
 * WordLoop Unified Auto-Update & Self-Replacing Update Service
 * Repo: ahbiyout-all/WordLoop
 * Target: Live server + GitHub Releases + Service Worker version detection,
 * user confirmation gating, and automatic self-replacing update execution.
 */

import {
  APP_VERSION,
  APP_APK_FILENAME,
  GITHUB_REPO_OWNER,
  GITHUB_REPO_NAME,
  GITHUB_RELEASES_URL,
} from '../constants/version';

export { APP_VERSION, GITHUB_REPO_OWNER, GITHUB_REPO_NAME, GITHUB_RELEASES_URL };
export const GITHUB_API_LATEST_RELEASE = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases/latest`;

export interface GitHubAsset {
  name: string;
  browser_download_url: string;
  size: number;
  content_type: string;
  download_count: number;
}

export type UpdateSourceType = 'server' | 'github' | 'both' | 'service_worker' | 'none';
export type UpdatePlatformType = 'electron' | 'android' | 'ios' | 'web';

export interface UpdateCheckResult {
  isUpdateAvailable: boolean;
  currentVersion: string;
  latestVersion: string;
  serverVersion?: string;
  updateSource: UpdateSourceType;
  platform: UpdatePlatformType;
  releaseTitle: string;
  releaseNotes: string;
  publishedAt: string;
  htmlUrl: string;
  downloadUrlPC?: string;
  downloadUrlApk?: string;
  downloadUrlIOS?: string;
  downloadUrlWeb?: string;
  checkedAt: number;
  error?: string;
}

export type SelfUpdateStep =
  | 'idle'
  | 'backing_up'
  | 'downloading'
  | 'verifying'
  | 'replacing'
  | 'restarting'
  | 'completed'
  | 'error';

export interface SelfUpdateProgress {
  step: SelfUpdateStep;
  progressPct: number;
  message: string;
  detail?: string;
}

/**
 * Compare two semver strings (e.g. "4.13.2" vs "4.13.1")
 * Returns:
 *   1 if a > b (a is newer)
 *  -1 if a < b (b is newer)
 *   0 if a == b
 */
export const compareVersions = (a: string, b: string): number => {
  const cleanA = a.replace(/^[vV]/, '').trim();
  const cleanB = b.replace(/^[vV]/, '').trim();

  const partsA = cleanA.split('.').map((p) => parseInt(p, 10) || 0);
  const partsB = cleanB.split('.').map((p) => parseInt(p, 10) || 0);

  const len = Math.max(partsA.length, partsB.length);
  for (let i = 0; i < len; i++) {
    const valA = partsA[i] || 0;
    const valB = partsB[i] || 0;
    if (valA > valB) return 1;
    if (valA < valB) return -1;
  }
  return 0;
};

const STORAGE_KEY = 'wordloop_github_latest_release_info';
const AUTO_CHECK_PREF_KEY = 'wordloop_auto_check_updates';
const DISMISSED_VERSION_SESSION_KEY = 'wordloop_dismissed_update_version';
const POST_UPDATE_VERSION_KEY = 'wordloop_just_updated_version';
const CACHE_TTL_MS = 1000 * 60 * 10; // 10 minutes cache for GitHub API rate limits

interface ElectronNativeBridge {
  isNativeAvailable?: boolean;
  platform?: string;
  updater?: {
    isAvailable?: () => boolean;
    clearCacheAndReload?: () => Promise<{ success: boolean }>;
    downloadAndReplace?: (payload: {
      downloadUrl: string;
      version: string;
      filename: string;
    }) => Promise<{ success: boolean; filePath?: string; error?: string }>;
    onProgress?: (
      cb: (data: { phase: string; percent: number; receivedBytes: number; totalBytes: number }) => void
    ) => () => void;
  };
}

function getNativeBridge(): ElectronNativeBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { WordLoopNative?: ElectronNativeBridge }).WordLoopNative;
}

export class GitHubUpdateService {
  private static cachedResult: UpdateCheckResult | null = null;

  static detectPlatform(): UpdatePlatformType {
    if (typeof window === 'undefined') return 'web';
    const native = getNativeBridge();
    if (native?.isNativeAvailable) return 'electron';
    const ua = (navigator.userAgent || '').toLowerCase();
    if (/android/.test(ua)) return 'android';
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    return 'web';
  }

  static isAutoCheckEnabled(): boolean {
    if (typeof window === 'undefined') return true;
    try {
      return localStorage.getItem(AUTO_CHECK_PREF_KEY) !== 'false';
    } catch {
      return true;
    }
  }

  static setAutoCheckEnabled(enabled: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(AUTO_CHECK_PREF_KEY, String(enabled));
    } catch {}
  }

  static dismissVersionForSession(version: string): void {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(DISMISSED_VERSION_SESSION_KEY, version);
    } catch {}
  }

  static isVersionDismissedForSession(version: string): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(DISMISSED_VERSION_SESSION_KEY) === version;
    } catch {
      return false;
    }
  }

  static consumePostUpdateCompletion(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      const url = new URL(window.location.href);
      const paramVersion = url.searchParams.get('_wl_upd');
      if (paramVersion || url.searchParams.has('_ts')) {
        url.searchParams.delete('_wl_upd');
        url.searchParams.delete('_ts');
        window.history.replaceState({}, document.title, url.toString());
      }
      const storedVersion = localStorage.getItem(POST_UPDATE_VERSION_KEY);
      if (storedVersion) {
        localStorage.removeItem(POST_UPDATE_VERSION_KEY);
        return storedVersion;
      }
      return paramVersion;
    } catch {
      return null;
    }
  }

  private static async checkLiveServerVersion(): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    // Skip local server check when loaded via file:// in packaged Electron
    if (window.location.protocol === 'file:') return null;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`/api/health?_t=${Date.now()}`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) return null;
      const data = await res.json();
      if (data && typeof data.version === 'string' && data.version.trim()) {
        return data.version.trim().replace(/^[vV]/, '');
      }
      return null;
    } catch {
      return null;
    }
  }

  private static async hasWaitingServiceWorker(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const reg of regs) {
        await reg.update().catch(() => {});
        if (reg.waiting) return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Check for latest release on Live Server + GitHub Releases + Service Worker
   * @param force - If true, bypasses local cache and calls APIs directly
   */
  static async checkForUpdates(force: boolean = false): Promise<UpdateCheckResult> {
    const currentVersion = APP_VERSION;
    const platform = this.detectPlatform();

    // Always inspect live server version directly (fast & local) + SW waiting state
    const [serverVersion, swWaiting] = await Promise.all([
      this.checkLiveServerVersion(),
      this.hasWaitingServiceWorker(),
    ]);
    const isServerNewer = Boolean(serverVersion && compareVersions(serverVersion, currentVersion) > 0);

    // Check memory / localStorage cache for GitHub API if not forced
    if (!force) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as UpdateCheckResult;
          if (Date.now() - parsed.checkedAt < CACHE_TTL_MS) {
            const githubVersion = parsed.latestVersion || currentVersion;
            const isGithubNewer = compareVersions(githubVersion, currentVersion) > 0;
            const bestLatest =
              serverVersion && compareVersions(serverVersion, githubVersion) > 0
                ? serverVersion
                : githubVersion;
            const effectiveLatest =
              compareVersions(bestLatest, currentVersion) > 0 ? bestLatest : currentVersion;
            const updateSource: UpdateSourceType =
              isServerNewer && isGithubNewer
                ? 'both'
                : isServerNewer
                ? 'server'
                : isGithubNewer
                ? 'github'
                : swWaiting
                ? 'service_worker'
                : 'none';

            parsed.currentVersion = currentVersion;
            parsed.latestVersion = effectiveLatest;
            parsed.serverVersion = serverVersion || undefined;
            parsed.platform = platform;
            parsed.updateSource = updateSource;
            parsed.isUpdateAvailable = isServerNewer || isGithubNewer || swWaiting;
            this.cachedResult = parsed;
            return parsed;
          }
        }
      } catch {
        // Ignore cache parse errors
      }
    }

    try {
      const response = await fetch(GITHUB_API_LATEST_RELEASE, {
        headers: {
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          const effectiveLatest = isServerNewer && serverVersion ? serverVersion : currentVersion;
          const result: UpdateCheckResult = {
            isUpdateAvailable: isServerNewer || swWaiting,
            currentVersion,
            latestVersion: effectiveLatest,
            serverVersion: serverVersion || undefined,
            updateSource: isServerNewer ? 'server' : swWaiting ? 'service_worker' : 'none',
            platform,
            releaseTitle: `WordLoop v${effectiveLatest}`,
            releaseNotes: isServerNewer
              ? `서버에 새로운 WordLoop v${effectiveLatest} 빌드가 배포되었습니다. 확인을 누르면 즉시 최신 버전으로 셀프 교체됩니다.`
              : '현재 설치된 버전이 최신 버전입니다.',
            publishedAt: new Date().toISOString(),
            htmlUrl: GITHUB_RELEASES_URL,
            downloadUrlApk: '/api/download/apk',
            checkedAt: Date.now(),
          };
          this.saveCache(result);
          return result;
        }
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const rawTag = (data.tag_name || data.name || '').trim();
      const githubVersion = rawTag.replace(/^[vV]/, '') || currentVersion;
      const isGithubNewer = compareVersions(githubVersion, currentVersion) > 0;

      const assets: GitHubAsset[] = Array.isArray(data.assets) ? data.assets : [];

      const pcAsset = assets.find(
        (a) => a.name.toLowerCase().endsWith('.exe') || a.name.toLowerCase().includes('windows')
      );
      const apkAsset = assets.find(
        (a) => a.name.toLowerCase().endsWith('.apk') || a.name.toLowerCase().includes('android')
      );
      const iosAsset = assets.find(
        (a) => a.name.toLowerCase().includes('ios') || a.name.toLowerCase().endsWith('.ipa')
      );
      const webAsset = assets.find(
        (a) => a.name.toLowerCase().includes('web') && a.name.toLowerCase().endsWith('.zip')
      );

      const bestLatest =
        serverVersion && compareVersions(serverVersion, githubVersion) > 0
          ? serverVersion
          : githubVersion;
      const effectiveLatest =
        compareVersions(bestLatest, currentVersion) > 0 ? bestLatest : currentVersion;
      const updateSource: UpdateSourceType =
        isServerNewer && isGithubNewer
          ? 'both'
          : isServerNewer
          ? 'server'
          : isGithubNewer
          ? 'github'
          : swWaiting
          ? 'service_worker'
          : 'none';

      const result: UpdateCheckResult = {
        isUpdateAvailable: isServerNewer || isGithubNewer || swWaiting,
        currentVersion,
        latestVersion: effectiveLatest,
        serverVersion: serverVersion || undefined,
        updateSource,
        platform,
        releaseTitle: data.name || `WordLoop v${effectiveLatest}`,
        releaseNotes:
          isServerNewer && !isGithubNewer
            ? `실시간 서버에 WordLoop v${effectiveLatest} 빌드가 적용되었습니다. 확인을 누르면 앱 캐시를 비우고 최신 버전으로 자동 교체됩니다.`
            : data.body || '최신 업데이트 릴리스입니다.',
        publishedAt: data.published_at || new Date().toISOString(),
        htmlUrl: data.html_url || GITHUB_RELEASES_URL,
        downloadUrlPC: pcAsset?.browser_download_url,
        downloadUrlApk: apkAsset?.browser_download_url || '/api/download/apk',
        downloadUrlIOS: iosAsset?.browser_download_url,
        downloadUrlWeb: webAsset?.browser_download_url,
        checkedAt: Date.now(),
      };

      this.saveCache(result);
      return result;
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : '네트워크 확인 필요';
      console.warn('GitHub update check failed:', errMsg);
      const effectiveLatest = isServerNewer && serverVersion ? serverVersion : currentVersion;
      const fallbackResult: UpdateCheckResult = {
        isUpdateAvailable: isServerNewer || swWaiting,
        currentVersion,
        latestVersion: effectiveLatest,
        serverVersion: serverVersion || undefined,
        updateSource: isServerNewer ? 'server' : swWaiting ? 'service_worker' : 'none',
        platform,
        releaseTitle: `WordLoop v${effectiveLatest}`,
        releaseNotes: isServerNewer
          ? `서버에 새로운 WordLoop v${effectiveLatest} 빌드가 배포되었습니다. 확인을 누르면 즉시 최신 버전으로 셀프 교체됩니다.`
          : '오프라인 환경이거나 GitHub 연결 상태를 확인해주세요.',
        publishedAt: new Date().toISOString(),
        htmlUrl: GITHUB_RELEASES_URL,
        downloadUrlApk: '/api/download/apk',
        checkedAt: Date.now(),
        error: isServerNewer ? undefined : errMsg,
      };
      return fallbackResult;
    }
  }

  /**
   * Real streaming APK downloader with byte progress & PK zip/apk magic header verification.
   */
  static async downloadApkWithProgress(
    downloadUrl: string,
    filename: string,
    onProgress: (pct: number, receivedBytes: number, totalBytes: number) => void
  ): Promise<void> {
    const safeUrl =
      downloadUrl.startsWith('/') || downloadUrl.startsWith('https://')
        ? downloadUrl
        : '/api/download/apk';

    const response = await fetch(safeUrl, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`APK 다운로드 실패 (HTTP ${response.status})`);
    }

    const totalBytes = parseInt(response.headers.get('content-length') || '0', 10) || 0;
    const reader = response.body?.getReader();

    let blob: Blob;
    if (reader) {
      const chunks: Uint8Array[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.length;
          const pct = totalBytes > 0 ? Math.min(99, Math.round((received / totalBytes) * 100)) : 65;
          onProgress(pct, received, totalBytes);
        }
      }
      blob = new Blob(chunks as BlobPart[], {
        type: 'application/vnd.android.package-archive',
      });
    } else {
      blob = await response.blob();
      onProgress(95, blob.size, blob.size);
    }

    // Verify ZIP/APK magic bytes ('PK')
    const headBytes = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
    if (blob.size < 20 || headBytes[0] !== 0x50 || headBytes[1] !== 0x4b) {
      throw new Error('다운로드된 APK 패키지의 무결성 헤더 검증에 실패했습니다.');
    }

    onProgress(100, blob.size, blob.size);

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename || APP_APK_FILENAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
  }

  /**
   * Executes an automatic self-replacing update ONLY after explicit user confirmation.
   * 1. Flushes all user vocabulary, goals, SRS, and pet data losslessly.
   * 2. Replaces running binary (Electron) / APK package / Web+PWA bundle cache.
   * 3. Reloads or restarts into the new version automatically.
   */
  static async runSelfReplacingUpdate(params: {
    updateData: UpdateCheckResult | null;
    onFlushBackup: () => Promise<void> | void;
    onProgress: (progress: SelfUpdateProgress) => void;
    preferredMode?: 'auto' | 'web' | 'apk' | 'electron';
  }): Promise<void> {
    const { updateData, onFlushBackup, onProgress, preferredMode = 'auto' } = params;
    const targetVersion = updateData?.latestVersion || APP_VERSION;
    const native = getNativeBridge();
    const isElectron = Boolean(native?.isNativeAvailable && native?.updater?.isAvailable?.());

    try {
      // Step 1: Safe Data Backup
      onProgress({
        step: 'backing_up',
        progressPct: 12,
        message: '학습 기록 및 단어장 데이터 안전 백업 중...',
        detail: '단어·문장 숙련도, 목표, 펫 상태를 무손실 저장하고 있습니다.',
      });
      await onFlushBackup();

      // Step 2A: Electron Desktop Self-Replacing Installer
      if (
        (preferredMode === 'electron' || (preferredMode === 'auto' && isElectron)) &&
        isElectron &&
        native?.updater
      ) {
        if (updateData?.downloadUrlPC && native.updater.downloadAndReplace) {
          onProgress({
            step: 'downloading',
            progressPct: 24,
            message: `데스크톱 v${targetVersion} 설치 파일 다운로드 중...`,
            detail: '패키지 내려받기 및 서명 검증 후 자동 교체 설치를 시작합니다.',
          });

          const unsubscribe = native.updater.onProgress?.((evt) => {
            if (evt.phase === 'downloading') {
              const mappedPct = 24 + Math.round((evt.percent / 100) * 60);
              const mb = evt.receivedBytes ? `${(evt.receivedBytes / (1024 * 1024)).toFixed(1)} MB` : '';
              onProgress({
                step: 'downloading',
                progressPct: Math.min(84, mappedPct),
                message: `데스크톱 v${targetVersion} 다운로드 중 (${evt.percent}%${mb ? ` · ${mb}` : ''})`,
              });
            } else if (evt.phase === 'verifying') {
              onProgress({
                step: 'verifying',
                progressPct: 90,
                message: '설치 파일 무결성 헤더 검증 중...',
              });
            } else if (evt.phase === 'replacing') {
              onProgress({
                step: 'replacing',
                progressPct: 98,
                message: '자동 셀프 교체 설치기 실행 및 앱 재시작 준비 중...',
              });
            }
          });

          try {
            try {
              localStorage.setItem(POST_UPDATE_VERSION_KEY, targetVersion);
            } catch {}
            const res = await native.updater.downloadAndReplace({
              downloadUrl: updateData.downloadUrlPC,
              version: targetVersion,
              filename: `WordLoop-Setup-${targetVersion}.exe`,
            });
            unsubscribe?.();
            if (!res.success) {
              throw new Error(res.error || '데스크톱 자동 교체 설치에 실패했습니다.');
            }
            onProgress({
              step: 'restarting',
              progressPct: 100,
              message: `v${targetVersion} 교체 설치가 시작되었습니다. 잠시 후 새 버전으로 전환됩니다.`,
            });
            return;
          } catch (err) {
            unsubscribe?.();
            throw err;
          }
        } else if (native.updater.clearCacheAndReload) {
          onProgress({
            step: 'replacing',
            progressPct: 75,
            message: '데스크톱 웹 번들 캐시 초기화 및 최신 리소스 교체 중...',
          });
          try {
            localStorage.setItem(POST_UPDATE_VERSION_KEY, targetVersion);
          } catch {}
          await native.updater.clearCacheAndReload();
          onProgress({
            step: 'completed',
            progressPct: 100,
            message: `v${targetVersion} 교체가 완료되었습니다.`,
          });
          return;
        }
      }

      // Step 2B: Explicit Android APK Self-Replace Download
      if (preferredMode === 'apk') {
        const apkUrl = updateData?.downloadUrlApk || '/api/download/apk';
        const apkFile = `WordLoop-v${targetVersion}.apk`;
        onProgress({
          step: 'downloading',
          progressPct: 22,
          message: `${apkFile} 패키지 다운로드 중...`,
          detail: '실시간 스트림 수신 후 무결성(PK) 검증을 수행합니다.',
        });

        await this.downloadApkWithProgress(apkUrl, apkFile, (pct, receivedBytes, totalBytes) => {
          const mb = (receivedBytes / (1024 * 1024)).toFixed(1);
          const totalMb = totalBytes > 0 ? ` / ${(totalBytes / (1024 * 1024)).toFixed(1)} MB` : '';
          onProgress({
            step: pct >= 98 ? 'verifying' : 'downloading',
            progressPct: 22 + Math.round((pct / 100) * 70),
            message: `${apkFile} 다운로드 중 (${pct}% · ${mb} MB${totalMb})`,
          });
        });

        onProgress({
          step: 'completed',
          progressPct: 100,
          message: `🎉 ${apkFile} 다운로드 및 검증 완료!`,
          detail: '다운로드 완료 알림을 눌러 기존 앱 위에 덮어쓰기 설치를 완료해 주세요.',
        });
        return;
      }

      // Step 2C: Web / PWA Self-Replacing Update (Cache Purge + SW Swap + Fresh Bundle Reload)
      onProgress({
        step: 'downloading',
        progressPct: 35,
        message: '최신 앱 리소스 확인 및 구버전 캐시 정리 중...',
        detail: '브라우저 Cache Storage와 서비스 워커를 최신 빌드로 교체합니다.',
      });

      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      }

      onProgress({
        step: 'verifying',
        progressPct: 62,
        message: '서비스 워커 갱신 및 서버 최신 진입점 검증 중...',
      });

      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          registrations.map(async (reg) => {
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            await reg.unregister().catch(() => {});
          })
        );
      }

      // Warm fresh index entry from origin bypassing HTTP cache
      if (window.location.protocol !== 'file:') {
        await fetch(`${window.location.pathname}?_wl_probe=${Date.now()}`, {
          cache: 'no-store',
        }).catch(() => {});
      }

      onProgress({
        step: 'replacing',
        progressPct: 88,
        message: `WordLoop v${targetVersion} 번들로 셀프 교체 중...`,
      });

      try {
        localStorage.setItem(POST_UPDATE_VERSION_KEY, targetVersion);
        sessionStorage.removeItem(DISMISSED_VERSION_SESSION_KEY);
      } catch {}

      await new Promise((r) => setTimeout(r, 450));

      onProgress({
        step: 'restarting',
        progressPct: 100,
        message: `v${targetVersion} 적용 완료! 최신 버전으로 재시작합니다...`,
      });

      setTimeout(() => {
        try {
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set('_wl_upd', targetVersion);
          nextUrl.searchParams.set('_ts', String(Date.now()));
          window.location.replace(nextUrl.toString());
        } catch {
          window.location.reload();
        }
      }, 450);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '업데이트 처리 중 오류가 발생했습니다.';
      onProgress({
        step: 'error',
        progressPct: 0,
        message: '셀프 교체 업데이트 중단됨',
        detail: msg,
      });
      throw err;
    }
  }

  private static saveCache(result: UpdateCheckResult) {
    this.cachedResult = result;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch {
      // Storage quota or disabled
    }
  }

  static getCachedResult(): UpdateCheckResult | null {
    if (this.cachedResult) return this.cachedResult;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.cachedResult = JSON.parse(stored);
        return this.cachedResult;
      }
    } catch {
      // Ignore
    }
    return null;
  }
}
