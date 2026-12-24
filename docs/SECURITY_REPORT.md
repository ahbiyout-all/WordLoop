# WordLoop 보안 점검 및 보안 강화 보고서 (Security Report)

**문서 버전:** v4.28.1  
**최종 점검일:** 2026-12-24  
**대상 시스템:** WordLoop Web SPA (Vite/React 19), Express API 프록시(`server.ts`), PC 데스크톱(Electron) 및 Android 모바일 패키징

---

## 1. 🛡️ 보안 설계 원칙 (Zero-Trust On-Device First)

WordLoop는 사용자의 학습 기록, 녹음 오디오, 프로필 사진 및 Gemini API 키를 외부 중앙 DB에 보관하지 않고 **클라이언트 온디바이스 저장소(`localStorage` 및 IndexedDB)** 에 격리 보관합니다. 서버(`server.ts`)는 상태 비저장(Stateless) API 프록시 역할만 수행하며 사용자 개인정보나 API 키를 영구 저장하지 않습니다.

---

## 2. 🔍 영역별 보안 통제 및 v4.3.2 ~ v4.4.1 감사 조치 내역

### 2.1 백엔드 API 프록시 · Origin 검증 · Dual-Tier Rate Limiting (`server.ts`)
- **Cross-Origin / CSRF 방어:**
  - `/api/*` 경로 요청에 대해 `Origin` 및 `Referer` 헤더 허용 목록(localhost, 127.0.0.1, `*.run.app`, `*.google.com`, Electron/Capacitor 로컬 스킴)을 검증하여 비인가 외부 출처의 교차 호출을 HTTP 403으로 차단합니다.
- **삼중 티어 Rate Limiting & DoS 방어 (v4.12.1 분리 강화):**
  - 일반 API(`/api/*`): IP당 분당 60회 제한
  - AI 생성 API(`/api/ai/*`): IP당 분당 20회 제한 및 만료 버킷 주기적 정리
  - 읽기 전용 무료 AI 상태/로그 폴링(`GET /api/free-ai/status`, `GET /api/free-ai/logs`): 독립 읽기 버킷(분당 180회)으로 격리해 실시간 대시보드가 학습·사전 API 할당량을 소진시키지 않으며, 플랫폼 헬스(`/healthz`, `/api/health`)는 무제한 즉시 응답합니다.
- **HTTP 보안 응답 헤더:**
  - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Download-Options: noopen`, `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `Permissions-Policy: camera=(), microphone=(self), geolocation=(), payment=(), usb=()`, `Content-Security-Policy: frame-ancestors 'self' https://*.google.com https://*.run.app https://*.aistudio.google.com;`
- **오디오 업로드 멀티모달 엔드포인트 하드닝 (`/api/ai/pronunciation-report`):**
  - 해당 엔드포인트 전용 JSON 본문 상한을 `3mb`(기타 API는 `256kb`)로 엄격히 분리 제한했습니다.
  - 허용 오디오 MIME 화이트리스트(`audio/webm`, `audio/wav`, `audio/mp4`, `audio/ogg`, `audio/mpeg`, `audio/mp3`) 검증 및 Base64 문자열 길이(`<= 3,200,000`자) · 문자셋 정규식(`/^[A-Za-z0-9+/=]+$/`) 검증을 적용해 비정상 바이너리 인젝션을 차단합니다.
- **API 키 격리 · BYOK 엄격 검증 · 무료 AI 엔드포인트 화이트리스트 및 텔레메트리 격리 (v4.4.1 ~ v4.10.0 보강):**
  - 사용자 개인 API 키는 URL 쿼리가 아닌 `x-gemini-api-key` HTTP 헤더로만 수신(`extractSafeHeaderApiKey`)하고 로그에 남기지 않으며, 외부 제3자 무료 AI 엔드포인트 호출·점검 시 절대 개인 Gemini 키를 포함하지 않습니다.
  - `gemini_byok` 모드 요청 시 개인 키가 없거나 유효하지 않으면 서버 환경변수 키나 모조 성공 응답으로 우회하지 않고 HTTP `401`/`429`/`502`를 반환합니다. `ApiKeyModal` 키 테스트 역시 `sourcesUsed` 내 `'Gemini'` 실제 사용 여부와 `401`/`429`를 엄격히 확인합니다.
  - 무료 오픈 AI 호출 대상 URL(`api.kilo.ai`, `oai.endpoints.kepler.ai.cloud.ovh.net`, `text.pollinations.ai`, `devtoolbox-api.devtoolbox-api.workers.dev`, `api.llm7.io`, `mlvoca.com`, `opencode.ai`)은 코드 내 고정 HTTPS 상수 화이트리스트만 사용하며(사용자 입력 URL SSRF 원천 차단), `/api/free-ai/health-check`, `/api/free-ai/report-telemetry`, `/api/free-ai/recover` 모두 `VALID_FREE_PROVIDER_IDS` 열거형 검증과 텔레메트리 수치 범위 클램핑을 강제합니다.
  - 서버 무료 AI 텔레메트리 파일(`.data/free-ai-registry.json`)은 `path.resolve` + `path.sep` 경계 검사 및 `.tmp -> rename` 원자적 쓰기로 격리 저장하며 개인 API 키는 기록하지 않습니다.
  - 실시간 날씨 연동 프록시(`/api/weather`, `/api/weather/search`)는 `extractClientPublicIp()`에서 RFC1918(`10/8`, `172.16/12`, `192.168/16`), CGNAT(`100.64/10`), 루프백, 링크로컬, IPv6 사설 대역을 엄격히 제외하며, 위·경도 범위(`[-90,90]`/`[-180,180]`) 및 지오코딩 결과의 유한 좌표만 허용합니다.
  - 서버 Gemini 호출 시 공식 지원 모델(`gemini-4-hydrogen`, `gemini-3.1-flash-lite`)만 사용하며 `429 RESOURCE_EXHAUSTED` 오류를 안전하게 처리합니다.

### 2.2 입력 살균 & JSON 프로토타입 오염 방어 (`deviceStorageService.ts`, `App.tsx`, `server.ts`)
- **서버 입력 살균 (`sanitizeInputText`, `sanitizeDeepObject`):**
  - Null Byte(`\0`), 제어 문자, `<script>`/`<iframe>`/`javascript:`/인라인 이벤트 핸들러 및 프롬프트 탈옥 패턴을 정화하며 객체 중첩 깊이를 제한합니다.
- **클라이언트 JSON / Gzip 백업 복원 & 커스텀 대본 보호 (v4.4.1 ~ v4.6.0 강화):**
  - 백업 `.json`/`.json.gz` 파일 크기 상한을 `25MB` (`MAX_IMPORT_FILE_BYTES`)로 검증해 대용량 사진이 포함된 백업을 안전하게 수용하면서도 압축 폭탄(Decompression Bomb) 및 메모리 고갈 DoS를 방어합니다.
  - `App.tsx`의 `handleImportData`뿐만 아니라 `UserProfileModal.tsx`, `SurpriseParentNagPopup.tsx`, `persistentStorageEngine.ts`의 IndexedDB/폴더 복원 경로까지 모두 `safeJsonParse()` + `sanitizeDeepObject()` + 스키마/열거형 정규화 경로로 통일해 `__proto__`, `constructor`, `prototype` 키 주입을 차단했습니다.
  - Schema v2/v3 내보내기/가져오기 시 `computePayloadChecksum` 무결성 검사와 자동 사전 롤백 스냅샷(`wordloop_pre_import_rollback`)을 유지하며, `GitHubUpdateModal` APK 다운로드 경로는 `/` 또는 `https://` 스킴만 허용하도록 검증합니다.

### 2.3 이미지 업로드 · UI 알림 · 스토리지 초기화 안전성
- **이미지 파일 정규화 (`parentPhotoUtils.ts`):**
  - 최대 10MB 크기 제한, SVG 내 스크립트/이벤트 속성 살균, HTML5 Canvas를 통한 JPEG 래스터 재인코딩으로 악성 페이로드 삽입을 방지합니다.
- **블로킹 다이얼로그 전면 제거 (v4.3.2 완료):**
  - `App.tsx`, `UserProfileModal.tsx`, `AIRoleplayView.tsx`, `StudentWordGame.tsx`, `InAppBrowserBanner.tsx` 등에 남아 있던 모든 `alert()` 호출을 비차단 온스크린 토스트/인라인 배너로 교체했습니다.
- **완전 초기화 & 에러 복구 캐시 정리 정확성 (v4.4.1 보강):**
  - `ErrorBoundary` 캐시 초기화 및 `App.tsx` 전체 초기화가 긴급 스냅샷(`wordloop_emergency_exit_snapshot`), 롤백 스냅샷(`wordloop_pre_import_rollback`), 안전 원장(`wordloop_atomic_safety_ledger`)을 누락 없이 정리하며, `ErrorBoundary` 긴급 캐시 정리 시 사용자 Gemini API 키(`wordloop_gemini_api_key`)와 AI 엔진 선택 설정(`wordloop_ai_engine_mode`)은 의도적으로 보존합니다.

### 2.4 데스크톱 Electron 샌드박스 & 파일 시스템 격리 (`electron/main.cjs`, `electron/preload.cjs`)
- 외부 비인가 URL 창 탐색 차단, `setWindowOpenHandler` 팝업 거부, `contextBridge` 화이트리스트 IPC 채널(`preload.cjs`)만 허용합니다.
- v4.6.0에 추가된 `native:fs:*` 백업 핸들러는 사용자가 대화상자(`dialog.showOpenDialog`)로 명시 선택했거나 기본 지정된 `Documents/WordLoop-Backups` 디렉터리 내부로만 쓰기/읽기 경로를 엄격히 격리하며(`path.basename` + `resolveInside` 검증), `.tmp -> rename` 원자적 파일 쓰기를 수행해 임의 경로 탐색(Path Traversal)이나 부분 손상을 차단합니다.
- v4.14.0에 추가된 자동 셀프 교체 업데이터(`native:updater:downloadAndReplace`, `githubUpdateService.ts`)는 사용자 사전 알림 배너 승인(`확인`) 없이 자동 재시작/덮어쓰기를 수행하지 않으며, 다운로드 URL을 `localhost`/`127.0.0.1` 또는 HTTPS `github.com`/`*.githubusercontent.com` 화이트리스트와 최대 5회 리다이렉트로 제한하고, 파일 크기(>1024B) 및 PE(`MZ`)·ZIP/APK(`PK`) 매직바이트 검증 통과 후에만 설치기를 실행합니다. (웹/PWA 및 브라우저 APK 다운로드 역시 `Cache-Control: no-store` `/api/health`, `ReadableStream` 바이트 검증, `URL.revokeObjectURL` 해제를 준수합니다.)

### 2.5 Web Audio 효과음 & TTS 비동기 수명주기 격리 (v4.13.0 ~ v4.17.1)
- `sfxEngine.ts`는 외부 오디오 자산 로딩 없이 싱글톤 `getSharedAudioContext()`와 `DynamicsCompressorNode` 리미터, `WeakRef` 참조로만 28종 아케이드 효과음을 합성해 XSS/원격 미디어 주입 및 모바일 `AudioContext` 고갈을 방지합니다.
- `speechService.ts`는 `speakCallbacksSeq` 시퀀스 가드로 취소된 이전 발화의 지연 `onend`/`onerror` 콜백 레이스를 차단하고, `audioEngine.ts`는 추정 타이머 대신 실제 `speakOnce` 완료/오류 콜백 기반으로 순차 비교 재생을 제어합니다.

### 2.6 온보딩 상태 · 뷰포트 캘리브레이션 · 로컬 메타데이터 정화 (v4.18.0 ~ v4.19.1)
- `FirstUserGuideModal.tsx`는 외부 네트워크 호출 없이 사용자 입력(이름/목표/아바타)을 기존 `UserProfile` 정화 경로로만 저장하며, 단계 전환 및 닫기 시 활성 입력 포커스와 TTS 스트림을 즉시 정리합니다.
- `deviceViewportService.ts`는 브라우저 `visualViewport` 및 `env(safe-area-inset-*)` API만 읽기 전용으로 측정하고, `server.ts`의 `/api/apk/info`는 로컬 `apk-release.json` 파싱 시에도 `sanitizeObjectDeep()` 정화를 통과시킵니다.
- 전역 정적 점검 결과 `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `window.open`, `window.alert` 실행 싱크는 `src/`와 `server.ts` 모두 0건입니다.

### 2.7 발음 콤보 영속성 · 미디어/마이크 자원 격리 & 통합 백업 복원 검증 (v4.20.0 ~ v4.21.1)
- **마이크·음성인식·녹음 Blob 자원 격리 (`PronunciationModal.tsx`, `ShadowAudioRecorder.tsx`):** 모달 닫힘·언마운트·타깃 전환 시 `SpeechRecognition.abort()`, `MediaRecorder` 리스너 해제·정지, 마이크 트랙 해제 및 로컬 `blob:` ObjectURL 회수를 보장해 백그라운드 마이크 점유와 메모리 누수를 차단했으며, 마이크 권한 거부 시 음성 인식 엔진이 후속 실행되지 않도록 즉시 반환 가드를 적용했습니다.
- **발음 콤보·EXP 범위 클램핑 & 통합 백업 검증 (`studentGamificationService.ts`, `deviceStorageService.ts`, `persistentStorageEngine.ts`, `App.tsx`, `ErrorBoundary.tsx`):** `sanitizePronunciationComboState()` 및 `setPronunciationBonusExp()`가 백업·복원 시 콤보 수(`0~999`)와 경험치(`0~1,000,000`) 상한을 정화 검증하고, `handleImportData`가 모든 JSON/Gzip 백업(v1/v2/v3)을 `parseAndPreviewJsonBackup()` + `sanitizeDeepObject()` 경로로 단일화했으며, 전체 초기화 및 오류 캐시 정리 시 펫·콤보·발음 히스토리 키까지 일괄 정리합니다.

### 2.8 뉴럴 TTS 프록시 · OpenCode Zen 키 검증 · `serverHelpers` 정화 & 단위테스트 회귀 검증 (v4.22.0 ~ v4.22.1)
- **뉴럴 TTS 프록시 하드닝 (`server.ts`, `src/utils/serverHelpers.ts`):** `GET /api/tts/neural`은 허용된 보이스 목록(영어 10종 + 한국어 2종)만 허용하며, `escapeXmlForSsml()` XML 이스케이프, `formatNeuralRateParam()`/`formatNeuralPitchParam()` 범위 클램핑, `hasSpeakableTtsText()` 발음 가능 문자 검사, `neuralTtsInFlight` 단일비행 중복 합류, `24MB` 바이트 예산 LRU 퇴거로 DoS 및 업스트림 폭주를 방지합니다.
- **OpenCode Zen 개인 키 엄격 검증 (`server.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`):** `validateOpenCodeKeyHeader()`로 공백·길이·문자셋을 서버/클라이언트 양단 검증하여 비유효 키를 HTTP `400`으로 거절하며, `usedPersonalKey`가 확인된 경우에만 개인 키를 로컬 저장소에 저장합니다.
- **단어 경계 입력 살균 & 회귀 테스트 (`src/utils/serverHelpers.ts`, `tests/phase2-security-audit-regression.test.ts`):** `sanitizeInputText()`의 인라인 이벤트 핸들러 정규식을 `\bon\w+\s*=` 경계 매칭으로 보강해 XSS를 차단하면서도 `"lesson=2"` 등 정상 학습 문구를 보존하며, `TS-12`/`TS-13`/`TS-14` 단위테스트(총 41개 스위트 통과)로 XSS·프로토타입 오염·CSV 수식 인젝션·SSML 이스케이프·사설 IP 필터를 자동 검증합니다.

### 2.9 8차 심층 감사 · 클라이언트 저장소 파싱 · CSV/압축 가져오기 · 오디오 수명주기 & 의존성 점검 (v4.23.0 ~ v4.28.1)
- **라이트너 상자 안전 파싱 & 최고점 정수 가드 (`src/utils/studyFilterUtils.ts`, `QuizMode.tsx`):** `sanitizeLeitnerBoxes()`가 `localStorage`에서 복원한 매핑 객체의 `__proto__`/`constructor`/`prototype` 예약 키를 제거하고 `null`/`undefined`/`boolean`/빈 문자열을 건너뛰며, 유한 숫자만 `1~5` 정수로 클램핑합니다. `parseSafeNonNegativeInt()`는 `NaN`·음수·비숫자 문자열로 인한 최고점 손상을 차단합니다.
- **비편향 셔플 & RFC-4180 CSV 파싱 (`studyFilterUtils.ts`, `QuizMode.tsx`, `App.tsx`, `VocabList.tsx`):** `shuffleArrayFisherYates()`로 퀴즈 무작위 출제 편향을 제거하고, `parseCsvRow()`가 쉼표·이스케이프 따옴표(`""`)가 포함된 CSV 인용 필드를 안전하게 분리하며, `VocabList` 파일 입력을 `.json,.json.gz,.gz,.csv`로 확장해 Schema v3 압축 백업을 직접 복원할 수 있도록 통일했습니다.
- **오디오·타이머·드롭다운 자원 회수 (`DictationDrillModal.tsx`, `StudyOptionsDrawerModal.tsx`, `roomAmbienceService.ts`, `App.tsx`):** 모달 닫힘/언마운트 시 `speechService.stop()` 및 추적된 타이머(`focusTimerRef`, `randomLaunchToastTimerRef`, `recoveryToastTimerRef`) 해제를 보장하고, 오프라인 환경음 동적 오실레이터/크래클 노드에 `onended` `disconnect()`를 연결했습니다.
- **의존성 & 실행 싱크 검증:** `bun audit` 결과 **338개 패키지 취약점 0건**, `src/` 및 `server.ts` 전역 검색 결과 `dangerouslySetInnerHTML`/`innerHTML`/`eval`/`new Function`/`window.open`/`window.alert` 실행 싱크 **0건**, `TS-01 ~ TS-21` **21개 스위트(77개 단위테스트) 전수 통과**를 확인했습니다.

---

## 3. 🎯 점검 결론 (v4.28.1)

WordLoop v4.28.1은 **21개 스위트(77건) 단위테스트**와 **338개 의존성 취약점 0건**으로 검증된 보안·안정성 기반 위에, 프로토타입 오염·`NaN` 방어형 로컬 상태 파서(`sanitizeLeitnerBoxes`, `parseSafeNonNegativeInt`), RFC-4180 CSV 파싱 및 `.json.gz` 직접 복원, 비편향 Fisher-Yates 셔플, 오프라인 Web Audio 환경음·음성·타이머 누수 없는 수명주기, 단일비행·바이트 예산 캐시 기반 96kbps 뉴럴 TTS 프록시, OpenCode Zen 키 엄격 검증·$0 무료 모델 자동 동기화, 고정 HTTPS 화이트리스트 기반 12종 무료 AI 소프트 가중치 로테이션, 발음/녹음 마이크 자원 완전 회수 및 콤보·EXP 3계층 백업/복구 검증, 모바일 뷰포트·안전영역 보호, 확인 후 자동 셀프 교체 업데이터, Cloud Run 프로덕션 무중단 헬스체크(`/healthz`), 날씨 프록시 사설 IP/좌표 경계 검증, BYOK 엄격 격리 및 전 계층 `safeJsonParse` + `sanitizeDeepObject` 정화를 준수합니다.
