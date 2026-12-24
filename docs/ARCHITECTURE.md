# WordLoop - 시스템 아키텍처 및 구조 설계서 (v4.28.1)

## 🏗 전체 시스템 구조 (Overview)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                        React 19 SPA Client (Vite 6)                        │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ App.tsx (지연 로딩 Suspense 라우터 · 상태 조율 · 자동 업그레이드)   │  │
│  └──┬──────────────┬───────────────┬──────────────────┬─────────────────┘  │
│     │              │               │                  │                    │
│     ▼              ▼               ▼                  ▼                    │
│  TodayHub &     VocabList &     Pronunciation      StatsDashboard (3탭)    │
│  FocusRoutine   수첩/Quiz/Games Modal + AI         & PetSanctuaryModal     │
│  (SM-2·취약덱)  (가상스크롤·Lazy) Phoneme Report     & JsonBackupModal       │
│     │              │               │                  │                    │
│     └──────────────┴───────┬───────┴──────────────────┘                    │
│                            ▼                                               │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ Core Services (/src/services & /src/utils)                           │  │
│  │  • deviceViewportService.ts  (모바일 뷰포트·폰트 스케일·안전영역)   │  │
│  │  • freeAiRegistryCore.ts     (가중치 로테이션·일일점검·예비풀 교체)  │  │
│  │  • freeAiService.ts          (브라우저 직결·텔레메트리·정적폴백)    │  │
│  │  • srsEngineService.ts       (SM-2 복습 간격 · 취약 단어 집중 덱)    │  │
│  │  • virtualGridUtils.ts       (3,210단어 반응형 가상 행 분할)         │  │
│  │  • notebookTurnUtils.ts      (스프링 물리·고무줄 저항·그림자 광원)   │  │
│  │  • studyFilterUtils.ts       (공유 필터·Fisher-Yates·안전파서·CSV)   │  │
│  │  • dictationUtils.ts         (96k 받아쓰기 정규화·Diff·힌트·큐)      │  │
│  │  • roomAtmosphereUtils.ts    (조명·핫스팟·환경음5종·간식 보상 계산)  │  │
│  │  • roomAmbienceService.ts    (오프라인 Web Audio 환경음·onended 정리)│  │
│  │  • cognitiveGameEngine.ts    (ZPD 난이도 · JOL 보정 · 3단계 비계)     │  │
│  │  • petCompanionService.ts    (5단계 펫·Hunger·Boost·Pokedex·스트릭)  │  │
│  │  • petWeatherService.ts      (Open-Meteo·IP 기반 실시간 날씨 연동)    │  │
│  │  • persistentStorageEngine.ts(IndexedDB Blob · Gzip · 로컬폴더 동기화)│  │
│  │  • deviceStorageService.ts   (Compact v2 델타 · Schema v3 .json.gz)  │  │
│  │  • autoSavePersistenceService.ts (종료 동기 델타 스냅샷 보호)         │  │
│  │  • speechService.ts          (96k뉴럴·청킹·프리페치·WordBoundary) │  │
│  │  • englishSpeechUtils.ts     (영어정제·장문청킹·타임스탬프 정렬)   │  │
│  │  • speechBatonUtils.ts       (음절·휴지 프로소디·음향가중치 매핑)   │  │
│  │  • neuralVoices.ts           (남/여 10종 + 한/영·경계 성별추론)     │  │
│  │  • vocabSearchUtils.ts       (혼합 언어 대소문자 무관 null안전 검색) │  │
│  │  • serverHelpers.ts          (공용 정화·TTS·키·날씨·JSON 순수헬퍼)   │  │
│  │  • BatonTrackedText.tsx      (O(1) sourceId·단일행/자동스크롤 UI)   │  │
│  │  • audioEngine.ts            (DTW·완료콜백 기반 순차 발음 비교)     │  │
│  │  • sfxEngine.ts              (레트로 아케이드 28종 SFX·5영역 제어)   │  │
│  │  • pronunciationReportService.ts (AbortController 디바운스 AI 진단)  │  │
│  │  • phonemeAnalysisUtils.ts   (자소-IPA 정렬 · 음소 오류 휴리스틱)    │  │
│  │  • voiceHistoryService.ts    (IndexedDB 녹음 Blob · 파형 히스토리)   │  │
│  └─────────────────────────┬────────────────────────────────────────────┘  │
└────────────────────────────┼───────────────────────────────────────────────┘
                             │ HTTPS Fetch (/api/* + x-ai-engine / x-gemini-api-key)
                             ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                      Express API Proxy Server (server.ts)                  │
│                                                                            │
│  • Security Middlewares: Origin/Referer 검증 · 삼중 티어 Rate Limiting     │
│  • GET  /healthz · /api/health       (Cloud Run 헬스 & no-store live 버전) │
│  • GET  /api/tts/neural              (96k뉴럴·웜풀·WordBoundary·24MB)  │
│  • GET/POST /api/free-ai/status|logs|health-check|report-telemetry|recover │
│  • GET/POST /api/free-ai/opencode/models|sync-models|test-key          │
│  • GET  /api/weather|/api/weather/search (사설 IP 차단·좌표 검증 날씨 프록시)│
│  • GET  /api/apk/info                (디스크 검증 기반 live APK 메타)      │
│  • GET  /api/dictionary/lookup       (FreeDictionary + Wiktionary + AI)    │
│  • POST /api/ai/pronunciation-report (3MB JSON · 오디오 MIME 검증 + 무료AI)│
│  • POST /api/ai/roleplay/chat|report (AI 원어민 대화 & 스키마 정규화 응답) │
│  • POST /api/ai/generate-vocab|explain|recommend-goals|generate-custom-nags│
│    └── Active Pool (6): OVHcloud · Kilo · Pollinations · CF · LLM7 · MLVoca│
│    └── Standby Pool(6): OVH Qwen·OSS120B · Kilo 550B · MLVocaTiny · Zen·Nano│
│    └── Optional BYOK Gemini: gemini-4-hydrogen -> gemini-3.1-flash-lite    │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 주요 계층별 구성 요소

### 1. 프론트엔드 UI & 모바일 안전 영역/뷰포트 적응 (`/src/components`, `/src/services/deviceViewportService.ts`, `/src/index.css`)
- **`deviceViewportService.ts` & 통합 Safe-Area/Fluid CSS 계약**:
  - `initDeviceViewportCalibration()`이 `visualViewport`·`orientationchange`·`focusin/focusout`·`env(safe-area-inset-*)` 프로브와 Android WebView/Standalone APK(폰·태블릿) 폴백을 결합해 `--wl-vvh`, `--wl-font-scale`, `--wl-safe-top/bottom/left/right`, `--wl-bottom-clearance`, `--wl-audio-bar-h`를 실시간 동기화합니다.
  - 방향별 기준 높이(`baselineHeightByOrientation`)로 `interactive-widget=resizes-content` 및 `Keyboard.resize="body"` 환경의 가상 키보드를 정확히 감지해 하단 4탭 바를 자동 숨기고 키보드 입력 중 폰트 스케일 점프를 방지하며, 전 팝업 모달·바텀 시트·전체화면 뷰에 `.wl-modal-backdrop`/`.wl-modal-panel`, `.wl-bottom-sheet-backdrop`/`.wl-bottom-sheet-panel`, `.wl-fullscreen-safe` 규격을 적용합니다.
- **`FirstUserGuideModal.tsx`**:
  - 첫 방문 시 자동 실행되며 상단 `Navbar`의 `?` 도움말 버튼으로 언제든 재열기 가능한 4단계 인터랙티브 온보딩 모달(이름/일일 목표 빠른 설정 · 라이브 속도 연동 지시봉 체험 · 핵심 모드 즉시 이동 · 펫/3계층 저장 안내).
- **`TodayHub.tsx` & `FocusRoutinePlayer.tsx`**:
  - 초기 진입 시 즉시 로드되는 초심자 친화형 홈 허브와 3단계 집중 루틴 플레이어(`듣고 뜻 확인 → 4지선다 회상 → 발음/자가 평가`).
  - 루틴 시작 시 `sessionQueue`를 스냅샷해 SM-2 등급 반영 중 카드가 밀리거나 누락되지 않습니다.
- **`PronunciationModal.tsx`, `ShadowAudioRecorder.tsx` & `PronunciationCorrectionReport.tsx`**:
  - DTW 기반 실시간 파형 비교(`audioWaveformUtils.ts`), 음절 구간 슬라이스 즉시 재생(`readyState >= 1` 가드), 구강 단면도 SVG(`MouthArticulationDiagram`), 최소대립쌍 연속 듣기를 제공합니다.
  - **3단계 시각 피드백·3스텝 가이드 아이콘 & 90점↑ 발음 콤보 미터(v4.20.0~v4.21.1):** 점수 구간별 애니메이션(`>=80` 통과 팝 / `50~79` 보완 넛지 / `<50` 재도전 쉐이크), `듣기 → 따라 말하기 → 교정` 가이드 아이콘, 클릭 가능한 단어 칩, 그리고 90점↑ 연속 달성 시 단계별 콤보 미터(`1연속 점화 → 2연속 펫 연동 → 3연속↑ FEVER`)가 `studentGamificationService` 학생 EXP 및 `petCompanionService`(`pronunciation_combo`) 펫 보너스/기분 트렌드와 실시간 연동됩니다.
  - `recognitionRef` 단일 초기화, `recordingSessionRef`/`isMountedRef` 가드, 언마운트/타깃 전환 시 `SpeechRecognition`/`MediaRecorder`/마이크/로컬 `blob:` URL 완전 회수, 그리고 `AbortController` + 디바운스(`60ms`/`250ms`) 기반 AI 음소 리포트 경합 방지를 보장합니다.
- **`ShadowingQuizView.tsx`**:
  - `phaseRef`/`transcriptRef` 최신화로 음성 인식 콜백의 오래된 클로저 버그를 차단하고, 언마운트/세션 종료 시 타이머와 `blob:` ObjectURL을 모두 회수합니다.
- **`StatsDashboard.tsx` & `JsonBackupModal.tsx`**:
  - `React.lazy`로 분리된 3탭 통계 대시보드와 `localStorage` 5MB 용량 게이지·원클릭 **JSON 백업 후 캐시 정리** 모달.
- **`ErrorBoundary.tsx` & 비차단 알림**:
  - `alert()` 없이 온스크린 토스트/인라인 배너를 표준으로 사용하며, 캐시 초기화 시에도 `wordloop_gemini_api_key`와 `wordloop_ai_engine_mode` 설정을 안전하게 보존합니다.

### 2. 3계층 스토리지 & SM-2 학습 엔진 (`/src/services`, `/electron`)
- **`persistentStorageEngine.ts` — 3계층 영속성 & 로컬 파일 시스템 동기화 드라이버**:
  - **Tier 1 (동기 부트스트랩/종료 캐시):** `localStorage`에서 Base64 이미지(`momPhotoUrl`/`dadPhotoUrl`)를 제거해 `momPhotoRef`/`dadPhotoRef` 참조 키만 남기고 `< 100KB`를 유지해 `beforeunload`/`pagehide` 동기 저장 성능을 보장합니다.
  - **Tier 2 (IndexedDB `wordloop_state_db`):** `kv`(`primary_state_v3`), `media`(사진 Blob & 캐시된 `ObjectURL`), `snapshots`(Gzip 일일 스냅샷 최대 7일 회전), `handles`(`FileSystemDirectoryHandle` 영구 보관) 스토어로 5MB 한계를 근본 해소하고 `navigator.storage.persist()` 영구 보존 권한을 요청합니다.
  - **Tier 3 (로컬 폴더 & Electron 네이티브 FS IPC):** 브라우저 File System Access API 및 `electron/main.cjs`(`native:fs:*`) 샌드박스 핸들러를 통해 지정 폴더 내 `wordloop-sync-latest.json.gz`, `snapshots/wordloop-YYYY-MM-DD.json.gz`(7일 회전), `media/`에 체크섬 변경 감지(Dirty-Check) 기반으로 원자적(`.tmp -> rename`) 저장합니다.
  - **무손실 부팅 이전 & 캐시 초기화 복구:** `migrateAndHydrateOnBoot()`가 기존 `localStorage` Base64 이미지를 `media` Blob으로 추출·경량화하고, 캐시 초기화 감지 시 IndexedDB → 동기화 폴더 순으로 자동 복구하며 권한 재확인이 필요할 경우 1-클릭 복구 배너를 표시합니다.
- **`deviceStorageService.ts` — Compact v2 델타 & Schema v3 Gzip 엔진**:
  - `BUILT_IN_VOCAB_ID_PREFIXES` 및 `BUILT_IN_SENTENCE_ID_PREFIXES` 판별을 통해 기본 3,210단어는 진도 델타만 저장하고, `CompressionStream('gzip')` 기반 `.json.gz` 내보내기 및 `parseAndPreviewBackupBytes()`를 통해 Schema v1/v2/v3 백업(펫 상태, `pronunciationBonusExp`, `pronunciationCombo` 포함)을 모두 검증·병합하며, IndexedDB `primary_state_v3`·일일 스냅샷·로컬 폴더 복구까지 동일하게 영속화합니다.
- **`autoSavePersistenceService.ts`**:
  - 페이지 이탈(`beforeunload`/`visibilitychange`) 긴급 스냅샷(`wordloop_emergency_exit_snapshot`) 저장 시에도 `DEFAULT_VOCAB`/`DEFAULT_SENTENCES`를 전달해 Compact v2 경량 포맷을 유지합니다.
- **`srsEngineService.ts` & `cognitiveGameEngine.ts`**:
  - `srsEngineService.ts`의 SM-2 알고리즘(`easeFactor`, `intervalDays`, `repetitions`, `nextReviewAt`)과 `cognitiveGameEngine.ts`의 인지 인터리빙 큐(`buildAdaptiveVocabQueue`, `buildAdaptiveSentenceQueue`), 반응속도 기반 ZPD 5단계, 3단계 비계 힌트, JOL 4사분면 보정, 유사도 기반 혼동 보기 추출이 16종 학습 게임과 양방향 연동됩니다.

### 3. 백엔드 API 프록시 & 가중치 기반 12종 키리스 무료 AI 풀 (`freeAiRegistryCore.ts`, `server.ts`, `freeAiService.ts`, `FreeAiStatusDashboard.tsx`, `FreeAiSystemLogsTab.tsx`)
- **활성 6대 + 예비 6대 무료 AI 레지스트리 및 가중치 자동 로테이션 (`freeAiRegistryCore.ts`)**:
  - **활성 6대 풀**: `ovhcloud_free`(Gemma 4/Mistral/DeepSeek V4.1), `kilo_free`(kilo-auto/free), `pollinations`(openai/GPT-OSS), `cloudflare_free`(Llama 3.2 3B), `llm7_free`, `mlvoca`(DeepSeek R1 1.5B).
  - **예비 6대 풀**: `ovhcloud_qwen`(Qwen 3.6 35B), `kilo_nemotron`(Nemotron 550B/ERNIE), `ovhcloud_gptoss`(GPT-OSS 120B/Llama 3.3 70B), `mlvoca_tiny`(TinyLlama), `opencode_zen`(MiMo V2.6 Flash/DeepSeek V4.1/Big Pickle), `chrome_builtin`(온디바이스 Gemini Nano).
  - **소프트 로테이션 가중치 산정 공식 (`computeSoftReliabilityAdjustment`, `computeProviderRotationWeight`)**: 각 엔진의 시간당/일일 잔여 사용량 비율(`48%`)·지수가중 이동평균 응답 속도(`27%`)·라플라스 스무딩 신뢰도(`25%`)를 합산하고 429 쿨다운·장애 감점을 반영한 뒤, 누적 실패율 `3%` 이하(0% 무장애 근접) 엔진에 검증 횟수에 비례한 소프트 우대 가산점(최대 `+16점`), 실패율 증가/연속 실패 누적 엔진에 점진적 감쇠(최대 `-35점`)를 적용합니다. `selectWeightedProviders()`는 `healthy → degraded → cooldown` 3티어 우선순위 분리 후 각 티어 내에서 `weight^1.4` 확률적 가중 비복원 추출과 황금비 위상 시드로 트래픽을 분산합니다.
- **24시간 일일 생존 점검 · 호출 실패 즉시 재검증 · 자동 격리 및 예비 풀 승격**:
  - 서버 부팅 6초 후 및 1시간 간격 스케줄러가 24시간 주기로 전 네트워크 엔진 생존 점검을 실행하며(정적 웹 환경에서는 `runClientSideDailyCheckIfDue()`가 클라이언트 측 일일 점검 수행), 동일 호스트 공유 엔드포인트(`ovhcloud_*` 등)는 호스트별 그룹화로 지연 간격을 두고 점검해 자체 429 버스트를 방지합니다.
  - 실시간 호출 실패 시 45초 디바운스 비동기 재검증 프로브가 즉시 작동하며, **3회 연속 실패** 또는 **최초 실패 후 24시간 이상 연속 불통** 조건 충족 시 해당 엔진을 격리(`quarantined`)하고 건강한 예비 엔진을 `active`로 승격합니다. 복구 시 대체 파트너의 `replacedFromProviderId`까지 연쇄 정리합니다.
  - 서버 영속 상태는 `.data/free-ai-registry.json` 경로 경계 검증 및 `.tmp -> renameSync` 원자적 쓰기로 보존됩니다.
  - **시스템 로그 추적 및 최근 30건 뷰 (`FreeAiSystemLogsTab.tsx` · `GET /api/free-ai/logs`)**: 소프트 로테이션(`weighted_rotated`), 요청 중 장애 대체(`failover_rotated`), 429 분산(`rate_limit_rotated`), 예비 풀 승격(`auto_replaced`), 복구/점검 이력을 이전 엔진 → 교체 엔진 전환 정보와 함께 기록해 전용 탭에서 최근 30건까지 조회할 수 있습니다.
- **선택적 개인 Gemini SDK (`@google/genai`) 및 엄격 BYOK 격리**:
  - `generateGeminiContent()`가 `["gemini-4-hydrogen", "gemini-3.1-flash-lite"]` 폴백 체인으로 호출하며, `gemini_byok` 모드에서는 개인 키 누락·인증 실패(`401`/`429`) 시 서버 키나 가짜 성공으로 우회하지 않습니다.
- **동적 버전/APK 메타데이터 & 스키마 정규화**:
  - `package.json`에서 버전(`4.28.1`)과 `computeVersionCodeFromSemver()` 기반 `SERVER_VERSION_CODE`(`42801`)를 동적 산출해 `/api/health`(`Cache-Control: no-store`)와 `/api/apk/info`(`sanitizeObjectDeep` 정화 포함)에 일관되게 응답하며, 래핑 JSON 배열 언래핑(`unwrapArrayFromAiPayload`) 및 롤플레잉/음소 필드 정규화를 양단에 적용합니다.
  - `src/utils/serverHelpers.ts`에 서버·단위테스트 공용 순수 헬퍼 15종을 분리해 `tests/*.test.ts`(21 suites / 77 tests)와 동일한 검증 로직을 재사용합니다.
  - 정적 웹 배포(GitHub Pages) 시 `vendor-react` 청크(`react`, `react-dom`, `scheduler`) 통합으로 ESM 순환 참조 부팅 오류를 차단하며, `/api/*` HTML 404 응답 시 `safeParseApiJson()`으로 안전 폴백합니다.

### 4. 레트로 아케이드 Web Audio 효과음(SFX) 아키텍처 (`sfxEngine.ts`)
- **`sfxEngine.ts`**: `getSharedAudioContext()` 싱글톤과 `DynamicsCompressorNode` 리미터, 필터링 노이즈 버퍼를 활용해 100% 오프라인 제로 에셋으로 **5개 동작 영역(`quiz`, `card`, `voice`, `game`, `ui`) 28종 액션**에 어울리는 레트로 아케이드 사운드를 합성합니다.
- **기존 오디오 엔진 통합 및 컨텍스트 누수 방지**: `soundEffectService.ts`(레벨업 3종), `petSoundEffects.ts`(펫 반응음), `cognitiveGameEngine.ts`(인지게임 단서음)가 `sfxEngine`의 통합 ON/OFF 및 마스터 볼륨 설정을 따르며, `WordMatchGame`·`WordBlockGame`·`ShadowingQuizView`의 개별 `AudioContext` 생성을 싱글톤 호출로 일원화했습니다.

### 5. 확인 후 자동 셀프 교체 업데이트 파이프라인 (`githubUpdateService.ts`, `UpdateNotificationBanner.tsx`, `electron/main.cjs`)
- **다중 감지 · 확인 우선 아키텍처**: `checkForUpdates()`가 라이브 서버(`/api/health`, `no-store`), GitHub Releases API, 대기 중인 Service Worker(`registration.waiting`)를 병렬 조회하고, 새 버전이 감지되면 `UpdateNotificationBanner`를 통해 사용자에게 먼저 알립니다.
- **안전 백업 후 환경별 셀프 교체 (`runSelfReplacingUpdate`)**: 사용자가 명시적으로 확인한 경우에만 ① `flushEmergencyAppState` + IndexedDB 백업 저장 → ② 웹/PWA(`Cache Storage` 삭제 + `SKIP_WAITING` + 무캐시 `location.replace`), Electron(`native:updater:downloadAndReplace` URL allowlist·리다이렉트·`MZ`/`PK` 매직바이트 검증 후 `/S` 무인 인스톨러 또는 `clearCacheAndReload`), Android(`ReadableStream` 실시간 진행률 및 `PK` 검증 APK 다운로드)로 안전하게 셀프 교체를 수행합니다.
