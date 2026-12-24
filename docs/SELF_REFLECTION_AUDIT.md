# WordLoop 자아성찰 및 심층 시스템 감사 보고서 (Self-Reflection & Deep Audit)

**문서 작성일:** 2026-12-24  
**대상 버전:** WordLoop v4.28.1 (`42801`)  
**감사 범위:** 8차 전수 자아성찰 및 심층 보안/안정성 감사(셔플 편향 제거 · 라이트너 프로토타입 방어 · 점수 `NaN` 방지 · RFC-4180 CSV 파싱 · `.json.gz` 파일 업로드 · 타이머/음성/Web Audio 누수 정리 · 필터 초기화·라벨 정합 · 전 문서/버전 동기화)

---

## Executive Summary (총괄 요약)

v4.28.1에서는 `v4.24.0 ~ v4.28.0`(3D 수첩 넘기기, 영어 발음 정제/청킹/`WordBoundary`, 새 브랜드 아이콘, 루미의 학습 방 환경음 4종·간식 연출, 96kbps 받아쓰기 드릴, 단어장·퀴즈 정리 및 통합 학습 설정 드로어) 이후 누적된 **보안·정합성·리소스 수명주기·문서 드리프트**를 전수 감사해 일괄 수정했습니다. 주요 개선 사항으로 **(1) `QuizMode` 비편향 Fisher-Yates 셔플 전환 및 저장 데이터 안전 파싱(`sanitizeLeitnerBoxes`, `parseSafeNonNegativeInt`)**, **(2) RFC-4180 CSV 인용 필드 파서(`parseCsvRow`) 적용 및 `.json.gz` 직접 업로드 허용**, **(3) 모달 타이머·음성·Web Audio 동적 노드(`onended` disconnect) 누수 제거**, **(4) 필터 초기화·`homeViewMode` 저장·`CurriculumExplorerModal` 태그 연동·전체 초기화 키 누락·`9종 실전 퀴즈` 라벨 정합화**, **(5) 의존성 취약점 점검(`bun audit`: 338개 패키지 취약점 0건) 및 `docs/` 10종 문서·`README.md`·`server.ts` 폴백 버전 전면 동기화**를 완료했습니다. Phase 9 회귀 테스트(`TS-21`)를 포함해 **21개 스위트(77개 단위테스트) 전수 통과**를 유지합니다.

---

## 0. 금번 v4.9.0 ~ v4.28.1 자아성찰 감사 및 수정 내역

### -0.11 8차 심층 감사 — 데이터 안전 파싱 · 셔플 공정성 · CSV 인용 필드 · 타이머/Web Audio 수명주기 · 상태/라벨 정합 & 전 문서 현행화 (`studyFilterUtils.ts`, `QuizMode.tsx`, `DictationDrillModal.tsx`, `StudyOptionsDrawerModal.tsx`, `VocabList.tsx`, `roomAmbienceService.ts`, `Navbar.tsx`, `TodayHub.tsx`, `App.tsx`, `server.ts`, `tests/phase9-audit-regression.test.ts`, `/docs/*`)
- **발견한 결함:**
  1. **라이트너 상자 raw `JSON.parse` 및 스피드 최고점 `NaN` 위험 (`QuizMode.tsx`):** `localStorage`에서 읽은 `wordloop_leitner_boxes`를 예약 키(`__proto__`, `constructor`, `prototype`) 필터 및 상자 범위(`1~5`) 검증 없이 상태에 반영했고, `wordloop_speed_quiz_highscore`도 `Number.isFinite`·비음수 검사 없이 `parseInt`만 수행했습니다.
  2. **편향된 셔플 정렬 (`QuizMode.tsx`):** `applyQuizStudyOptions`와 `startSpeedQuiz` 2곳에서 `.sort(() => 0.5 - Math.random())`을 사용해 순열 분포 편향이 존재했습니다.
  3. **CSV 인용 필드 훼손 및 `.json.gz` 선택 불가 (`App.tsx`, `VocabList.tsx`):** `handleImportData` CSV 분기가 `line.split(',')`을 사용해 쉼표/이스케이프 따옴표(`""`)가 포함된 문장을 잘못 분할했고, `VocabList` 파일 입력의 `accept` 속성이 `.json,.csv`에 머물러 압축 백업(`.json.gz`)을 직접 고를 수 없었습니다.
  4. **중첩 타이머·음성 미리듣기·Web Audio 동적 노드 잔존 (`DictationDrillModal.tsx`, `StudyOptionsDrawerModal.tsx`, `roomAmbienceService.ts`, `App.tsx`):** 받아쓰기 모달의 중첩 포커스 타이머와 언마운트 시 음성 정지, 드로어 닫힘/언마운트 시 테스트 재생 정지, `App.tsx` 토스트 타이머 refs, `roomAmbienceService`의 풀벌레·장작불 동적 노드 `onended` disconnect가 누락되어 있었습니다.
  5. **필터 초기화·`homeViewMode` 저장·태그/초기화 키·퀴즈 개수 라벨 불일치 (`VocabList.tsx`, `App.tsx`, `Navbar.tsx`, `TodayHub.tsx`):** `전체 초기화`가 `showEduTag`를 남겨 배지 숫자가 `1`로 유지되었고, 외부에서 `sortOrder`를 `'random'`으로 전환해도 랜덤 시드가 갱신되지 않았으며, `featuredRandomSentence`가 필터된 목록 밖 문장을 유지할 수 있었습니다. 또한 `App.tsx`의 일부 경로가 `setHomeViewMode('list')` 직접 호출로 저장소 동기화를 건너뛰고 `CurriculumExplorerModal`에 `showEduTag={true}`를 고정했으며 `handleResetAllData`가 필터/라이트너/최고점 키를 누락했습니다. `Navbar`/`TodayHub`에는 실제 9개 모드와 달리 `'8종 실전 퀴즈'`가 남아 있었습니다.
  6. **광범위한 버전/문서 드리프트 (`server.ts`, `README.md`, `/docs/*`):** `server.ts` 폴백(`4.22.1`), `SECURITY_REPORT.md`/`DLL_SPECS.md`/`PLAYSTORE_LAUNCH_GUIDE.md`(`v4.22.1`), `SELF_REFLECTION_AUDIT.md`(`v4.23.0`), `ARCHITECTURE.md`/`USER_GUIDE.md`(`v4.25.0`), `README.md`(`4.25.0`·구 테스트 수) 등이 실제 코드와 어긋나 있었습니다.
- **적용한 해결책:**
  - `src/utils/studyFilterUtils.ts`에 `shuffleArrayFisherYates`, `sanitizeLeitnerBoxes`(단위테스트 중 `Number(null) === 0` 함정까지 검출해 `null`/`undefined`/`boolean`/빈 문자열 차단), `parseSafeNonNegativeInt`, `parseCsvRow` 순수 헬퍼 4종을 신설하고 `QuizMode.tsx`·`App.tsx`에 일괄 적용했습니다.
  - `DictationDrillModal.tsx`(`focusTimerRef` 및 언마운트 정지), `StudyOptionsDrawerModal.tsx`(닫힘/언마운트 테스트 음성 정지 및 `hasOwnProperty` 검사), `roomAmbienceService.ts`(동적 오실레이터/버퍼 노드 `onended` disconnect), `App.tsx`(`randomLaunchToastTimerRef`, `recoveryToastTimerRef`, `handleSetHomeViewMode('list')`, `showEduTag` 전달, 전체 초기화 키 완결)를 보강했습니다.
  - `VocabList.tsx`(`.json,.json.gz,.gz,.csv` 허용, 외부 랜덤 시드 갱신, 필터된 `featuredRandomSentence` 동기화, `showEduTag` 동반 초기화), `Navbar.tsx`/`TodayHub.tsx`(`9종 실전 퀴즈`), `server.ts` 폴백(`4.28.1`)을 교정하고 `tests/phase9-audit-regression.test.ts`(`TS-21`, 5건)를 추가했습니다.
  - `bun audit`(338개 패키지 취약점 0건), 정적 싱크 검색(`dangerouslySetInnerHTML`/`innerHTML`/`eval`/`new Function`/`window.open`/`alert` 0건) 및 `/docs/*` 전 문서·`README.md`를 `v4.28.1 (42801)`로 동기화했습니다.

### -0.10 v4.23.0 구조 개선 — 3,210단어/문장 가상 스크롤 전환 & 취약 단어 집중 복습 덱 (`VocabList.tsx`, `virtualGridUtils.ts`, `srsEngineService.ts`, `FocusRoutinePlayer.tsx`, `TodayHub.tsx`, `App.tsx`, `tests/phase3-weak-deck-virtual.test.ts`)
- **해소한 구조적 한계:**
  1. **3,210개 단어/문장 DOM 누적 증가:** 기존 `displayLimit` + `IntersectionObserver` 방식은 스크롤할수록 수백~수천 개의 카드 DOM 노드가 영구 누적되어 모바일 메모리·레이아웃 비용이 증가했습니다.
  2. **취약 어휘 집중 재학습 동선 부재:** SM-2 `lapseCount`와 `again`/`hard` 평가 데이터가 존재해도 사용자가 오답·취약 단어만 즉시 모아 재도전하는 전용 덱과 세션 내 재큐잉 루프가 없었습니다.
- **적용한 해결책:**
  - `VocabList.tsx`를 `useWindowVirtualizer` + `groupIntoVirtualRows()`(모바일 1열 / 태블릿·데스크톱 2열) 기반으로 전면 전환하고 행 간격을 `pb-4` 내부 패딩으로 유지해 인라인 파형 확장 시에도 높이를 정확히 재측정하도록 설계했습니다(실제 DOM 카드 수 안내 + 안전 영역 위 `맨 위로` 버튼 포함).
  - `srsEngineService.ts`에 `isWeakVocabItem`, `computeWeakWordScore`, `getWeakWordReasonLabel`, `getWeakWordStats`, `buildWeakWordReviewDeck`을 추가하고 `FocusRoutinePlayer`(`mode="weak"`, `again` 시 1회 자동 재큐잉), `TodayHub`(`취약 단어 집중 복습`), `VocabList`(`취약 단어만` 토글·바로가기), `App.tsx`에 연결했습니다.
  - `tests/phase3-weak-deck-virtual.test.ts`(`TS-15`) 4건 검증을 추가해 **15개 스위트 / 45개 테스트 100% 통과**를 확보했습니다.

### -0.9 7차 심층 감사 — 음성 선점 `onCancel` · OS 보이스 비동기/성별 경계 추론 · 혼합 언어 검색 · OpenCode 키/뉴럴 TTS 하드닝 · `serverHelpers` 분리 & 41개 단위테스트 (`speechService.ts`, `neuralVoices.ts`, `VocabList.tsx`, `vocabSearchUtils.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`, `serverHelpers.ts`, `server.ts`, `tests/*.test.ts`)
- **발견한 결함:**
  1. **음성 미리듣기/발화 선점 시 재생 UI 고착 (`speechService.ts`, `VoiceSelectorPanel.tsx`, `AudioSettingsModal.tsx`, `PronunciationModal.tsx`, `InlinePronunciationWaveform.tsx`, `SentenceShadowingGame.tsx`, `VocabList.tsx`):** 하나의 `speakWithCallbacks()` 재생 도중 다른 버튼이 새 발화를 시작하거나 `stop()`/`pause()`가 호출되면 이전 발화의 `onEnd`/`onError`가 호출되지 않아 버튼이 영구히 "재생 중" 상태로 남을 수 있었고, `VoiceSelectorPanel`에서 현재 미리듣기 중인 음성을 다시 눌러 정지할 수 없었습니다.
  2. **비동기 OS 보이스 로딩 미통지 & 성별 추론 오탐 (`speechService.ts`, `AudioPlayerBar.tsx`, `neuralVoices.ts`):** `window.speechSynthesis.onvoiceschanged` 발생 시 `subscribe` 리스너에게 알리지 않아 비동기 로드된 OS 보이스가 UI에 반영되지 않았으며, `inferOsVoiceGender()`가 단순 `.includes()`를 사용해 `"Custom Generic Synthesizer"`가 `"tom"`에 매칭되어 남성으로 오분류되고 `"woman"`이 `"man"`에 오매칭될 위험이 있었습니다(단위테스트 `TS-08`에서 직접 검출).
  3. **혼합 언어 검색 대소문자 불일치 & 정렬 null 안전성 (`VocabList.tsx`, `vocabSearchUtils.ts`):** 한글 뜻 속에 포함된 대문자 영문 약어(`AI`, `SNS`, `IT`)가 소문자 검색어와 불일치하거나 `null`/`undefined` 필드 정렬 시 런타임 오류가 발생할 수 있었습니다.
  4. **OpenCode Zen 비유효 개인 키 처리 미흡 (`server.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`):** 잘못된 형식의 `x-opencode-api-key`가 들어와도 서버/클라이언트에서 사전 `400` 거절하지 않거나, 개인 키 인증이 실제로 사용되지 않은 응답에서도 개인 키가 저장될 수 있었습니다.
  5. **뉴럴 TTS 프록시 중복 호출·메모리 상한 부재 & 입력 살균 경계 버그 (`server.ts`, `src/utils/serverHelpers.ts`):** `/api/tts/neural`에서 발음 불가 구두점 문자열(`"..."`)을 업스트림으로 넘기거나, 동시 동일 문장 요청이 중복 합성되며, MP3 캐시가 바이트 예산 없이 항목 수만 제한했습니다. 또한 `sanitizeInputText`의 인라인 핸들러 정규식에 단어 경계(`\b`)가 없어 `"lesson=2"` 같은 정상 학습 문구가 훼손될 수 있었고, 순수 서버 헬퍼들이 `server.ts`에 인라인 중복되어 단위테스트 재사용이 어려웠습니다.
- **적용한 해결책:**
  - `speechService.ts`에 `onCancel?: () => void`, `activeSpeakCancelCallback`, `flushCancelledSpeakCallback()`을 도입하고 `VoiceSelectorPanel`(재클릭 토글 정지 포함)·`AudioSettingsModal`·`PronunciationModal`·`InlinePronunciationWaveform`·`SentenceShadowingGame`·`VocabList` 호출부에 일괄 연동했습니다.
  - `loadVoices(emitNotify = false)`와 `onvoiceschanged = () => this.loadVoices(true)`를 연결하고 `AudioPlayerBar`가 `subscribe` 시 보이스 목록을 갱신하도록 수정했으며, `neuralVoices.ts`의 `inferOsVoiceGender()`를 단어 경계 정규식 `hasHint()` 및 남/여 배제 규칙으로 교정했습니다.
  - 공용 `src/utils/vocabSearchUtils.ts`(`matchesVocabSearchQuery`)를 신설해 `VocabList.tsx`의 검색과 null 안전 정렬을 통일했습니다.
  - 공용 `src/utils/serverHelpers.ts`(15개 순수 헬퍼)를 분리해 `server.ts`와 테스트가 단일 소스를 공유하도록 정리하고, `sanitizeInputText`의 `\bon\w+\s*=` 경계 수정, OpenCode 키 형식 검증(`400` 응답 & 클라이언트 사전 검증·`usedPersonalKey` 저장 가드), `/api/tts/neural`의 `hasSpeakableTtsText`·단일비행(`neuralTtsInFlight`)·`24MB` 바이트 예산 LRU 캐시, `SERVER_APP_VERSION` 동적 계산(`computeVersionCodeFromSemver`)을 적용했습니다.
  - `docs/TEST_SCENARIOS.md` 및 `tests/*.test.ts`로 Phase 1(`TS-01~TS-06`, 18건) → Phase 2(`TS-07~TS-14`, 23건) 총 **14개 스위트 / 41개 단위테스트 100% 통과**를 확보했습니다.

### -0.8 6차 심층 감사 — 발음/녹음 수명주기 누수 · 마이크 권한 폴스루 · stale prop · 펫 콤보 기분/트렌드 누락 · 3계층 콤보/EXP 영속성 완결 & 전 문서 현행화 (`PronunciationModal.tsx`, `ShadowAudioRecorder.tsx`, `petCompanionService.ts`, `studentGamificationService.ts`, `deviceStorageService.ts`, `persistentStorageEngine.ts`, `ErrorBoundary.tsx`, `App.tsx`, `/docs/*`)
- **발견한 결함:**
  1. **음성인식·녹음·스트림·타이머·ObjectURL 언마운트/전환 누수 및 stale prop (`PronunciationModal.tsx`):** `App.tsx`가 모달 종료 시 조건부 언마운트(`pronunciationModalText !== null`)를 수행하지만 `[isOpen]` 클린업에 `SpeechRecognition.abort()`, `startRecoTimerRef`, `mediaRecorder.onstop=null` + `stop()`, `mediaStream` 트랙 해제, `repeatTimerRef` 해제가 빠져 있었고, `SpeechRecognition` 초기화가 `[targetText]`에 묶여 랜덤 퀴즈 전환 시 구 인스턴스를 해제하지 않고 재생성하고 있었습니다. 또한 `getUserMedia` 거부 `catch` 블록에 `return`이 없어 권한 거부 배너가 뜬 상태에서도 30ms 뒤 `recognition.start()`가 호출되었고, `<AudioWaveform>`에 `currentTargetText` 대신 초기 prop `targetText`가 전달되었으며, `URL.createObjectURL(audioBlob)` 로컬 녹음 스니펫 URL이 삭제/3건 초과 교체/언마운트 시 `revokeObjectURL`되지 않고 있었습니다.
  2. **섀도우 녹음기 취소 후 비동기 평가 오작동 & ObjectURL 누수 (`ShadowAudioRecorder.tsx`):** `cleanup()`이 `mediaRecorder.onstop = null` 없이 `stop()`만 호출해 타깃 전환이나 언마운트 직후 `onstop`이 늦게 실행되며 `onScoreEvaluated`(발음 콤보 처리)를 잘못 호출하고 `blob:` URL을 회수하지 않는 문제가 있었습니다.
  3. **펫 기분 지표·7일 트렌드 내 `pronunciation_combo` 누락 (`petCompanionService.ts`):** `getPetSentimentIndicator`의 `hasStudiedToday`와 최근 성취 배지에 `pronComboCount`/`'pronunciation_combo'` 분기가 없었고, `buildPetMoodTrend7Days`와 `rewardPetStudyAction`의 `todayActionsCount`에서도 `pronComboCount`가 빠져 콤보 달성일이 기분 차트에 충분히 반영되지 않았습니다.
  4. **3계층 저장소·백업 복원·긴급 초기화에서 발음 콤보·보너스 EXP 누락 (`studentGamificationService.ts`, `deviceStorageService.ts`, `persistentStorageEngine.ts`, `ErrorBoundary.tsx`, `App.tsx`):** `pronunciationBonusExp`와 `pronunciationCombo`가 `localStorage`에만 저장되고 `WordLoopBackupPayload`(JSON v2/v3), `PrimaryStateRecord`(`primary_state_v3`), 일일 Gzip 스냅샷, 로컬 폴더 동기화, 부팅 자동 복구에 포함되지 않아 캐시 삭제 복구 및 백업 복원 시 유실되었습니다. 또한 `ErrorBoundary.handleClearCacheAndReload`와 `App.handleResetAllData`에 펫/콤보/발음기록/확인레벨 키 일부가 빠져 있었으며, `App.handleImportData`가 v3 압축 백업·`petState`·`useCallback` 의존성을 온전히 다루지 못했습니다.
  5. **문서 드리프트 (`/docs/*`, `README.md`, `server.ts`):** `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `USER_GUIDE.md`, `docs/README.md`, `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, 루트 `README.md`가 `v4.19.1`에 머물러 있었습니다.
- **적용한 해결책:**
  - `PronunciationModal.tsx`에 `recognitionRef`/`startRecoTimerRef`/`localAudioBlobUrlsRef` 기반 단일 초기화 및 완전 클린업, `getUserMedia` 실패 시 즉시 `return`, `targetText={currentTargetText}`, 스니펫 삭제/축출/언마운트 `revokeObjectURL` 회수를 적용하고 콤보 저장 로직을 `studentGamificationService.ts` 공용 API로 통합했습니다.
  - `ShadowAudioRecorder.tsx`에 `recordingSessionRef`/`isMountedRef`/`userAudioUrlRef` 가드와 `ondataavailable/onstop` 해제를 도입해 취소·언마운트 후 고아 평가 및 `blob:` 누수를 원천 차단했습니다.
  - `petCompanionService.ts`의 `hasStudiedToday`, 최근 성취 배지(`'pronunciation_combo'`), `todayLedgerUnits`, `todayActionsCount`에 `pronComboCount`를 통합 반영했습니다.
  - `studentGamificationService.ts`, `deviceStorageService.ts`, `persistentStorageEngine.ts` 전반에 `pronunciationBonusExp` 및 `pronunciationCombo` 정화·직렬화·스마트 병합·IndexedDB/폴더 복구 파이프라인을 통합하고, `ErrorBoundary` 및 `App.tsx`(`handleResetAllData`, `handleImportData` v1/v2/v3/.gz 통합 및 의존성 완결)를 보완했습니다.
  - `/docs/*` 전 문서 및 루트 `README.md`, `server.ts` 폴백 버전을 `v4.21.1 (42101)` 기준으로 동기화했습니다.

### -0.7 5차 심층 감사 — 리사이즈 모드 가상 키보드 감지 · 태블릿 안전영역 · 온보딩 320px/스토리지 · 초기화 완결성 & 전 문서 현행화 (`deviceViewportService.ts`, `FirstUserGuideModal.tsx`, `ErrorBoundary.tsx`, `App.tsx`, `server.ts`, `/docs/*`)
- **발견한 결함:**
  1. **리사이즈 모드 가상 키보드 감지 사각지대 및 폰트 점프 (`deviceViewportService.ts`):** `index.html`의 `interactive-widget=resizes-content` 및 Android Capacitor의 `Keyboard.resize: "body"` 활성화 시 가상 키보드가 올라오면 `window.innerHeight`와 `visualViewport.height`가 동시에 축소되므로 기존 `layoutHeight - visualHeight > 135` 조건만으로는 키보드 열림을 감지하지 못해 하단 4탭 바가 키보드 위에 남아 있었습니다. 또한 키보드 열림으로 `visualHeight`가 줄어든 상태에서 `computeFluidFontScale()`를 호출해 입력 도중 전체 UI 글자 크기가 축소 점프했고, Android 독립 앱 안전 여백 폴백이 `isMobile(<768px)`에만 제한되어 Android 태블릿 APK의 상단 핀홀/제스처 바 보호가 빠져 있었습니다.
  2. **첫 사용자 가이드 닫힘 상태 동기 읽기·포커스 잔존·320px 푸터 넘침 (`FirstUserGuideModal.tsx`):** 모달이 닫혀 있는 동안에도 렌더마다 `loadPetState()`가 동기 `localStorage` 읽기를 수행했고, 1단계 이름 입력 후 다음 단계로 이동 시 입력 포커스(`activeElement`)가 남아 모바일 키보드가 다음 단계 화면을 가릴 수 있었으며, `320px` 초소형 기기에서는 하단 푸터 버튼이 한 줄에서 가로로 넘칠 수 있었습니다.
  3. **복구 화면 안전 영역 누락 & 전체 초기화 키 잔존 (`ErrorBoundary.tsx`, `App.tsx`):** 치명적 렌더 오류 복구 화면에 `--wl-vvh` 및 `--wl-safe-*` 안전 여백이 적용되지 않았고, `handleClearCacheAndReload`와 `handleResetAllData`에서 `wordloop_baton_voice_calibration_v1` 및 `wordloop_home_view` 초기화가 누락되어 있었습니다.
  4. **서버 폴백 버전 드리프트 & 로컬 메타데이터 정화 누락 (`server.ts`):** `SERVER_APP_VERSION` 폴백 초기값이 구버전(`4.8.0`)에 머물러 있었으며 `/api/apk/info`의 `apk-release.json` 파싱에 `sanitizeObjectDeep()`가 빠져 있었습니다.
  5. **문서 드리프트 (`/docs/*`, `README.md`):** `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `DLL_SPECS.md`가 `v4.17.1`에, 루트 `README.md`가 `v4.12.1`에 머물러 있었습니다.
- **적용한 해결책:**
  - `deviceViewportService.ts`에 방향별 기준 높이(`baselineHeightByOrientation`), `isEditableElementFocused()`, `focusin`/`focusout` 리스너를 도입해 리사이즈 모드에서도 키보드를 정확히 감지하고, 키보드 열림 시 고정 기준 높이로 `--wl-font-scale` 점프를 차단했으며, `isStandaloneApp && isAndroid` 전체 기기에 안전 여백 폴백을 확장했습니다.
  - `FirstUserGuideModal.tsx`에서 `useMemo(() => (isOpen ? loadPetState() : null), [isOpen])` 지연 조회, 단계 이동 시 `activeElement.blur()`, `flex-wrap` 기반 `320px` 호환 반응형 푸터를 적용했습니다.
  - `ErrorBoundary.tsx` 복구 화면에 `--wl-vvh`/`--wl-safe-*`를 반영하고 `App.tsx`와 함께 전체 초기화 스토리지 키를 완결시켰으며, `server.ts` 폴백 버전을 `4.19.1 (41901)`로 갱신하고 `sanitizeObjectDeep()`를 적용했습니다.
  - 루트 `README.md` 및 `/docs/*` 전 문서를 `v4.19.1 (41901)` 기준으로 일괄 동기화했습니다.

### -0.6 4차 심층 감사 — 지시봉 단일 행 레이아웃 · 슬라이더 드래그 타이머 기아 · 발화 콜백 레이스 · 순차 발음 대기 & 문서 드리프트 해소 (`BatonTrackedText.tsx`, `AudioPlayerBar.tsx`, `speechService.ts`, `audioEngine.ts`, `QuizMode.tsx`, `PronunciationModal.tsx`)
- **발견한 결함:**
  1. **`singleLine` 공백 소실·줄바꿈·지시봉 상단 클리핑 (`BatonTrackedText.tsx`, `QuizMode.tsx`):** `singleLine` 활성화 시 컨테이너가 `inline-flex items-baseline flex-wrap gap-y-2`로 렌더링되어 CSS Flexbox 규칙상 공백 전용 텍스트 노드가 0px로 접혀 단어가 붙어 보이고, `flex-wrap` 때문에 한 줄 유지가 깨지며 `-top-4` 위치의 지시봉이 상단에서 잘릴 수 있었습니다. 또한 `QuizMode` `en_ko` 카드가 `singleLine`을 사용해 좁은 모바일 화면에서 다단어 숙어가 넘칠 위험이 있었습니다.
  2. **미니/확장 오디오 바 가로 자동 스크롤 미연결 (`AudioPlayerBar.tsx`):** 최소화 필(`truncate`)이 가로 스크롤 컨테이너 ref 없이 잘려 긴 문장 발화 시 지시봉이 보이지 않는 영역으로 벗어나도 스크롤이 따라가지 않았습니다.
  3. **지시봉 보정 슬라이더 연속 드래그 시 단어 진행 정지 (`speechService.ts`):** `handleLivePaceResync()`가 `scheduleDeadlineFromIndex(idx, tokens, performance.now(), false)`를 호출해, 슬라이더를 40ms 이하 간격으로 계속 드래그하면 현재 단어의 시작 시각이 계속 현재 시각으로 초기화되어 다음 단어로 넘어가지 못하는 타이머 기아 현상이 발생했습니다.
  4. **중도 배속 전환·취소 시 구버전 발화 콜백 레이스 및 콜백 유실 (`speechService.ts`):** `speakWithCallbacks()`에서 새 발화나 배속 재시작 시 기존 `speechSynthesis.cancel()` 직후 구버전 `utterance.onend`/`onerror`가 비동기로 늦게 도착해 새 발화의 `onEnd`나 폴백 재생을 잘못 트리거할 수 있었으며, `maybeResyncActiveBatonSpeed()` 재시작 컨텍스트가 `onStart`/`onEnd`/`onError`/`onWordBoundary` 콜백을 전달하지 않고 있었습니다.
  5. **순차 비교 재생 조기 중단 & 음절 카드 지시봉 미연동 (`audioEngine.ts`, `PronunciationModal.tsx`):** `playTargetPhrase()`/`playSequentialComparison()`이 고정 추정 공식(`Math.min(5000, words * 520)`)으로 대기해 긴 문장이나 느린 배속에서 원어민 발음이 끝나기 전에 내 목소리가 겹쳐 재생되었고, `PronunciationModal` 음절 드릴 카드의 `원어민` 버튼이 `sourceId`를 전달하지 않아 지시봉이 움직이지 않았습니다.
  6. **문서 버전 드리프트 (`/docs/*`):** `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `DLL_SPECS.md`가 `v4.12.1`에 머물러 있었고 `ARCHITECTURE.md` 104행에 `4.15.0`/`41500` 구버전 표기가 잔존해 있었습니다.
- **적용한 해결책:**
  - `BatonTrackedText.tsx`의 `singleLine` 분기를 `inline-block whitespace-nowrap pt-3.5`(비활성 시 `whitespace-nowrap inline-block`)로 교체하고, `AudioPlayerBar.tsx` 최소화/확장 바에 `minimizedScrollRef`/`expandedScrollRef` + `overflow-x-auto no-scrollbar`를 연결했으며 `QuizMode.tsx` `en_ko` 표제어의 `singleLine`을 제거했습니다.
  - `speechService.ts`에 `currentWordStartedAtMs`를 도입해 `handleLivePaceResync()`가 `performance.now() - elapsedInWord` 기준으로 잔여 시간만 재계산하도록 수정했고, `speakCallbacksSeq` 시퀀스 가드와 `activeOnceRestartContext` 콜백 보존 및 실시간 `this.settings.speed` 참조를 적용했습니다.
  - `audioEngine.ts`의 `playTargetPhrase()`/`playSequentialComparison()`이 `speechService.speakOnce`의 실제 `onEnd`/`onError` 콜백(최대 안전 타임아웃 병행)을 기다리도록 교체하고, `PronunciationModal.tsx`에 `sourceId: \`pron-group-${syl.word}\``를 전달했습니다.
  - `/docs` 전체 문서를 `v4.17.1 (41701)` 기준으로 일괄 현행화했습니다.


### -0.5 3차 심층 감사 — 소프트 로테이션 3티어 분리 · 복구 동기화 · 폴링/레이트리밋 격리 & Cloud Run 기동 하드닝 (`freeAiRegistryCore.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`, `server.ts`)
- **발견한 결함:**
  1. **소프트 추첨 내 쿨다운/주의 엔진 1순위 선정 가능성 (`freeAiRegistryCore.ts`):** `selectWeightedProviders()`의 `softWeightedDraw()`가 `healthy`, `degraded`, `cooldownUntil > nowMs` 엔진을 단일 풀에서 가중 비복원 추출해, 429 쿨다운 중이거나 연속 실패 중인 엔진이 확률 구간(`phase`)에 따라 정상 0% 실패율 엔진보다 먼저 선택될 수 있었습니다.
  2. **복구 후 `replacedFromProviderId` 잔존 & 승격 메트릭 누락 (`freeAiRegistryCore.ts`):** `quarantineAndAutoReplace()`에서 승격 엔진에 `syncProviderComputedMetrics` 대신 `rotationWeight`만 갱신했고, 격리 엔진이 복구(`recordProviderUsageResult`, `applyHealthProbeResult`, `resetOrRecoverProvider`)될 때 자신의 `replacedByProviderId`만 지우고 승격 파트너의 `replacedFromProviderId`를 지우지 않아 상태판과 시스템 로그 탭에 `"대체 승격"` 표시가 영구히 남는 문제가 있었습니다.
  3. **라이브 폴링 이중 렌더 · 비활성 탭 호출 · 저장 타이머 누수 및 Rate-Limit 경합 (`ApiKeyModal.tsx`, `freeAiService.ts`, `server.ts`):**
     - `fetchFreeAiRegistryStatus()`가 매 폴링마다 비-silent 이벤트를 발행해 `onChanged` + `.then(setRegistry)`가 이중 상태 업데이트를 일으켰고, 백그라운드 탭에서도 계속 폴링하며 일반 API(`/api/dictionary/lookup` 등) 60회/분 할당량을 소모했습니다.
     - `ApiKeyModal.handleSave` / `handleRemove`의 `setTimeout(() => setSavedSuccess(false), 2500)`가 언마운트 시 정리되지 않고 있었습니다.
  4. **APK 스트림 오류·조기 종료 리소스 정리 & Cloud Run 프로덕션 엔트리 (`server.ts`):**
     - 정적 파일이 아닌 스트림 전송(`createReadStream().pipe(res)`)에서 `stream.on('error')` 및 `res.on('close')` 시 `stream.destroy()` 가드가 빠져 있었습니다. (직전 Cloud Run 배포 복구에서는 `process.env.PORT || 3000` 바인딩, `NODE_ENV !== 'production'` 전용 동적 `import("vite")`, `/healthz` 엔드포인트, `trust proxy` 및 `distPath` 탐색을 정착 완료)
- **적용한 해결책:**
  - `softWeightedDraw()`를 `healthyReady → degradedReady → coolingDown` 3티어로 엄격 분리하고, `quarantineAndAutoReplace()`에 `syncProviderComputedMetrics()` 적용 및 모든 복구 경로에서 파트너 `replacedFromProviderId: null` 연쇄 초기화를 추가했습니다.
  - `fetchFreeAiRegistryStatus(silent)` 도입 및 `ApiKeyModal`의 `silent` 6초(백그라운드 탭 일시 정지) 폴링 + `savedTimerRef` 언마운트 정리를 적용하고, `server.ts`에서 읽기 전용 상태 조회(`GET /api/free-ai/status|logs`)에 독립 레이트 리밋 버킷(180회/분)과 APK 스트림 `error`/`close` 정리를 구현했습니다.

### -0.4 2차 심층 감사 — 펫 생츄어리/홈 타이머 누수 · 상태판 UX · 날씨 사설 IP 필터 (`PetSanctuaryModal.tsx`, `TodayHub.tsx`, `FreeAiStatusDashboard.tsx`, `server.ts`)
- **발견한 결함:**
  1. **`Study Boost` 인터벌 재설정 & 미정리 `setTimeout` (`PetSanctuaryModal.tsx`, `TodayHub.tsx`):** `PetSanctuaryModal`의 `Study Boost` `useEffect`가 `[isOpen, petState]` 전체 객체에 의존해 쓰다듬기·먹이 주기·날씨 동기화 때마다 1초 타이머가 매번 재생성되었으며, 완료 시점의 `setIsSentimentReacting(false)` 및 `showToast`/`triggerReaction`과 `TodayHub`의 `triggerPetNotice`/`petBurst`가 ref cleanup 없이 원시 `setTimeout`을 사용하고 있었습니다.
  2. **대체 승격 표기 원시 ID 노출 & 차트 반응형 가드 (`FreeAiStatusDashboard.tsx`):** 엔진 상태판에서 대체 승격 출처(`replacedFromProviderId`)가 `Pollinations AI` 같은 공식 명칭 대신 `pollinations` 슬러그로 노출되었고, `<ResponsiveContainer>`에 `minWidth={0}`가 빠져 있었습니다.
  3. **사설 IP 대역 부분 검사 (`server.ts` `/api/weather`):** `extractClientPublicIp()`가 `172.16.` 프리픽스만 차단해 Docker·클라우드 리버스 프록시의 `172.17.x.x ~ 172.31.x.x` 및 `100.64.0.0/10` CGNAT 주소가 외부 `ipwho.is` 조회로 전달될 수 있었으며, `/api/weather/search` 결과의 좌표 유한성 필터가 빠져 있었습니다.
- **적용한 해결책:**
  - `PetSanctuaryModal`에 `petStateRef`, `[isOpen, boostEndsAt]` 단일 의존성, `toastTimerRef`/`reactionTimerRef` 언마운트 정리를 적용하고 `TodayHub` 역시 `petNoticeTimerRef`/`petBurstTimerRef`로 통일했습니다.
  - `FreeAiStatusDashboard`에 `providerNameMap` 기반 공식 명칭 매핑과 `minWidth={0}`을 추가했습니다.
  - `server.ts`의 `extractClientPublicIp()`에 `172.16.0.0/12`, `100.64.0.0/10`, `169.254.0.0/16`, `127.0.0.0/8`, IPv6 `fe80:`/`fc`/`fd` 필터를 추가하고 지오코딩 응답에 `Number.isFinite` 좌표 필터를 적용했습니다.

### -0.3 무료 AI 가중치 로테이션 · 생존 점검 · 예비 풀 자동 교체 심층 감사 (`freeAiRegistryCore.ts`, `freeAiService.ts`, `server.ts`)
- **발견한 결함:**
  1. **예비 풀 승격 우선순위 역전 (`freeAiRegistryCore.ts`):** `quarantineAndAutoReplace()` 내 `transportRank(b)`가 문자열(`b.transport`)이 아닌 레코드 객체(`b`)를 전달받아 모든 공급자가 rank `0`으로 평가되었고, 그 결과 클라우드 예비 풀(`ovhcloud_qwen`) 대신 브라우저 전용 `chrome_builtin`이 1순위로 승격되는 결함이 있었습니다.
  2. **헬스 스윕 자가 429 버스트 & 추론 모델 프로브 누락 (`server.ts`, `freeAiService.ts`):** `runServerHealthCheckSweep` 및 브라우저 폴백이 동일 `endpointHost`를 공유하는 OVHcloud 3개 슬롯을 동시에 병렬 호출해 OVHcloud 2 RPM 제한에 자가 충돌했으며, `callServerOvhCloudFree`/`callServerKiloFree`/`callOvhCloudBrowser`가 `isProbe` 인자와 `message.reasoning` 폴백을 처리하지 않아 `gemma-4-26b-a4b` 프로브가 빈 응답으로 오인되어 연속 모델 호출로 이어졌습니다.
  3. **OpenCode Zen 모델명 불일치 (`HTTP 400`) & 정적 호스트 폴백 누락 (`server.ts`, `freeAiService.ts`):** `opencode.ai/zen/v1/models` 실조회 기준 유효 모델 ID는 `deepseek-v4.1-flash-free` 및 `mimo-v2.6-flash-free`였으나 구명칭(`deepseek-v4-flash-free`)이 남아 매 점검 시 `HTTP 400` 영구 실패로 누적되었습니다. 또한 정적 호스팅 환경에서 `callBrowserProviderById`의 `default:` 가드가 빠져 `server_proxy` 엔진 점검 시 예외 없이 성공 처리될 수 있었고, `runClientSideDailyCheckIfDue()`가 백엔드 미존재 환경에서 브라우저 일일 점검을 생략하고 있었습니다.
- **적용한 해결책:**
  - `quarantineAndAutoReplace()`의 `transportRank(p)`가 `p.transport` 및 검증 수준을 정확히 판별하도록 교정하고 `npx tsx` 단위 테스트로 `pollinations` 3회 연속 실패 시 `ovhcloud_qwen` 승격·24시간 불통 격리·429 쿨다운 격리·수동 복구를 모두 단언 검증했습니다.
  - `runServerHealthCheckSweep` 및 클라이언트 헬스 스윕에 `endpointHost`별 그룹화 + 순차 지연(`1800ms`/`750ms`)을 적용하고, 전 OVHcloud/Kilo 핸들러에 `isProbe` + `message.reasoning` 폴백을 통일했습니다.
  - `SERVER_OPENCODE_ZEN_MODELS`를 `["mimo-v2.6-flash-free", "deepseek-v4.1-flash-free", "big-pickle"]`로 갱신하고 `.data/free-ai-registry.json` 원자적 쓰기(`.tmp -> renameSync`) 및 `ErrorBoundary` 캐시 초기화 시 레지스트리 캐시 정리를 반영했습니다.

### -0.2 `InactivityQuizToast` 렌더 중 상태 업데이트 오류 & 펫 사운드/타입 수정 (`InactivityQuizToast.tsx`, `petCompanionService.ts`)
- **발견한 결함:** `InactivityQuizToast`가 `setProgressPct` 업데이터 콜백 내부에서 부모 `App`의 `onClose()`를 직접 호출해 React 19 `Cannot update a component (App) while rendering a different component (InactivityQuizToast)` 오류가 발생했으며, `petCompanionService.ts` 내 존재하지 않는 `srs.reps` 참조가 타입 검사에서 감지되었습니다.
- **적용한 해결책:** `onCloseRef`와 `useEffect([progressPct])`로 만료 콜백을 렌더 이후 이펙트로 분리해 React 경고를 근본 제거하고, `v.srs?.repetitionCount` 및 `Boolean(v.isLearned)`로 교정했습니다.

---

## 0.1 이전 감사(v4.6.0 ~ v4.4.1) 주요 해결 내역 (Reference)

### -0.1 `localStorage` 5MB 포화 · 대용량 사진 혼재 · 캐시 초기화 유실 위험 해소 (`persistentStorageEngine.ts`, `UserProfileModal.tsx`, `JsonBackupModal.tsx`, `electron/main.cjs`, `App.tsx`)
- **발견한 구조적 한계:**
  - `momPhotoUrl`/`dadPhotoUrl` Base64 이미지가 `wordloop_user_profile` 및 `wordloop_user_profile_backup`에 2중 저장되어 `localStorage` 용량(5MB)을 잠식하고 있었으며, 브라우저 캐시 삭제 시 학습 진도와 가족 사진이 함께 손실될 위험이 있었습니다.
  - 웹과 데스크톱 간 학습 데이터 동기화가 수동 JSON 다운로드/업로드에만 의존해 일상적 7일 스냅샷 회전과 폴더 자동 동기화가 부재했습니다.
- **적용한 해결책:**
  - `persistentStorageEngine.ts`를 신설해 사진은 IndexedDB `media` 스토어(`Blob` + 캐시 `ObjectURL`)로 분리하고 `localStorage`에는 `momPhotoRef`/`dadPhotoRef` 참조 키만 남겨 부팅 시 기존 데이터를 무손실 자동 이전(`migrateAndHydrateOnBoot`)하도록 개선했습니다.
  - 네이티브 `CompressionStream('gzip')` 기반 `.json.gz` 7일 회전 스냅샷과 웹 File System Access API / Electron 샌드박스 IPC(`native:fs:*`) 로컬 폴더 자동 동기화를 통합하고, 캐시 초기화 감지 시 IndexedDB 또는 동기화 폴더에서 100% 자동 복구(권한 재확인 시 1-클릭 배너)하도록 완성했습니다.

### 0.0 프로덕션 ESM 청크 순환 참조(`vendor-react ↔ vendor-misc`) & 정적 호스트 API 404 방어 (`vite.config.ts`, `manifest.json`, `build-web.js`, `freeAiService.ts`)
- **발견한 문제:**
  - `vite.config.ts`에서 `/[\\/]node_modules[\\/](react|react-dom)[\\/]/`만 `vendor-react`로 분기하여 `scheduler`와 `use-sync-external-store`가 `vendor-misc`로 흘러들었고, 두 청크 간 정적 `import` 사이클이 생겨 브라우저/Node ESM 초기화 시 `TypeError: Cannot set properties of undefined (setting 'Activity')`로 앱이 즉시 중단되었습니다.
  - `public/manifest.json`이 루트(`/`, `/favicon.svg`)를 가리켜 `/WordLoop/` 서브패스 PWA 아이콘/시작 경로가 어긋났으며, 백엔드가 없는 GitHub Pages에서 `/api/*` 실패 시 `404.html`(HTML)을 `res.json()`으로 파싱하려다 `SyntaxError`가 발생할 수 있었습니다.
- **적용한 해결책:**
  - `react|react-dom|scheduler|react-is|use-sync-external-store`를 동일 `vendor-react` 청크로 병합하여 정적 청크 사이클을 `0`건으로 제거하고 빌드 산출물(`dist/assets/*.js`)의 Node ESM 부팅 검증을 통과시켰습니다.
  - `manifest.json`을 `./` 및 `./favicon.svg`로 수정하고 `build-web.js`의 `crossorigin` 제거 대상을 로컬 `./assets/`로 한정했으며, `freeAiService.ts`, `CommercialDictionarySearch.tsx`, `pronunciationReportService.ts`에 `content-type: application/json` 검사 기반 안전 폴백을 적용했습니다.

### 0.1 API 키 테스트 거짓 양성(False Positive) & `gemini_byok` 격리 누락 (`ApiKeyModal.tsx`, `server.ts`, `freeAiService.ts`)
- **발견한 문제:**
  - `ApiKeyModal.tsx`의 `handleTestKey()`가 `/api/dictionary/lookup?word=hello` 응답에서 `!data.isFallback`만 검사했으나, 서버 사전 조회 라우트는 Gemini 실패 시에도 FreeDictionary 결과를 `isFallback` 플래그 없이 `success: true`로 반환해 가짜/무효 API 키도 `"유효한 Gemini API 키"`로 통과되는 심각한 오작동이 있었습니다.
  - 또한 `server.ts`의 여러 AI 라우트가 `x-ai-engine: gemini_byok` 요청에서 개인 키가 없거나 실패할 때 `process.env.GEMINI_API_KEY`로 폴백하거나 `isFallback: true` 정적 모조 응답을 `200`으로 내려보냈습니다.
- **적용한 해결책:**
  - `server.ts`에 `getStrictGeminiForEngine()` 및 `mapGeminiErrorStatus()`를 도입해 7개 AI/사전 라우트에서 `gemini_byok` 모드 시 개인 키 미제공(`401`), 키 인증 오류(`401`), 할당량 초과(`429`), 업스트림 오류(`502`)를 엄격히 분리했습니다.
  - `ApiKeyModal.tsx`가 HTTP `401`/`429`를 즉시 실패로 처리하고, 사전 조회 성공 시에도 `sourcesUsed`에 `'Gemini'`가 포함된 경우에만 키 유효성을 인정하도록 교정했습니다. 또한 모달 재오픈 시 상태 동기화(`useEffect`)를 추가했습니다.

### 0.2 무료 AI JSON 배열 래핑 파싱 실패 & 응답 스키마 정규화 (`freeAiService.ts`, `server.ts`, `AIRoleplayView.tsx`, `PronunciationCorrectionReport.tsx`)
- **발견한 문제:**
  - 무료 LLM이 JSON 배열 대신 `{ "items": [...] }`, `{ "words": [...] }`, `{ "goals": [...] }` 형태로 감싸 반환하면 `Array.isArray(parsed)` 검증에서 탈락하는 경우가 있었습니다.
  - 롤플레잉 턴/리포트 및 음소 `practiceDrills`, `errorType`/`mouthFocus` 필드가 비문자열 객체나 미지정 enum 값일 경우 React 렌더링 오류나 라벨 누락이 발생할 수 있었습니다.
  - `AIRoleplayView.tsx`의 BYOK 안내 모달에서 무료 AI 자동 체인으로 되돌아가는 원클릭 경로가 빠져 있었고, `showRoleplayNotice` 타이머가 언마운트 시 정리되지 않았습니다.
- **적용한 해결책:**
  - 클라이언트(`freeAiService.ts`)와 서버(`server.ts`) 모두에 `unwrapArrayFromAiPayload()` 및 롤플레잉/음소 필드 정규화(`normalizeRoleplayTurnPayload`, `normalizeRoleplayReportPayload`, `formatNormalizedReport`)를 적용했습니다.
  - `AIRoleplayView.tsx`의 BYOK 안내 모달에 **무료 AI 자동 체인으로 즉시 전환** 버튼을 추가하고, `report.strengths`/`improvements`/`highlightPhrases` 배열 가드 및 타이머 정리를 보강했습니다.
  - `PronunciationCorrectionReport.tsx`에 `MOUTH_FOCUS_LABEL`/`ERROR_TYPE_LABEL` 안전 폴백을 적용하고, `generateFreeAiPhonemeReport()`에 현재 선택된 엔진 모드를 명시 전달했습니다.

### 0.3 저장소/다운로드 데이터 정화 · 캐시 보존 & 서버 메타/문서 드리프트 해소 (`UserProfileModal.tsx`, `SurpriseParentNagPopup.tsx`, `GitHubUpdateModal.tsx`, `ErrorBoundary.tsx`, `deviceStorageService.ts`, `server.ts`, `docs/`)
- **발견한 문제:**
  - `UserProfileModal.tsx`와 `SurpriseParentNagPopup.tsx`가 `wordloop_custom_nag_scripts`를 읽을 때 `safeJsonParse`/`sanitizeDeepObject` 없이 raw `JSON.parse`를 사용하고 있었습니다.
  - `GitHubUpdateModal.tsx`의 APK 다운로드 경로에 스킴 검증과 언마운트 타이머 정리가 없었고, `ErrorBoundary.tsx` 캐시 초기화 시 `wordloop_ai_engine_mode`가 초기화 대상에서 누락/비보존되고 있었습니다.
  - `/api/health`에 `version`/`versionCode` 필드가 빠져 있었고, `/api/apk/info`는 실제 `.apk` 파일이 없는 구버전(`4.0.0`) 매니페스트(`apk-release.json`)를 우선 반환해 버전 불일치를 일으켰습니다. `docs/USER_GUIDE.md`에는 실제 탭명(`[오늘 학습]`) 대신 `[오늘의 루틴]`으로 적혀 있는 등 일부 문서 괴리가 존재했습니다.
- **적용한 해결책:**
  - 커스텀 대본 JSON 파싱을 `safeJsonParse` + `sanitizeDeepObject`로 교체하고, APK 다운로드 URL을 상대 경로(`/`) 또는 `https://`로 제한 검증 및 타이머 ref 정리를 적용했습니다.
  - `ErrorBoundary.tsx`가 `wordloop_ai_engine_mode`를 보존하도록 하고 `deviceStorageService.ts`의 `KEY_LABELS`에 `wordloop_ai_engine_mode`를 추가했습니다.
  - `server.ts` `/api/health`와 `/api/apk/info`를 현행 버전(`4.4.1` / `40401`)과 실제 디스크 파일 존재 검증 기준으로 일원화했으며, 전체 `docs/*` 및 `README.md`를 v4.4.1 기준으로 동기화했습니다.

---

## 1. 이전 감사(v4.3.2)에서 발견한 핵심 결함 및 수정 내역 (Reference)

### 1.1 Compact v2 델타 압축 ID 프리픽스 누락 및 중복 복원 버그 (`deviceStorageService.ts`, `autoSavePersistenceService.ts`)
- **발견한 문제:**
  - `serializeCompactVocab()`과 `serializeCompactSentences()`가 `defaultVocab`/`defaultSentences` 인자 없이 호출될 때 ID 프리픽스를 각각 `'vocab-'`와 `'sent-'` 단 1종씩만 검사했습니다. 실제 3,210개 내장 어휘/예문은 `'edu3000-v-'`, `'curr-'`, `'elem-sent-'`, `'mid-sent-'`, `'sat-sent-'` 등의 프리픽스를 사용하므로, 인자가 생략될 경우 내장 어휘 전체가 `custom` 배열에 중복 덤프되어 5MB `localStorage` 한도를 다시 소진시킬 위험이 있었습니다.
  - `autoSavePersistenceService.ts`의 `flushEmergencyAppState()` 역시 기본 목록 인자를 전달하지 않고 직렬화해, 내장 단어 문구가 소폭 수정된 상태에서 페이지 종료 시 비정상 대용량 스냅샷이 기록될 수 있었습니다.
  - `hydrateCompactVocab()` / `hydrateCompactSentences()`가 기본 어휘와 겹치는 `custom` 항목을 끝에 단순 추가해 동일 단어가 2중 노출될 가능성이 있었습니다.
- **적용한 해결책:**
  - `BUILT_IN_VOCAB_ID_PREFIXES` 및 `BUILT_IN_SENTENCE_ID_PREFIXES` 전체 프리픽스 배열을 도입하고, `flushEmergencyAppState()`에 `DEFAULT_VOCAB`/`DEFAULT_SENTENCES`를 명시 전달했습니다.
  - 복원(`hydrateCompact*`) 단계에서 정규화된 단어/문장 키 기준으로 기본 항목과 중복되는 `custom` 수정본은 제자리 병합(in-place override)하도록 수정했습니다.

### 1.2 음성 평가 & 오디오 비동기 파이프라인 레이스 컨디션 (`PronunciationCorrectionReport.tsx`, `ShadowingQuizView.tsx`, `PronunciationModal.tsx`)
- **발견한 문제:**
  1. **`PronunciationCorrectionReport.tsx` 이중 AI 요청 레이스:** 브라우저 STT `result`가 먼저 확정된 직후 `MediaRecorder.onstop`이 수십 ms 뒤 `audioBlob`을 전달하면서 `useEffect`가 두 번 연달아 발화해, 텍스트 전용 AI 요청과 오디오 첨부 AI 요청이 경합하거나 먼저 도착한 불완전 응답이 최신 오디오 분석 결과를 덮어쓸 위험이 있었습니다. 또한 AI 응답 자소의 구두점(`'`, `.`, `-`) 미정규화로 로컬 시간 구간(`startRatio/endRatio`) 매칭 실패가 발생할 수 있었습니다.
  2. **`ShadowingQuizView.tsx` 오래된 클로저 & 타이머/URL 누수:** `reco.onresult`, `reco.onend`, `onSilenceTimeout` 내부에서 오래된 `phase`/`transcript`/`interimTranscript` 클로저 상태를 참조할 수 있었고, 카운트다운/평가 `setTimeout` 핸들과 `blob:` 녹음 ObjectURL이 세션 정리 시 해제되지 않고 있었습니다.
  3. **`PronunciationModal.tsx` 캐시 오디오 무반응 & 플립 타이머 누수:** 재녹음/반복 재생 시 `audio.readyState >= 1`로 메타데이터가 이미 로드된 `<audio>` 요소에 `audio.onloadedmetadata`만 등록해 구간 재생(`handlePlaySyllableSegment`, `handlePlayTimeSlice`)이 멈출 수 있었고, `mediaRecorder.onstop` 내 `currentTargetText` 클로저가 최신 카드를 놓칠 수 있었습니다.
- **적용한 해결책:**
  - `pronunciationReportService.ts`에 `AbortSignal` 전달을 추가하고 `PronunciationCorrectionReport.tsx`에서 `AbortController` 취소 + 오디오 대기 디바운스(`60ms`/`250ms`) + 자소 정규화를 적용했습니다.
  - `ShadowingQuizView.tsx`에 `phaseRef`, `transcriptRef`, `interimTranscriptRef`, 타이머 ref(`countdownTimerRef`, `evalTimerRef`) 및 `URL.revokeObjectURL` 정리를 추가했습니다.
  - `PronunciationModal.tsx`에 `currentTargetTextRef`, `readyState >= 1` 즉시 실행 분기(`sliceStarted` 가드), `flipTimersRef` 언마운트 정리를 반영했습니다.

### 1.3 3분 집중 루틴 세션 큐 밀림 현상 (`FocusRoutinePlayer.tsx`)
- **발견한 문제:** `App.tsx`가 `vocabList` 변경 시 `buildTodayRoutineQueue(vocabList)`를 재계산해 `FocusRoutinePlayer`에 `queue` prop으로 전달하므로, 사용자가 루틴 도중 카드 1개를 평가해 `nextReviewAt`이 갱신되면 남은 큐 배열에서 해당 항목이 빠지면서 다음 인덱스가 1칸씩 건너뛰는 현상이 발생했습니다.
- **적용한 해결책:** 모달이 열리는 시점(`isOpen`)에 `sessionQueue` 상태로 초기 큐를 스냅샷해 세션 완주 전까지 카드 순서가 흔들리지 않도록 격리했습니다.

### 1.4 잔여 `alert()` 호출, JSON 가져오기 정화 누락, 캐시 키 누락 및 서버 모델 현행화
- **발견한 문제:**
  - `App.tsx`, `UserProfileModal.tsx`, `AIRoleplayView.tsx`, `StudentWordGame.tsx`, `InAppBrowserBanner.tsx` 등 5개 파일에 블로킹 `alert()`가 남아 있었고, `App.tsx`의 `handleImportData()`가 `safeJsonParse()`/`sanitizeDeepObject()` 및 Schema v2 래퍼 해제를 거치지 않고 있었습니다.
  - `ErrorBoundary.tsx`와 `App.tsx`의 초기화 경로가 `wordloop_emergency_exit_snapshot`, `wordloop_pre_import_rollback`, `wordloop_atomic_safety_ledger` 등 v4.x 신규 키 일부를 누락하고 있었습니다.
  - `server.ts`의 Gemini 폴백 모델 목록에 deprecated 모델(`gemini-2.5-flash` 등)과 하드코딩 버전 `"3.71.0"`이 남아 있었으며, `/api/ai/pronunciation-report`가 공통 `generateGeminiContent()` 체인을 우회하고 있었습니다.
  - 사용처 없는 데드 코드 `src/components/PronunciationDeficiencyHighlighter.tsx`가 남아 있었습니다.
- **적용한 해결책:**
  - 전역 `alert()`를 비차단 토스트/배너로 100% 교체하고, `handleImportData()`에 `safeJsonParse` + `sanitizeDeepObject` + Schema v2 해제를 적용했습니다.
  - 캐시/전체 초기화 스토리지 키 목록을 현행화하고 데드 컴포넌트 파일을 제거했습니다.
  - `server.ts`를 공식 지원 모델 체인(`gemini-4-hydrogen`, `gemini-3.1-flash-lite`) 및 `package.json` 기반 동적 버전/APK 메타데이터로 일원화했습니다.

---

## 2. 자아성찰 및 남은 구조적 한계 (Remaining Technical Debt)

감사 이후에도 장기적으로 개선을 이어가야 할 구조적 과제는 다음과 같습니다:
1. **Web Speech Recognition의 브라우저 종속성:** Chrome/Safari 외 Firefox·일부 인앱 브라우저에서는 브라우저 STT가 제한되므로, 향후 Wasm 기반 경량 온디바이스 STT(Whisper/Vosk) 또는 오디오 업로드 기반 서버 판정 보조 경로 확대가 필요합니다.
2. **모바일 인라인 `localStorage` 한도 근본 확장:** Compact v2로 대폭 압축하고 IndexedDB `media`/`kv`/`snapshots` 분리를 마쳤으나, 향후 장기 학습 통계·라이트너/퀴즈 이력까지 모두 IndexedDB로 일원화하는 백그라운드 스토리지 계층화가 이상적입니다.
3. **E2E 자동화 CI 파이프라인 정례화:** 단위테스트(`TS-01 ~ TS-21`, 77건)는 `npm test`로 완비되어 있으며, 향후 GitHub Actions 단계에 헤드리스 브라우저 시나리오(단어장·퀴즈·받아쓰기·환경음) 자동 실행을 편입할 수 있습니다.

---

## 3. 종합 품질 검증 지표 (v4.28.1 Verification)

| 검증 항목 | 상태 | 검증 근거 |
| :--- | :---: | :--- |
| **단위테스트 스위트 (`npm test`)** | **Verified** | `TS-01 ~ TS-21` 총 **21개 스위트 / 77개 테스트 전수 통과** (`0 fail`) |
| **8차 감사 데이터 안전성 · 셔플 공정성** | **Verified** | `sanitizeLeitnerBoxes`(예약 키/`null`/범위 방어), `parseSafeNonNegativeInt`(`NaN`/음수 차단), `shuffleArrayFisherYates`(비편향 순열), `parseCsvRow`(RFC-4180 인용 필드 파싱) 검증 완료 |
| **타이머·음성·Web Audio 수명주기 & 상태 정합** | **Verified** | `DictationDrillModal`·`StudyOptionsDrawerModal`·`App.tsx` 타이머/음성 정리, `roomAmbienceService` 동적 노드 `onended` disconnect, `전체 초기화` 배지 `0` 복원, `9종 실전 퀴즈` 라벨 및 `homeViewMode` 저장 동기화 |
| **뉴럴 TTS 단일비행·바이트예산 캐시 · OpenCode 키 검증** | **Verified** | `server.ts` `/api/tts/neural` 구두점 차단·`neuralTtsInFlight`·`24MB` LRU 퇴거 및 `/api/free-ai/opencode/test-key` 비유효 키 HTTP `400` 거절 |
| **발음·녹음 수명주기 · 콤보 EXP · 3계층 복구** | **Verified** | `PronunciationModal`·`ShadowAudioRecorder` 자원 회수 및 `studentGamificationService`·`petCompanionService`·`persistentStorageEngine` 동기화 |
| **의존성 & 전역 정적 싱크 점검** | **Verified** | `bun audit` 결과 **338개 패키지 취약점 0건**, `dangerouslySetInnerHTML`/`innerHTML`/`eval`/`new Function`/`window.open`/`window.alert` **0건** |
| **TypeScript · Vite 빌드 & 실브라우저 검증** | **Verified** | `v4.28.1` (`42801`) 기준 `compile_applet`·`lint_applet`(`tsc --noEmit`) 및 라이브 `/api/health`·TodayHub·드로어 초기화·VocabList·모바일(390×844) `BROWSER_ERRORS: []` 통과 |
