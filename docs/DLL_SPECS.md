# WordLoop 모듈 및 네이티브 패키지 명세서 (DLL & Module Specs)

**문서 버전:** v4.28.1  
**프로젝트:** WordLoop AI Multi-Platform Suite  
**레포지토리:** https://github.com/ahbiyout-all/WordLoop  
**순수 창작 DLL 상세 기술 문서:** [/docs/NATIVE_DLL_ARCHITECTURE.md](./NATIVE_DLL_ARCHITECTURE.md)

---

## 1. 🏗️ 아키텍처 및 모듈 계층 구조

WordLoop는 크로스 플랫폼 호환성과 독립적인 실행을 보장하기 위해 다음과 같은 6대 핵심 모듈 계층으로 분리 설계되었습니다:

```
[UI / Presentation Layer (React 19 + Tailwind CSS + Lucide)]
                        │
[Application State & Learning Engines (Vocab, Quiz, 16 Games, Pet Sanctuary)]
                        │
[Multi-Engine AI Layer (12 Keyless Free AI Rotation + Optional Gemini BYOK)]
                        │
[Audio Processing & Waveform Analysis (VAD, PCM, Web Audio API)]
                        │
[Cross-Platform Native Bridge / Wrapper]
  ├─ 💻 Electron Desktop Bridge (Windows x64 / macOS / Linux)
  │    └─ 🧬 6대 순수 창작 고속 DLL
  │         ├─ WordLoopAudioEngine.dll (DSP / DTW / VAD)
  │         ├─ WordLoopFastDB.dll (Win32 MMap / Trie / Vault)
  │         ├─ WordLoopSRSNeuralEngine.dll (FSRS v4.5 / Fuzzy / Min-Heap)
  │         ├─ WordLoopMorphEngine.dll (G2P IPA / Syllables / Stress / Lemma)
  │         ├─ WordLoopTrayHook.dll (Low-Level Hook / Mica Overlay)
  │         └─ WordLoopToneSynthEngine.dll (Adaptive Polyphonic Synth / BGM Waveform)
  ├─ 📱 Capacitor Mobile Bridge (Android Java/Kotlin + iOS Swift)
  └─ 🌐 Modern Browser Web Worker / PWA Layer
                        │
[Local Persistence Vault (IndexedDB + LocalStorage + JSON Export)]
```

---

## 2. 📦 핵심 모듈 및 컴포넌트 명세

### 2.0 🧬 Windows 전용 순수 창작 네이티브 DLL (Proprietary C/C++ DLL Suite 6종)
- **상세 사양서:** `docs/NATIVE_DLL_ARCHITECTURE.md` 참조
- **1. `WordLoopAudioEngine.dll`**: SIMD AVX2 기반 초고속 DTW 음절 정렬, 기울기 중심 Sakoe-Chiba 밴드 제한, 1D 연속 버퍼 캐시 최적화, 동적 역추적 오차 밀리초 추출, 0.8ms 이내 발음 일치도 판정
- **2. `WordLoopFastDB.dll`**: Windows 커널 Memory-Mapped File(`CreateFileMappingW`) 기반 3,210단어 인메모리 0.005ms 초고속 탐색, FNV-1a 체크섬 & AES-256 하드웨어 암호화 볼트
- **3. `WordLoopSRSNeuralEngine.dll`**: FSRS v4.5 인지과학 망각곡선 주기 산출, 3,210단어 Min-Heap 취약 어휘 실시간 추출, 2행 슬라이딩 Levenshtein 오타 교정 퍼지 검색 (Strict Weak Ordering 안정화 완료)
- **4. `WordLoopMorphEngine.dll`**: 오프라인 G2P IPA 음소 전사, Sonority 음향 강도 순서 기반 음절 분해, 주강세(ˈ)/차강세(ˌ) 위치 인덱스 검출, 굴절어 표제어(Lemma) 고속 복원 (-ing 기본형 예외 사전 완비)
- **5. `WordLoopTrayHook.dll`**: 저수준 키보드 훅(`WH_KEYBOARD_LL`) 기반 글로벌 단축키(`Ctrl+Alt+W`) 및 Windows 11 Mica/Acrylic 반투명 플로팅 위젯 지원
- **6. `WordLoopToneSynthEngine.dll` (신규)**: 3대 톤앤매너(츤데레/엄격/다정) 감성 맞춤형 실시간 절차적 폴리포닉 사운드 & 잔소리 BGM 합성 엔진, ADSR 엔벨로프, 32-밴드 FFT 주파수 스펙트럼 추출로 60fps 오디오 파형 HUD 연동 지원

### 2.1 💻 PC 데스크톱 네이티브 래퍼 (Electron Native Wrapper)
- **엔트리 포인트:** `electron/main.cjs`, `electron/preload.cjs`
- **실행 모드:** 단일 인스턴스 락(Single Instance Lock), 하드웨어 가속 최적화, 보안 샌드박스
- **빌드 도구:** `electron-builder` (`scripts/build-electron.js`)
- **패키징 산출물:**
  - 설치형 인스톨러: `WordLoop-v{version}-Windows-Setup.exe` (NSIS)
  - 무설치 포터블: `WordLoop-v{version}-Windows-Portable.exe`
- **주요 기능:**
  - 창 크기 자동 저장 및 복원
  - 로컬 오프라인 모드(인터넷 연결 없이도 3,210단어 및 16종 인지/아케이드 게임 100% 실행)
  - 마이크 권한 네이티브 요청 및 백그라운드 오디오 유지

### 2.2 📱 모바일 네이티브 브릿지 (Capacitor Android & iOS)
- **설정 파일:** `capacitor.config.json`
  - `appId`: `com.wordloop.app`
  - `appName`: `WordLoop`
- **안드로이드:**
  - 빌드 타겟: Android SDK 34 (Android 14+ 호환 · `Keyboard.resize: "body"` 및 `resizeOnFullScreen` 적용)
  - 화면/안전영역 어댑터: `deviceViewportService.ts`가 Android WebView/Standalone APK(`env()` 0px 보고 단말 및 태블릿 포함)의 상단 핀홀·하단 제스처 바 여백을 자동 보정
  - 빌드 스크립트: `scripts/sync-android.js`
  - 산출물: `WordLoop-v{version}.apk` (Debug/Release APK)
- **아이폰 / iOS:**
  - 빌드 타겟: iOS 15.0+ (Xcode 프로젝트 및 CocoaPods 브릿지)
  - 빌드 스크립트: `scripts/sync-ios.js`
  - 산출물: `WordLoop-iOS-Project-v{version}.zip` / PWA 전체화면 설치

### 2.3 🎙️ 실시간 음성 분석 · 레트로 SFX & 속도 연동 지시봉 엔진 (`audioWaveformUtils.ts`, `audioEngine.ts`, `speechService.ts`, `sfxEngine.ts`)
- **주요 모듈:**
  - `Voice Activity Detection (Smart VAD)`: 단어/문장 길이에 따른 묵음 감지 및 녹음 자동 정지
  - `PCM Waveform Superimposition`: 원어민 오디오와 사용자 녹음 오디오 파형 정규화 및 1:1 오버레이 (`audioEngine.ts`는 `speechService.speakOnce` 완료 콜백 기반 순차 비교 재생 지원)
  - `Syllable Alignment & Speech Baton`: 영어 음절/휴지 프로소디 및 음성 URI별 EMA 자동 속도 캘리브레이션, `performance.now()` 무드리프트 지시봉 추적
  - `Visual Pronunciation Feedback & 90+ Combo Pipeline`: 3단계 시각 피드백(80↑/50~79/50↓), 3스텝 가이드 아이콘, 그리고 90점↑ 연속 발음 시 학생 EXP(`studentGamificationService.ts`)·펫 코인/경험치/간식(`petCompanionService.ts`)·3계층 영속성(`persistentStorageEngine.ts`) 실시간 연동 및 녹음/ObjectURL 자원 회수
  - `Studio Neural TTS & Voice Ranking (neuralVoices.ts · speechService.ts · /api/tts/neural)`: 영어 여성 5·남성 5 총 10종 + 한국어 남/여 2종 성별 연동, 단일비행·`24MB` 바이트 예산 LRU 캐시, 선점 `onCancel` 해제, `onvoiceschanged` 리스너 통지 및 단어 경계 정규식 기반 OS 성별 추론·Natural/Online 우선 랭킹
  - `Retro Arcade Web Audio Synth (sfxEngine.ts)`: 싱글톤 `AudioContext` 기반 100% 오프라인 28종 레트로 효과음 합성 및 5개 영역 개별 제어
  - `Shared Pure Utilities & Regression Suite (serverHelpers.ts · vocabSearchUtils.ts · tests/*.test.ts)`: 공용 보안/TTS/키/날씨/JSON 헬퍼 15종, 혼합 언어 검색 유틸 및 `node:test` 기반 14개 스위트(41건) 자동 검증

### 2.4 🎯 취약 어휘 타겟 복습 퀴즈 엔진 (`QuizMode.tsx`)
- **마스터 등급:**
  - `0단계`: 미암기 (초기 상태 또는 오답 단어)
  - `1단계`: 학습중 (1회 이상 정답 또는 학습 진행)
  - `2단계`: 완벽 암기 마스터
- **실시간 승급 파이프라인:**
  - 0단계 단어 정답 시 ➔ 1단계 승급
  - 1단계 단어 정답 시 ➔ 2단계 승급
  - 오답 시 ➔ 0단계 유지 및 상세 오답 리포트(단어, 발음기호, 뜻, 예문) 노출

### 2.5 🔄 알림 우선 · 확인 후 자동 셀프 교체 업데이트 엔진 (`githubUpdateService.ts`, `UpdateNotificationBanner.tsx`, `electron/main.cjs`)
- **감지 소스:** 라이브 서버(`/api/health`, `no-store`) · GitHub Releases API(`releases/latest`) · 대기 Service Worker
- **동작 방식:**
  - 앱 시작·15분 주기·탭 복귀 시 신규 버전을 다중 감지하고 상단 알림 배너(`UpdateNotificationBanner`)로 사전 안내
  - 사용자 **`[확인]`** 시에만 ① `localStorage`/IndexedDB 안전 백업 → ② 환경별 자동 셀프 교체(웹/PWA `SKIP_WAITING` + 무캐시 재부팅, Electron `native:updater:downloadAndReplace` URL allowlist·`MZ`/`PK` 매직바이트 검증 인스톨러 교체, Android `ReadableStream` 바이트 진행률 & `PK` 검증 APK 다운로드) 실행
