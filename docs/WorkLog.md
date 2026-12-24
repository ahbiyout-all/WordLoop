# WordLoop 프로젝트 작업 로그 (WorkLog)

**최종 작업 일시:** 2026-12-24  
**현재 버전:** WordLoop v4.28.1 (`42801`)  
**GitHub 리포지토리:** https://github.com/ahbiyout-all/WordLoop

---

## 📌 Milestone: v4.28.1 — 8차 자아성찰 심층 감사 · 오류 수정 · 전 문서/버전(`42801`) 동기화
- **순수 안전 헬퍼 & 퀴즈/CSV 하드닝 (`src/utils/studyFilterUtils.ts`, `src/components/QuizMode.tsx`, `src/components/VocabList.tsx`, `src/App.tsx`)**:
  - `shuffleArrayFisherYates`, `sanitizeLeitnerBoxes`(예약 키 및 `null`/`undefined`/`boolean`/빈 문자열 차단 + `1~5` 클램핑), `parseSafeNonNegativeInt`, `parseCsvRow`(RFC-4180 인용 필드 파싱) 구현·적용 완료.
  - `VocabList` 파일 선택기 `.json,.json.gz,.gz,.csv` 확장, 외부 랜덤 시드 갱신, `featuredRandomSentence` 필터 풀 동기화, `전체 초기화` 시 `showEduTag` 동반 초기화(배지 `0` 복원) 완료.
- **타이머·오디오 누수 정리 & 상태/라벨 정합 (`DictationDrillModal.tsx`, `StudyOptionsDrawerModal.tsx`, `roomAmbienceService.ts`, `Navbar.tsx`, `TodayHub.tsx`, `App.tsx`, `server.ts`)**:
  - 받아쓰기 모달 중첩 `focusTimerRef` 및 언마운트 음성 정지, 드로어 닫힘/언마운트 테스트 음성 정지 및 `hasOwnProperty` 가드, 환경음 동적 노드 `onended` disconnect, `App.tsx` 토스트 타이머·`handleSetHomeViewMode('list')`·`CurriculumExplorerModal` 태그 연동·전체 초기화 누락 키 보강, `9종 실전 퀴즈` 라벨 정합화, `server.ts` 폴백(`4.28.1`) 갱신 완료.
- **Phase 9 회귀 테스트(`TS-21`) 신설 (`tests/phase9-audit-regression.test.ts` — 21 suites / 77 tests 전수 통과), `bun audit` 338개 패키지 취약점 0건 및 `/docs/*`·`README.md` 동기화 완료**.

---

## 📌 Milestone: v4.28.0 — 단어장·퀴즈 탭 UI 대정리 & 통합 학습 설정 드로어 (`TodayHub` · `VocabList` 연동)
- **공유 필터 유틸리티 & 슬라이드오버 드로어 (`src/utils/studyFilterUtils.ts`, `src/components/StudyOptionsDrawerModal.tsx`)**:
  - `StudyDeckFilterState` 정규화·`localStorage` 동기화(`wordloop_show_edu_tag` 호환)·활성 필터 카운트·교집합 필터링·`·` 요약 포맷·`QUIZ_CATALOG_GROUPS` 구현 완료.
  - 4개 탭(`필터·정렬` · `발음·속도` · `자동 실행` · `백업·복원`), `#toggle-edu-tag-option-btn` 보존, `TodayHub` 빠른 학습 실행 버튼(`단어장/3D 수첩/받아쓰기/취약 복습`) 제공 완료.
- **`VocabList.tsx` & `QuizMode.tsx` 시각적 복잡도 해소 + `TodayHub.tsx` 연동 (`src/components/VocabList.tsx`, `src/components/QuizMode.tsx`, `src/components/TodayHub.tsx`, `src/components/MainLauncherDashboard.tsx`, `src/App.tsx`)**:
  - `VocabList` 상단 중복 배너·점멸 점·중첩 필터 바·400줄대 내장 모달 제거 후 1줄 툴바 + `·` 요약 줄로 재정비 완료.
  - `QuizMode` 히어로 배너·이모지·배지 샌드위치 제거, `핵심 실전 훈련` / `음성 회상 · 망각 관리` 2단 단일 클릭 카드 및 전체화면 1줄 헤더 + 접이식 `필터·순서` 토글 구현 완료.
  - `TodayHub` 유틸리티 스트립의 `학습 필터 · 설정`(`#todayhub-open-study-drawer-btn`) 및 `App.tsx` 양방향 동기화·사운드 카운트 연동 완료.
- **Phase 8 단위테스트(`TS-20`) 신설 (`tests/phase8-ui-streamline-drawer.test.ts`), 전 문서 `v4.28.0 (42800)` 동기화 및 실브라우저 검증 완료**.

---

## 📌 Milestone: v4.27.0 — 96kbps 뉴럴 TTS 영어 듣기 받아쓰기 드릴 & TodayHub/내비게이션 간소화
- **능동 청해·철자 받아쓰기 엔진 & 모달 (`src/utils/dictationUtils.ts`, `src/components/DictationDrillModal.tsx`)**:
  - `buildDictationQueue()`, `evaluateDictationAnswer()`(따옴표/구두점/축약형 정규화 + 레벤슈타인 거리 & 동적 정렬 토큰 Diff), `buildDictationLetterHint()`(2단계 마스킹 힌트), `resolveDictationSrsRating()`, `summarizeDictationSession()` 구현 완료.
  - `단어 (SRS 우선)` · `문장 받아쓰기` · `취약 단어` 3트랙 모달, `0.75x ~ 1.15x` 로컬 속도 제어, 다음 문제 오디오 프리페치, `BatonTrackedText` 단어 재청취, SM-2/습관/루미 보상 연동 구현 완료.
- **TodayHub & Navbar 진입 동선 최적화 (`src/components/TodayHub.tsx`, `src/components/MainLauncherDashboard.tsx`, `src/components/Navbar.tsx`, `src/App.tsx`)**:
  - `TodayHub` 히어로 우측을 `오늘의 3분 루틴` + `96k 듣기 받아쓰기` + `취약 단어` 중심으로 간소화하고 3스텝 루틴을 `01 복습 인출 → 02 청해 철자 → 03 습관 완성`으로 직관화 완료.
  - `Navbar` 탐색 팝오버/모바일 시트 최상단 받아쓰기 드릴 진입 추가 및 도구 팝오버 중복 항목 제거 완료.
- **Phase 7 단위테스트(`TS-19`) 신설 (`tests/phase7-dictation-drill.test.ts`), 전 문서 `v4.27.0 (42700)` 동기화 및 실브라우저 검증 완료**.

---

## 📌 Milestone: v4.26.2 — 밤하늘 풀벌레 환경음 추가 · 모닥불 개선 · 상시 0~100% 볼륨 조절
- **사운드스케이프 확장 및 정교화 (`src/utils/roomAtmosphereUtils.ts`, `src/services/roomAmbienceService.ts`)**:
  - `'crickets'`(`풀벌레`) 프리셋과 `normalizeAmbienceVolume()` / `ambienceVolumeToGain()` 순수 유틸리티 추가, `'fireplace'` 라벨 `모닥불` 명확화 완료.
  - Web Audio 기반 밤공기 + 이중 음색 3~4음절 풀벌레 울음 스케줄러 및 모닥불 장작 크래클 버스트 구현, 타이머·보조 노드 완전 정리 및 `localStorage` 볼륨 저장 적용 완료.
- **환경음 UI 개선 & 검증 (`src/components/PetSanctuaryModal.tsx`, `tests/phase6-lumi-study-room.test.ts`)**:
  - 2×2 환경음 그리드(`빗소리 · 모닥불 · 풀벌레 · 산들바람`) + 전용 `무음` 버튼 + 상시 `0~100%` 볼륨 슬라이더·`-`/`+` 미세 조절 버튼 구현 및 `TS-18` 단위테스트·전 문서 `v4.26.2 (42602)` 동기화 완료.

---

## 📌 Milestone: v4.26.1 — 루미의 학습 방 간식 인터랙션 애니메이션 & 포만감 보상 연출 강화
- **순수 보상 계산기 & 컴포지터 전용 키프레임 (`src/utils/roomAtmosphereUtils.ts`, `src/index.css`)**:
  - `buildFeedRewardSummary()`로 실제 회복 델타 클램핑, `hitFull` 전이, `normal`/`deluxe` 강도 분류를 순수 함수로 분리하고 결정론적 `FEED_BURST_PARTICLES`를 정의 완료.
  - `petTreatToss`, `petFeedMunch`, `petFeedParticle`, `petFeedRing`, `petRewardFloat`, `petMeterGainShimmer`, `petDeltaPop`, `petCarePop` 키프레임 및 `prefers-reduced-motion` 가드 추가 완료.
- **방 디오라마 & 상태 스트립 보상 연동 (`src/components/PetCompanionVisual.tsx`, `src/components/PetSanctuaryModal.tsx`)**:
  - 호흡 애니메이션과 충돌 없는 바깥쪽 `munch` 래퍼, 확장 링, 포물선 간식 비행, 파티클 버스트, 실제 수치 팝업, 포만감 바 증가 슬라이스 쉬머, 인라인 `+N` 델타, 버튼 탄성 팝, 100% 황금 별 콘페티, 영양식 `happy` 2단 차임 및 `handleFinishFoodQuiz` 연동 완료.
- **Phase 6 단위테스트(`TS-18`) 6건으로 확장 & 전 문서 `v4.26.1 (42601)` 동기화 완료**.

---

## 📌 Milestone: v4.26.0 — 루미의 학습 방 전면 개선 (투명 컷아웃 디오라마 · 시간대별 조명 · 오프라인 환경음 · 핫스팟)
- **방 디오라마 & 투명 컷아웃 (`src/components/PetCompanionVisual.tsx`, `src/assets/images/pet_stage*_cutout.png`, `src/utils/roomAtmosphereUtils.ts`, `src/index.css`)**:
  - 2~5단계 루미 투명 PNG 컷아웃(최대 512px) 분리 및 방별 러그 접지 좌표·그림자·오라·미세 호흡 애니메이션 적용 완료.
  - 5단계 현지 시간대 조명, 4개 방 고유 공기 입자·빛줄기·별빛·램프 광원, 책상/창밖/간식 핫스팟, 해금 방 좌우 순환 버튼 구현 완료.
- **오프라인 Web Audio 환경음 & 풀와이드 모달 정리 (`src/services/roomAmbienceService.ts`, `src/components/PetSanctuaryModal.tsx`)**:
  - `빗소리`·`밤공기`·`산들바람` 환경음 합성 및 볼륨 제어(모달 종료 시 자동 정지) 구현 완료.
  - 방 하단 대사창 통합, 인라인 날씨 드로어, 빠른 돌봄 액션 바, 단일 상태 스트립(중복 포만감 게이지 제거) 개편 완료.
- **Phase 6 단위테스트(`TS-18`) 추가 & 전 문서 `v4.26.0 (42600)` 동기화 완료**.

---

## 📌 Milestone: v4.25.1 — 새 브랜드 앱 아이콘 적용 (종이 수첩 & 에메랄드 루프 리본)
- **아이콘 에셋 리뉴얼 (`public/favicon.svg`, `public/icons/icon-512.png`, `public/icons/icon-192.png`, `public/icons/apple-touch-icon.png`)**:
  - 사용자가 선택한 1안(종이 수첩 & 에메랄드 실크 루프 리본)을 벡터 SVG 파비콘 및 외곽 테두리·헤일로 없는 풀블리드 고해상도 PNG(512/192/180)로 제작·적용 완료.
- **웹 · PWA · 상단 바 통합 (`public/manifest.json`, `index.html`, `src/components/Navbar.tsx`)**:
  - `manifest.json` 마스크 가능 PNG 아이콘 등록, `theme-color` `#132a26` / `background_color` `#0d1e1c` 동기화, `index.html` `apple-touch-icon` 및 메타 설명 현행화, 상단 바 `W` 배지를 `./favicon.svg`로 교체 완료.
- **버전 및 전 문서 `v4.25.1 (42501)` 동기화 완료**.

---

## 📌 Milestone: v4.25.0 — 읽기 영어 발음 대폭 개선 (96kbps 뉴럴 TTS · `WordBoundary` 정밀 동기화 · 정제기 · 장문 청킹 · 프리페치)
- **서버 96kbps 뉴럴 음질 & 웜 연결 풀 · 실제 `WordBoundary` (`server.ts`)**:
  - `AUDIO_24KHZ_96KBITRATE_MONO_MP3` 상향, `wordBoundaryEnabled: true` 타임스탬프 수집/캐싱(`?format=json` + 기존 `audio/mpeg` 하위 호환), 성우별 WebSocket 웜 풀(유휴 45초, 자동 재연결) 구현 완료.
- **영어 발음 정제기 · 장문 청킹 · 프리페치 · 정확한 지시봉 연동 (`src/utils/englishSpeechUtils.ts`, `src/services/speechService.ts`, `src/components/NotebookFlashcardModal.tsx`)**:
  - `cleanEnglishForSpeech()`, `splitEnglishTextForNeuralTts()`, `mapNeuralBoundariesToTokens()`, `findMappedBoundaryAtTimeMs()`, `clampNaturalNeuralPitch()`, `prefetchNeuralAudio()` 및 `activeNeuralCleanup` 구현 완료.
  - 응답이 끊기던 추천 남성 음성 `en-US-AndrewMultilingualNeural`을 정상 `en-US-AndrewNeural`(기존 설정 자동 별칭 호환)로 교체 완료.
- **Phase 5 단위테스트(`TS-17`) 추가 & 전 문서 `v4.25.0 (42500)` 동기화**:
  - `npm test` 실행 결과 **17 suites / 56 tests / 56 pass / 0 fail**(`5,792.82ms`) 달성 및 전 버전/문서 `v4.25.0 (42500)` 동기화 완료.

---

## 📌 Milestone: v4.24.1 — 단어 수첩 넘기기 스프링 물리(Spring Physics) & 다층 그림자 깊이감 고도화
- **감쇠 조화 진동자 스프링 엔진 & 끝장 저항 (`src/utils/notebookTurnUtils.ts`, `src/components/NotebookFlashcardModal.tsx`)**:
  - `stepPageSpring()`(`requestAnimationFrame`, 반암시적 오일러 적분, `dt <= 32ms` 클램핑)으로 교체해 커밋/복귀 스프링에 드래그 플릭 속도를 전달하고, `computeRubberBandResistance()` 끝장 쌍곡선 저항·반동 및 `grabOffsetY`/모서리 클릭 기반 `rotateX ±2.2°` 들림 틸트 구현 완료.
- **다층 이동 그림자 · 제본 홈 음영 · 광원 고도화 (`src/index.css`, `src/components/NotebookFlashcardModal.tsx`)**:
  - `computePageLighting()`으로 이동 캐스트 그림자 띠, 왼쪽 스프링 홈 음영, `drop-shadow`, 앞면 음영·스페큘러 반사광, 뒷면 음영 및 책상 스포트라이트 그라데이션 정교화 완료.
- **Phase 4 단위테스트(`TS-16`) 확장 & 전 문서 `v4.24.1 (42401)` 동기화**:
  - `npm test` 실행 결과 **16 suites / 51 tests / 51 pass / 0 fail**(`3,236.03ms`) 달성 및 전 버전/문서 `v4.24.1 (42401)` 동기화 완료.

---

## 📌 Milestone: v4.24.0 — 전체 화면 3D 단어 수첩 넘기기 낱말카드 모드 & 종이 넘김 SFX
- **전체 화면 실제 수첩 넘기기 구현 (`src/components/NotebookFlashcardModal.tsx`, `src/utils/notebookTurnUtils.ts`, `src/index.css`)**:
  - 왼쪽 스프링 제본 축 기반 3D `rotateY` 드래그·스와이프 페이지 턴(거리 22% / 플릭 0.42 px/ms 임계값), 뒷면 줄 노트·동적 그림자·접힌 오른쪽 하단 모서리 버튼, 종이 스택 두께(0~4겹), 실크 북마크 리본, 숙련도 잉크 스탬프, 뜻 가림막, 하단 스크러버, `자동 발음`, `임의 페이지`, 단축키 및 `prefers-reduced-motion` 폴백 구현 완료.
- **리얼 종이 넘김 SFX & 단어장 연동 (`src/services/sfxEngine.ts`, `src/components/VocabList.tsx`, `src/components/VocabCard.tsx`)**:
  - 대역통과 필터 노이즈 3겹 `paper_flip` 효과음 추가(`card` 카테고리 준수), `VocabList` 상단 `수첩 넘기기` 버튼 및 각 `VocabCard` 확대 아이콘 연동 완료.
- **Phase 4 단위테스트(`TS-16`) & 전 문서 `v4.24.0 (42400)` 동기화**:
  - `npm test` 실행 결과 **16 suites / 49 tests / 49 pass / 0 fail**(`3,517.06ms`) 달성 및 전 버전/문서 `v4.24.0 (42400)` 동기화 완료.

---

## 📌 Milestone: v4.23.0 — 취약 단어 집중 복습 덱 · 3,210단어/문장 가상 스크롤 도입 & 단위테스트 45건 통과
- **취약 단어 집중 복습 덱 & 오답 1회 재큐잉 (`src/services/srsEngineService.ts`, `src/components/FocusRoutinePlayer.tsx`, `src/components/TodayHub.tsx`, `src/components/VocabList.tsx`, `src/App.tsx`)**:
  - `isWeakVocabItem`, `computeWeakWordScore`, `getWeakWordReasonLabel`, `getWeakWordStats`, `buildWeakWordReviewDeck` 구현 및 순수 미학습 단어 제외 기준 확립.
  - `FocusRoutinePlayer` `mode="weak"`(사유 배지 + `again` 시 1회 자동 재큐잉), `TodayHub` 히어로 진입 버튼, `VocabList` `취약 단어만` 토글·바로가기 연동 완료(100% 로컬 퍼스트, 로그인 없음).
- **3,210단어·문장 반응형 윈도우 가상 스크롤 (`@tanstack/react-virtual`, `src/utils/virtualGridUtils.ts`, `src/components/VocabList.tsx`)**:
  - 누적 append 방식 제거 후 `useWindowVirtualizer` + `measureElement` + `groupIntoVirtualRows`(모바일 1열 / 태블릿·데스크톱 2열) 전환, 렌더링 DOM 카드 수 표시 및 안전 영역 위 `맨 위로` 버튼 추가 완료.
- **Phase 3 단위테스트(`TS-15`) 확장 & 버전/문서 동기화 (`tests/phase3-weak-deck-virtual.test.ts`, `/docs/*`)**:
  - `npm test` 실행 결과 **15 suites / 45 tests / 45 pass / 0 fail**(`3,476.36ms`) 달성 및 전 버전/문서 `v4.23.0 (42300)` 동기화 완료.

---

## 📌 Milestone: v4.22.1 — 7차 자아성찰 심층 감사 · 결함 수정 & Phase 1~2 단위테스트 41건 전수 통과
- **음성 선점 취소(`onCancel`) · 비동기 OS 보이스 로딩 · 성별 경계 추론 수정 (`src/services/speechService.ts`, `src/constants/neuralVoices.ts`, `VoiceSelectorPanel.tsx`, `AudioSettingsModal.tsx`, `AudioPlayerBar.tsx`, `PronunciationModal.tsx`, `InlinePronunciationWaveform.tsx`, `SentenceShadowingGame.tsx`, `VocabList.tsx`)**:
  - `flushCancelledSpeakCallback()` 도입 및 7개 호출부 `onCancel` 연동, `VoiceSelectorPanel` 재클릭 정지 토글, `onvoiceschanged` 리스너 통지, 단위테스트 `TS-08`에서 검출된 `inferOsVoiceGender()` 단어 경계 정규식(`hasHint`) 수정 완료.
- **혼합 언어 검색 · OpenCode 키 검증 · 뉴럴 TTS 단일비행/바이트 예산 캐시 · `serverHelpers` 분리 (`src/utils/vocabSearchUtils.ts`, `src/utils/serverHelpers.ts`, `src/services/freeAiService.ts`, `src/components/ApiKeyModal.tsx`, `server.ts`)**:
  - `matchesVocabSearchQuery` 및 null 안전 정렬 적용, OpenCode 비유효 키 서버 `400` 거절 및 클라이언트 사전 검증·`usedPersonalKey` 조건부 저장, `/api/tts/neural` 구두점 필터·단일비행 중복 합류·`24MB` LRU 캐시, `sanitizeInputText` 단어 경계 수정(`lesson=2` 보존) 완료.
- **단위테스트 스위트 구축 & 전 `/docs` 동기화 (`docs/TEST_SCENARIOS.md`, `tests/*.test.ts`, `/docs/*`)**:
  - Phase 1(`TS-01~TS-06`, 18건) 및 Phase 2(`TS-07~TS-14`, 23건) 확장 실행 결과 **14 suites / 41 tests / 41 pass / 0 fail**(`2,217.80ms`) 달성 및 전 버전/문서 `v4.22.1 (42201)` 동기화 완료.

---

## 📌 Milestone: v4.22.0 — 스튜디오 뉴럴 남/여 영어 음성 10종 · OpenCode Zen 직접 연동 & 시작 시 랜덤 정렬
- **원어민 뉴럴 TTS 엔진 & 남/여 10종 보이스 (`server.ts`, `src/constants/neuralVoices.ts`, `src/services/speechService.ts`, `src/components/VoiceSelectorPanel.tsx`, `AudioSettingsModal.tsx`, `AudioPlayerBar.tsx`, `VocabList.tsx`)**:
  - `msedge-tts` 기반 `GET /api/tts/neural` 프록시(허용 보이스 화이트리스트, XML 이스케이프, 속도/피치 클램핑, LRU MP3 버퍼 캐시) 구축.
  - 미국/영국/호주 여성 5종(`Ava`, `Aria`, `Jenny`, `Hollie`, `Natasha`) · 남성 5종(`Andrew`, `Brian`, `Guy`, `Oliver`, `William`)과 한국어 성별 매칭(`SunHi`/`InJoon`), 성별 필터 + 1-tap 미리듣기 UI 통합, OS 음성 자연스러움 점수 정렬 및 구형 기계음 기본값 자동 마이그레이션 완료.
- **OpenCode Zen 직접 선택 · $0 무료 모델 자동 동기화 · 개인 키(BYOK) 지원 (`server.ts`, `src/services/apiClient.ts`, `src/services/freeAiService.ts`, `src/components/ApiKeyModal.tsx`, `src/components/ErrorBoundary.tsx`)**:
  - OpenCode 공식 카탈로그 `$0` 모델 자동 동기화(`GET /api/free-ai/opencode/models`, `POST /api/free-ai/opencode/sync-models`), 키 연결 테스트(`POST /api/free-ai/opencode/test-key`), `x-opencode-api-key` 및 `OPENCODE_API_KEY` 우선순위 처리 구현.
- **앱 시작 시 단어장·문장장 기본 랜덤 정렬 (`src/components/VocabList.tsx`)**:
  - 세션 기본 정렬 모드 `'random'` 및 결정론적 `hashIdWithSeed` 안정화 적용.

---

## 📌 Milestone: v4.21.1 — 6차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 · 음성/녹음 누수 및 3계층 콤보 영속성 수정 & `/docs` 전면 동기화
- **발음 측정·섀도우 녹음기 수명주기 및 상태 동기화 수정 (`src/components/PronunciationModal.tsx`, `src/components/ShadowAudioRecorder.tsx`)**:
  - `PronunciationModal`의 `SpeechRecognition` 단일 초기화·언마운트 정리, `startRecoTimerRef`/`repeatTimerRef`/`MediaRecorder`/`mediaStream`/로컬 `blob:` ObjectURL 회수, `getUserMedia` 실패 시 즉시 `return`, `<AudioWaveform targetText={currentTargetText} />` 교정 완료.
  - `ShadowAudioRecorder`에 `recordingSessionRef`/`isMountedRef`/`userAudioUrlRef` 가드와 리스너 해제를 적용해 취소·언마운트 후 비동기 평가 오작동 및 `blob:` 누수 제거.
- **펫 콤보 지표·3계층 영속성·초기화·가져오기 통합 (`src/services/petCompanionService.ts`, `src/services/studentGamificationService.ts`, `src/services/deviceStorageService.ts`, `src/services/persistentStorageEngine.ts`, `src/components/ErrorBoundary.tsx`, `src/App.tsx`)**:
  - `petCompanionService`의 `hasStudiedToday`, 최근 성취 배지(`pronunciation_combo`), 7일 기분 차트, `todayActionsCount`에 `pronComboCount` 반영.
  - `pronunciationCombo`/`pronunciationBonusExp`를 JSON v2/v3 백업, IndexedDB `primary_state_v3`·일일 스냅샷, 로컬 폴더 동기화/자동 복구에 통합하고, `ErrorBoundary` 및 `App.tsx`(`handleResetAllData`, `handleImportData` v1/v2/v3/.gz 통합 및 의존성 배열) 완결.
- **`/docs` 전체 문서 및 버전 메타데이터 `v4.21.1 (42101)` 동기화**:
  - `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `USER_GUIDE.md`, `PATCH_NOTES.md`, `WorkLog.md`, `docs/README.md`, `README.md` 및 `version.ts`/`package.json`/`metadata.json`/`index.html`/`server.ts`/`patchNotesData.ts` 일괄 현행화 완료.

---

## 📌 Milestone: v4.21.0 — 90점↑ 연속 발음 콤보 미터 애니메이션 & 펫·학생 경험치 보너스 연동
- **학생 EXP & 펫 컴패니언 보너스 서비스 확장 (`src/services/studentGamificationService.ts`, `src/services/petCompanionService.ts`)**:
  - `awardPronunciationComboExp()`, `getPronunciationBonusExp()`, `resetPronunciationBonusExp()` 및 `PRONUNCIATION_COMBO_EXP_UPDATED_EVENT`를 추가해 `StudentExpBreakdown.pronunciationExp` 및 총 레벨 EXP에 90점↑ 콤보 보너스를 실시간 반영.
  - `PetStudyActionType`에 `'pronunciation_combo'`(일일 상한 20회, `pronComboCount`)와 `rewardPronunciationComboBonus()`를 추가해 2콤보 이상 달성 시 펫 코인·경험치·간식·특수 간식 및 기분 로그 지급.
- **콤보 미터 애니메이션 · UI 및 앱 동기화 (`src/index.css`, `src/components/PronunciationModal.tsx`, `StudentLevelProgressBar.tsx`, `StatsDashboard.tsx`, `App.tsx`)**:
  - `pronComboSurge`, `pronComboBreak`, `pronComboNodePop`, `pronBonusToast` 키프레임 및 `prefers-reduced-motion` 대응 추가.
  - `PronunciationModal` 연습 탭에 90점↑ 콤보 미터 카드(3단계 마일스톤 노드, 3구간 충전 게이지, FEVER 연출, 라이브 펫 상태 배지, 보상 토스트, `<90` 재도전 안내) 및 `ShadowAudioRecorder`/표준 녹음 양방향 연동 구현.
  - `StudentLevelProgressBar` 5열 상세 내역(`발음 콤보 보너스`) 추가 및 `App.tsx` 실시간 동기화·전체 초기화 연동 완료.

---

## 📌 Milestone: v4.20.0 — 발음 피드백 성공·실패 시각 애니메이션 & 직관적 가이드 아이콘 고도화
- **발음 피드백 애니메이션 키프레임 및 접근성 지원 (`src/index.css`)**:
  - `pronSuccessPop`, `pronPartialNudge`, `pronRetryShake`, `pronBadgeBurst`, `pronGuideFloat` 키프레임 및 클래스를 추가하고 `@media (prefers-reduced-motion: reduce)` 예외 목록에 등록.
- **발음 측정 모달 3단계 피드백·가이드 UI 개편 (`src/components/PronunciationModal.tsx`)**:
  - 상단 `1. 원어민 듣기 → 2. 따라 말하기 → 3. 점수·교정 확인` 인터랙티브 가이드 바, 녹음 중 4채널 이퀄라이저, 무음 종료 재도전 쉐이크 배너 구현.
  - `evaluationSeq` 기반 3단계 평가 카드(80↑ 통과 팝·트로피, 50~79 보완 넛지·타겟, 50↓ 재도전 쉐이크·경고), 80점 합격선 마커, 클릭 가능한 `CheckCircle2`/`XCircle` 단어 칩, 원터치 다음 행동 버튼 및 음절 진단 카드 아이콘 통일 완료.

---

## 📌 Milestone: v4.19.1 — 5차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 · 모바일/온보딩/복구 버그 5건 수정 & 전 문서 현행화
- **리사이즈 모드 가상 키보드 감지 · 폰트 안정화 · Android 태블릿 안전영역 확장 (`src/services/deviceViewportService.ts`)**:
  - 방향별 기준 높이(`baselineHeightByOrientation`), `isEditableElementFocused()`, `focusin`/`focusout` 리스너를 추가해 `resizes-content`/`Keyboard.resize="body"` 환경의 키보드 감지를 보강하고 키보드 표시 중 고정 기준 높이로 폰트 점프를 제거하며 Android 독립 태블릿 안전영역을 포함.
- **첫 사용자 가이드·오류 복구·전체 초기화·서버 정화 및 `/docs` 동기화 (`FirstUserGuideModal.tsx`, `ErrorBoundary.tsx`, `App.tsx`, `server.ts`, `/docs/*`, `README.md`)**:
  - `FirstUserGuideModal` 닫힘 상태 `useMemo(isOpen)` 최적화, 단계 이동 입력 blur 및 `320px` 푸터 `flex-wrap` 적용.
  - `ErrorBoundary` 안전 여백 적용, `handleClearCacheAndReload`/`handleResetAllData` 키 보완, `server.ts` 폴백 버전 `4.19.1` 및 `sanitizeObjectDeep` 보강, 루트 `README.md` 및 `/docs` 전 문서 `v4.19.1` 동기화 완료.

---

## 📌 Milestone: v4.19.0 — 모바일 화면 자동 인식·전체 비율 스케일링 & 상단 핀홀·하단 바 겹침 방지 안전 영역 구축
- **실시간 뷰포트·안전영역 캘리브레이션 서비스 (`src/services/deviceViewportService.ts`, `src/main.tsx`, `index.html`, `capacitor.config.json`)**:
  - `visualViewport`·`window.resize`·`orientationchange`·CSS `env(safe-area-inset-*)` 프로브를 결합해 `deviceTier`, `isKeyboardOpen`, `isAndroid`, `isStandaloneApp`을 감지하고 Android WebView/APK 폴백 안전 여백까지 포함한 `--wl-*` CSS 변수를 실시간 동기화.
  - `index.html`에 `viewport-fit=cover`, `interactive-widget=resizes-content`, 안전 여백 적용 프리로더 반영 및 `capacitor.config.json` Android WebView/Keyboard 리사이즈 설정 추가.
- **통합 유동 레이아웃·크롬·전 모달/전체화면 안전 영역 일괄 적용 (`src/index.css`, `App.tsx`, `Navbar.tsx`, `AudioPlayerBar.tsx` 외 25개 컴포넌트)**:
  - `.wl-modal-backdrop`, `.wl-modal-panel`, `.wl-bottom-sheet-backdrop`, `.wl-bottom-sheet-panel`, `.wl-fullscreen-safe` 규격 및 `--wl-font-scale` 루트 글꼴 스케일링 도입.
  - `Navbar` 상단 핀홀 패딩·하단 4탭 바 키보드 자동 숨김, `AudioPlayerBar` `ResizeObserver` 높이 동기화 및 하단 바 위 적층, 상/하단 토스트·배너·AI 롤플레잉 채팅창·전체화면 퀴즈/게임·25종 전체 모달 안전 여백 적용 완료.

---

## 📌 Milestone: v4.18.0 — 첫 방문 사용자 단계별 인터랙티브 사용법 안내 모달 & `?` 도움말 재열기 경로 구현
- **단계별 온보딩 가이드 컴포넌트 (`src/components/FirstUserGuideModal.tsx`)**:
  - 1단계(이름·아바타·일일 목표 빠른 설정 + 실시간 예상 학습량 미리보기), 2단계(3분 집중 루틴 + `BatonTrackedText`/`speechService` 속도 연동 지시봉 라이브 체험), 3단계(발음 교정·AI 롤플레잉·16종 게임·오픈 사전 탐색 및 즉시 이동), 4단계(펫·3계층 온디바이스 저장 안내 + 루틴 바로 시작) 구현.
  - `ESC`/배경 클릭/언마운트 시 `speechService.stop()` 오디오 정리 및 완료 키(`wordloop_first_run_guide_completed_v1`) 관리 유틸리티 제공.
- **첫 실행 분기 · 복구 · 초기화 & 상단 도움말 버튼 통합 (`src/App.tsx`, `src/components/Navbar.tsx`, `src/services/deviceStorageService.ts`, `src/components/ErrorBoundary.tsx`)**:
  - 첫 방문 자동 진입을 `UserProfileModal`에서 `FirstUserGuideModal`로 전환하고, IndexedDB/폴더 복원 시 완료 자동 마킹, 전체 데이터 초기화/캐시 정리 시 재노출 복원.
  - `Navbar` 우측 유틸리티 바의 `?`(`HelpCircle`) 버튼과 데스크톱 설정 메뉴·모바일 탐색 시트에 `처음 사용법 안내` 재진입 경로 추가.

---

## 📌 Milestone: v4.17.1 — 4차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 · 지시봉/오디오 버그 6건 수정 & `/docs` 전면 동기화
- **단일 행 지시봉 레이아웃 & 오디오 바 스크롤 수정 (`BatonTrackedText.tsx`, `AudioPlayerBar.tsx`, `QuizMode.tsx`)**:
  - `singleLine` 스타일을 `inline-flex flex-wrap`에서 `inline-block whitespace-nowrap pt-3.5`로 교체해 공백 토큰 붕괴·줄바꿈·지시봉 잘림을 제거하고, `AudioPlayerBar` 최소화/확장 바에 `autoScrollContainerRef`를 연결하며 `QuizMode` `en_ko` 표제어에서 `singleLine`을 해제.
- **슬라이더 드래그 마감 기아·발화 콜백 레이스·순차 비교 조기 절단 해결 (`speechService.ts`, `audioEngine.ts`, `PronunciationModal.tsx`)**:
  - `currentWordStartedAtMs` 보존으로 `handleLivePaceResync()` 드래그 정지 현상을 해결하고, `speakCallbacksSeq` 시퀀스 가드 및 `activeOnceRestartContext` 콜백/실시간 배속 보존 적용.
  - `audioEngine.ts`의 고정 5초 추측 대기를 `speakOnce` `onEnd`/`onError` 완료 대기로 교체하고 `PronunciationModal` 음절 드릴 버튼에 `sourceId` 연동.
- **`/docs` 전체 문서 및 버전 메타데이터 v4.17.1 현행화**:
  - `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `PATCH_NOTES.md`, `WorkLog.md`, `README.md`, `USER_GUIDE.md` 및 `version.ts`/`package.json`/`metadata.json`/`index.html`/`patchNotesData.ts` 동기화 완료.

---

## 📌 Milestone: v4.17.0 — 말하기 속도 연동 지시봉 단어 이동속도 정밀 동기화 강화
- **프로소디 & 음향 가중치 모델 (`src/utils/speechBatonUtils.ts`)**:
  - `estimateWordSyllables()`(영어 음절/묵음/이중모음/약어/숫자/한글), `computeUtteranceLeadInMs()`, `computePredictedUtteranceDurationMs()`, `findTokenAtAcousticRatio()` 구현 및 `computeCalibratedWordDurationMs()`에 `voiceTempoFactor`·음절 프로소디 통합.
- **음성별 자동 속도 학습 · 무드리프트 스케줄러 · 무중단 보정 (`src/services/speechService.ts`)**:
  - 음성 URI 및 폴백 오디오별 `tempoFactor`(`0.65x~1.55x`) EMA 자동 학습/초기화(`getVoiceCalibrationSummary`, `resetVoiceCalibration`) 구현.
  - `performance.now()` 절대 마감 스케줄러, `onboundary` word-only 가드 & 멈춤 복구 워치독, HTML5 `<audio>` 40ms 고주파 폴링, 재생 중 `setBatonPace()` 무중단 재동기화(`activeTrackerPaceResync`) 구현.
- **UI 반응성 & 설정 (`src/components/BatonTrackedText.tsx`, `src/components/AudioSettingsModal.tsx`)**:
  - 고속 발화(`combinedPace >= 1.2`) 시 스크롤 즉시 추종(`auto`/`smooth` 자동 전환), 오디오 설정 내 자동 동기화 상태/초기화 버튼 및 테스트 문장 단어 클릭 점프 지원.

---

## 📌 Milestone: v4.16.0 — 말하기 속도 연동 지시봉 앱 100% 확장 (사전·퀴즈·인지/퍼즐 게임·발음교정·녹음기록·팝업)
- **공용 엔진 보강 (`src/components/BatonTrackedText.tsx`)**:
  - `autoScrollContainerRef`가 수직 스크롤뿐 아니라 단일 행 가로(`deltaLeft`) 자동 스크롤도 지원하도록 개선해 `AudioPlayerBar` 최소화 플로팅 바 추적 완성.
- **25개 추가 UI 통합 완료**:
  - **사전·탐색·홈·알림**: `AudioPlayerBar`(최소화 필), `VocabCard`(단어 표제어), `VocabList`(랜덤 대표 문장), `CommercialDictionarySearch`(표제어/예문/영영정의/정의예문), `CurriculumExplorerModal`(단어/예문), `DailyQuestModal`(오늘의 단어/예문), `StatsDashboard`(약점 단어), `SurpriseParentNagPopup`(영어/이중언어 잔소리 TTS).
  - **발음·녹음**: `PronunciationModal`(그룹/구간/히스토리), `PronunciationCorrectionReport`(음소 그룹/최소대립쌍 비교), `RecordingHistoryModal`(대상 문장 비교 재생).
  - **전 퀴즈·인지·퍼즐 게임**: `QuizMode`(Cloze/스피드/객관식/오답 복습/영영 예문), `SentenceSpeedRushGame`(선택지 & 방금 완성 문장 티커), `GameScaffoldingBar`(Tier 3 예문), `ScaffoldedContextGame`, `FlashcardRecallGame`, `MetacognitiveDuelGame`, `RhythmWordGame`, `SwipeMatchGame`, `WordMatchGame`, `StudentWordGame`(스펠링/스피드 영영풀이), `WordBlockGame`, `CrosswordGame`, `PetFoodQuizOverlay`.

---

## 📌 Milestone: v4.15.0 — 말하기 속도 연동 지시봉 단어 이동 전 학습 영역 확대
- **중앙 지시봉 엔진 & 공용 컴포넌트 (`src/utils/speechBatonUtils.ts`, `src/services/speechService.ts`, `src/components/BatonTrackedText.tsx`, `src/types.ts`)**:
  - `speechBatonUtils.ts` 추출 및 `speechService`의 `playItem`/`playItemFromChar`/`speakOnce`/`speakWithCallbacks` 전 경로에 속도 보정(`rate^0.92`, `rate^0.78`)·HTML5 폴백 `onTimeProgress`·중도 배속 재동기화(`maybeResyncActiveBatonSpeed`)·글로벌 `batonPace`(`0.7x~1.3x`) 영속화 구현.
  - `BatonTrackedText` 및 `useSpeechBatonMatch`를 통해 발화 중인 `sourceId`만 선택적으로 렌더링하도록 최적화.
- **전 화면 통합 적용 (15개 뷰·모달·게임)**:
  - `AIRoleplayView.tsx` 공용 모듈 전환, `AudioSettingsModal.tsx` 실시간 테스트 지시봉 & 보정 슬라이더 추가, `RealtimeAudioSpeedWidget.tsx` 빠른 보정 프리셋 추가.
  - `SentenceCard.tsx`, `VocabCard.tsx`, `AudioPlayerBar.tsx`(`setSpeed` 연동), `FocusRoutinePlayer.tsx`, `TodayHub.tsx`, `PetSanctuaryModal.tsx`, `PronunciationModal.tsx`, `InlinePronunciationWaveform.tsx`, `ShadowAudioRecorder.tsx`, `ShadowingQuizView.tsx`, `SentenceShadowingGame.tsx`, `SentenceListeningFillGame.tsx`(빈칸 마스킹 연동), `SentenceScrambleGame.tsx`, `SentenceTrueFalseGame.tsx`, `QuizMode.tsx`, `QuickReviewModal.tsx` 일괄 연동 완료.

---

## 📌 Milestone: v4.14.0 — 알림 우선 · 사용자 확인 후 자동 셀프 교체 업데이트 파이프라인
- **다중 소스 업데이트 감지 & 무캐시 헬스 엔드포인트 (`server.ts`, `src/services/githubUpdateService.ts`, `src/App.tsx`)**:
  - `GET /api/health`에 `Cache-Control: no-store, no-cache, must-revalidate` 헤더를 추가하고, `checkForUpdates()`가 라이브 서버·GitHub Releases·대기 Service Worker를 통합 검사하도록 개선.
  - 부팅 시 모달 자동 팝업 대신 `UpdateNotificationBanner` 상단 알림을 표시하며(15분 주기 + `visibilitychange` 재확인), `[나중에]` 세션 숨김 및 자동 확인 설정을 지원.
- **확인 후 3단계 자동 셀프 교체 & Electron IPC/실시간 스트리밍 검증 (`src/components/UpdateNotificationBanner.tsx`, `src/components/GitHubUpdateModal.tsx`, `electron/main.cjs`, `electron/preload.cjs`)**:
  - `runSelfReplacingUpdate()`가 `backing_up` → `downloading`/`clearing_cache` → `verifying` → `replacing`/`reloading` 단계를 실행하고 `localStorage`·IndexedDB 안전 백업 후 환경별 셀프 교체를 수행하며 재실행 시 `consumePostUpdateCompletion()` 완료 토스트를 표시.
  - Electron `native:updater:downloadAndReplace` / `clearCacheAndReload` IPC, URL allowlist, `MZ`/`PK` 매직바이트 검증, 브라우저 `ReadableStream` 기반 `downloadApkWithProgress()` 및 모바일 네비게이션 업데이트 배지(`Navbar.tsx`) 반영 완료.

---

## 📌 Milestone: v4.13.2 — AI 말하기 속도 연동 지시봉 단어 이동 속도 자동 가감속 및 미세 보정
- **속도 비례 음성 추적·폴백 오디오 동기화 (`src/services/speechService.ts`)**:
  - `computeCalibratedWordDurationMs()` 비선형 속도 곡선(`speechScale = rate^0.92`, `pauseScale = rate^0.78`) 및 `batonSpeedMultiplier`·`startFromChar` 지원 추가.
  - `playFallbackAudio()`에 `playbackRate` 실시간 갱신(`setSpeed`) 및 `ontimeupdate` 기반 단어 진행률 추적(`onTimeProgress`) 결합.
- **롤플레잉 속도·지시봉 제어 UI & 중도 재동기화 (`src/components/AIRoleplayView.tsx`)**:
  - 상단 대화방 헤더에 AI 말하기 속도(`0.5x~1.5x`) + 지시봉 단어 이동 속도 미세 보정(`0.7x~1.3x`) 팝오버 추가 및 `speechService` 양방향 구독 연동.
  - 발화 중 속도/보정값 변경 또는 단어 클릭 시 현재 단어부터 새 속도로 즉시 이어 말하고 `ReadingBatonIndicator` 바운스·색상 전환 속도를 배속에 비례해 자동 조절.

---

## 📌 Milestone: v4.13.1 — AI 롤플레잉 한 화면 레이아웃 압축 및 음성 단어별 지시봉·자동 스크롤 추적
- **단어 단위 실시간 음성 추적 (`src/services/speechService.ts`)**:
  - `speakWithCallbacks`에 `onWordBoundary` 콜백과 네이티브 `onboundary` + 보정 단어 페이싱 타이머 하이브리드 추적 및 중단 시 즉시 정리(`activeWordTrackerCleanup`) 구현.
- **실전 미션 바 축소 & 지시봉 따라가기 UI (`src/components/AIRoleplayView.tsx`)**:
  - 상단 3대 실전 미션 영역을 슬림 인라인 힌트 버튼 구조로 축소하고 대화 영역(`100dvh`, `custom-scrollbar`)을 넓혀 한 화면 가시성 개선.
  - AI 말풍선 발화 시 현재 단어 위 지시봉 SVG 하이라이트 및 스크롤 컨테이너 자동 추적(`scrollBy`) 적용.

---

## 📌 Milestone: v4.13.0 — 전 영역 레트로 아케이드 Web Audio 효과음(SFX) 엔진 및 통합 설정 제어 구축
- **레트로 아케이드 Web Audio 합성 엔진 신설 (`src/services/sfxEngine.ts`)**:
  - `getSharedAudioContext()` 싱글톤 + `DynamicsCompressorNode` 리미터 + 필터링 노이즈 버퍼 기반으로 **5개 동작 영역(`quiz`, `card`, `voice`, `game`, `ui`) 28종 액션**에 어울리는 100% 오프라인 레트로 아케이드 사운드 및 액션별 쿨다운 스로틀링 구현.
- **기존 오디오 엔진 통합 및 컨텍스트 누수 해소 (`soundEffectService.ts`, `petSoundEffects.ts`, `cognitiveGameEngine.ts`, `WordMatchGame.tsx`, `WordBlockGame.tsx`, `ShadowingQuizView.tsx`)**:
  - 레벨업 3종 팡파레와 펫 생츄어리 효과음이 통합 효과음 ON/OFF·마스터 볼륨과 연동되도록 연결하고, 게임/쉐도잉 컴포넌트의 개별 `new AudioContext()` 생성을 `playSfx()` 단일 경로로 통합.
- **전 화면 인터랙션 매핑 & 제어 UI (`AudioSettingsModal.tsx`, `RealtimeAudioSpeedWidget.tsx`, `App.tsx`, `QuizMode.tsx`, `VocabCard.tsx`, `SentenceCard.tsx`, 녹음기/미니게임 전반)**:
  - 오디오 설정 모달에 통합 ON/OFF, 마스터 볼륨 슬라이더(0%~100%), 5개 영역별 개별 음소거 및 테스트 버튼을 구현하고, 상단 속도 위젯에 1-클릭 `효과음 ON/OFF` 토글 추가.

---

## 📌 Milestone: v4.12.1 — 3차 자아성찰(Self-Reflection & Deep Audit) · 3티어 로테이션 · 복구 동기화 & 폴링/서버 안정화
- **로테이션 및 상태 동기화 감사 수정 (`src/services/freeAiRegistryCore.ts`, `src/services/freeAiService.ts`)**:
  - `softWeightedDraw()`를 `healthyReady → degradedReady → coolingDown` 3티어 구조로 분리해 쿨다운·장애 엔진이 정상 0% 실패율 엔진보다 먼저 1순위 선택되지 않도록 보강.
  - `quarantineAndAutoReplace()`에 `syncProviderComputedMetrics()`를 반영하고, 자동/수동 복구 시 대체 승격 엔진의 잔여 `replacedFromProviderId`를 함께 정리해 UI 상태 일관성을 확보.
- **UI 폴링 효율 · 타이머 누수 및 서버 하드닝 (`src/components/ApiKeyModal.tsx`, `server.ts`, `/docs/*`)**:
  - `fetchFreeAiRegistryStatus(silent)` + 백그라운드 탭 중단(6초) 폴링 + `savedTimerRef` 언마운트 정리를 적용.
  - `GET /api/free-ai/status|logs` 전용 Rate-Limit 버킷 분리, APK 스트림 `error`/`close` 해제 가드 및 `/docs` 전체 문서(`SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `USER_GUIDE.md`, `PATCH_NOTES.md`, `README.md`) v4.12.1 동기화 완료.

---

## 📌 Milestone: v4.12.0 — 무료 AI 소프트 로테이션 가중치 조정(0% 실패율 우대) & 실시간 상태판 동기화
- **소프트 로테이션 가중치 조정 알고리즘 (`src/types/freeAi.ts`, `src/services/freeAiRegistryCore.ts`, `src/services/freeAiService.ts`)**:
  - `computeProviderFailureRate`, `computeSoftReliabilityAdjustment`, `syncProviderComputedMetrics`를 추가해 라플라스 스무딩 신뢰도(`reliabilityScore`)와 누적 실패율 기반 소프트 가감점(`-35 ~ +16점`)을 산정하고, `rotationWeight`(`0.48*잔여한도 + 0.27*속도 + 0.25*신뢰도 + softBonusPoints`)를 자동 동기화.
  - `selectWeightedProviders()`를 `weight^1.4` + 황금비 위상 기반 확률적 가중 비복원 추출로 고도화해 실패율 0% 근접 엔진을 우선 선택하면서도 자연스럽게 부하를 분산.
- **실시간 상태판 & 4초 라이브 폴링 UI (`src/components/FreeAiStatusDashboard.tsx`, `src/components/ApiKeyModal.tsx`)**:
  - `로테이션 가중치` 차트 메트릭(우대 엔진 에메랄드 강조), 상단 `호출 실패율 · 우대` KPI, 행별 `무장애 우대 +N` 배지·`실패율 %`·소프트 보정 폭 표시, 그리고 모달 오픈 중 4초 라이브 폴링 동기화를 구현.

---

## 📌 Milestone: v4.11.0 — 무료 AI 자동 로테이션 · 예비 풀 교체 시스템 로그 (최근 30건) 전용 탭 신설
- **로테이션 및 장애 대체 이력 구조화 (`src/types/freeAi.ts`, `src/services/freeAiRegistryCore.ts`, `src/services/freeAiService.ts`, `server.ts`)**:
  - `FreeAiAuditEvent`에 `weighted_rotated`, `failover_rotated` 이벤트 유형과 `previousProviderId`, `replacementProviderId`, `reason`, `latencyMs`, `remainingPct`, `source` 메타데이터를 추가.
  - 서버(`generateFreeAiText`, `generateFreeAiJson`)와 브라우저(`generateBrowserFreeAiText`, `generateBrowserFreeAiJson`) 양쪽에서 폴백 전환 시 직전 실패 엔진 → 대체 성공 엔진 관계를 즉시 기록하고 `GET /api/free-ai/logs` 엔드포인트를 신설.
- **시스템 로그 30건 전용 탭 UI (`src/components/FreeAiSystemLogsTab.tsx`, `src/components/ApiKeyModal.tsx`, `src/components/FreeAiStatusDashboard.tsx`)**:
  - AI 설정 모달에 `[시스템 로그 (30건)]` 탭을 신설해 활성 대체 현황 배너, 카테고리 필터(`전체`, `예비 풀 교체`, `로테이션·대체`, `점검·복구`), `이전 엔진 → 교체 엔진` 전환 흐름과 최근 30건 타임라인을 제공.

---

## 📌 Milestone: v4.10.1 — 2차 자아성찰(Self-Reflection) 심층 감사 · 타이머/렌더 안정화 & 전체 `/docs` 현행화
- **펫 생츄어리 & TodayHub 타이머 수명주기 교정 (`PetSanctuaryModal.tsx`, `TodayHub.tsx`)**:
  - `Study Boost` 1초 인터벌이 `petState` 변경마다 재설정되던 의존성을 `petStateRef` + `boostEndsAt`으로 분리하고, 토스트·반응 버스트·감정 반응 타이머를 ref 기반으로 언마운트 정리해 레이스 컨디션을 제거.
- **무료 AI 상태판 UX & 날씨 사설 IP 필터 보강 (`FreeAiStatusDashboard.tsx`, `server.ts`)**:
  - 대체 승격 안내에 공급자 공식 명칭(`providerNameMap`) 표시 및 Recharts `minWidth={0}` 적용.
  - `extractClientPublicIp()`의 RFC1918 `172.16.0.0/12`, CGNAT `100.64.0.0/10`, 링크로컬, IPv6 사설 대역 차단 및 지오코딩 좌표 유효성 필터링 적용.
  - `docs/` 전체 문서(`SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `USER_GUIDE.md`, `README.md`, `PATCH_NOTES.md`)를 v4.10.1 기준으로 동기화 완료.

---

## 📌 Milestone: v4.10.0 — API 키 없는 무료 AI 가중치 자동 로테이션 · 일일 생존 점검 · 예비 풀 자동 교체 & 심층 감사
- **공통 가중치 로테이션 & 장애 자동 교체 코어 (`src/types/freeAi.ts`, `src/services/freeAiRegistryCore.ts`)**:
  - 활성 6대(`ovhcloud_free`, `kilo_free`, `pollinations`, `cloudflare_free`, `llm7_free`, `mlvoca`) + 예비 6대(`ovhcloud_qwen`, `kilo_nemotron`, `ovhcloud_gptoss`, `mlvoca_tiny`, `opencode_zen`, `chrome_builtin`) 12종 레지스트리 구축.
  - 잔여 한도 비율(65%) + 이동평균 응답 속도(35%) 가중치 산정, 상위 후보군 공정 순환 커서, 429 쿨다운 분산, **3회 연속 실패 또는 24시간 이상 불통 시 자동 격리 및 예비 엔진 승격 교체** 구현.
- **서버·클라이언트 생존 점검, 상태판 UI & Deep Audit 수정 (`server.ts`, `src/services/freeAiService.ts`, `src/components/FreeAiStatusDashboard.tsx`, `src/components/ApiKeyModal.tsx`, `src/App.tsx`)**:
  - `/api/free-ai/status`, `/api/free-ai/health-check`, `/api/free-ai/report-telemetry`, `/api/free-ai/recover` 라우트, `.data/free-ai-registry.json` 원자적 영속화, 24시간 정기 점검 스케줄러, 호출 실패 즉시 비동기 재검증 구축.
  - `ApiKeyModal`에 Recharts 기반 사용량·잔여 한도·응답 속도 분포 차트, 필터링 가능한 12종 엔진 상태판, 전체/개별 즉시 점검 및 수동 복구, 교체 이력 피드 통합.
  - 자아성찰 감사에서 예비 풀 승격 정렬 버그, 동일 호스트 동시 헬스 스윕 자가 429 버스트, OVHcloud/Kilo 추론 모델 프로브(`message.reasoning`), OpenCode Zen 모델 ID(`mimo-v2.6-flash-free`/`deepseek-v4.1-flash-free`), 정적 호스트 일일 점검 폴백을 전수 수정 완료.

---

## 📌 Milestone: v4.9.0 — 펫 생츄어리 인터랙티브 고도화 & 렌더 오류 수정 (`PetSanctuaryModal.tsx`, `InactivityQuizToast.tsx`)
- **생츄어리 확장 (`PetFoodQuizOverlay.tsx`, `PetMoodTrendChart.tsx`, `PetEvolutionPokedex.tsx`, `PetEvolutionOverlay.tsx`, `petSoundEffects.ts`)**:
  - 시간 경과 Hunger 바 & `Earn Food` 단어 퀴즈, 5분 `Study Boost`(2배 코인), 5단계 `Pet Evolution Pokedex` 및 진화 세레머니 오버레이, 7일 `Mood Trend` 차트·`Recent Mood Logs`, 상태별 효과음 & 학습 단어 TTS 말하기 구현.
  - `InactivityQuizToast`의 렌더 중 부모 `setState` 호출 오류(`useEffect` 분리) 및 `petCompanionService.ts` 타입(`repetitionCount`) 교정 완료.

---

## 📌 Milestone: v4.8.0 — 학습 연동 5단계 진화 펫 키우기 시스템 (먹이 · 방 꾸미기 · 코스튬 · 영어 TTS · 스트릭 보호막)
- **펫 성장 엔진 & 중복 방지 보상 (`src/services/petCompanionService.ts`, `src/App.tsx`)**:
  - Stage 1~5 진화 상태 머신, 단어/발음/3분 루틴/퀘스트/16종 게임/오디오 마일스톤 학습 보상(`rewardPetStudyAction`), 일일 중복 적립 방지, Web Audio 효과음 및 `evaluateStreakWithPetShield` 자동 스트릭 보호막 발동 구현.
- **TodayHub 동반자 위젯 & 3탭 키우기 방 UI (`src/components/PetCompanionVisual.tsx`, `src/components/PetSanctuaryModal.tsx`, `src/components/TodayHub.tsx`, `src/components/Navbar.tsx`)**:
  - 생성형 5단계 펫 일러스트 + 4종 테마 방 배경 + SVG 착용 코스튬 5종(`scholar_glasses`, `cozy_scarf`, `explorer_hat`, `starlight_cape`, `golden_laurel`) 통합, 상황별 영어 응원 TTS 재생 및 IndexedDB/`.json.gz` 백업 병합(`deviceStorageService.ts`, `persistentStorageEngine.ts`) 연동 완료.

---

## 📌 Milestone: v4.7.0 — 학습과학 기반 공통 인지게임 엔진 · 신규 인지게임 2종 · 16종 게임 전수 고도화
- **공통 인지과학 엔진 & 3단계 비계 UI (`src/services/cognitiveGameEngine.ts`, `src/components/GameScaffoldingBar.tsx`)**:
  - SM-2 복습 우선순위 인터리빙 큐(`buildAdaptiveVocabQueue`, `buildAdaptiveSentenceQueue`), 반응속도(`ms`)·정답률 윈도우 기반 ZPD 5단계 자동 적응(`getZpdProfile`, `recordCognitiveAttempt`), 유사도/품사 기반 혼동 보기 선택(`selectZpdDistractors`), 3단계 점진적 비계 힌트(`buildFadedScaffoldingHints`) 및 Fisher-Yates 셔플 구현.
- **신규 인지게임 2종 & 기존 14종 전수 연동 (`MetacognitiveDuelGame.tsx`, `ScaffoldedContextGame.tsx`, `StudentWordGame.tsx`, `FlashcardRecallGame.tsx` 등)**:
  - **메타인지 확신도 결투**(`확실함/헷갈림` 4사분면 JOL 진단 + 지연 재인출) 및 **문맥·어근 3단계 추론**(마스킹 예문 + 보기 소거) 추가.
  - 기존 단어 게임 9종·문장 게임 5종 모두 인지 인터리빙 큐·ZPD 난이도·SM-2 실시간 반영(`onUpdateVocabSrs`)과 게임 허브 인지 준비도 HUD를 통합.

---

## 📌 Milestone: v4.6.0 — 3계층 로컬 파일 시스템 자동 저장 · 이미지 Blob 분리 · Gzip 7일 스냅샷 아키텍처
- **5MB 용량 한계 해소 & 이미지 분리 영속 엔진 (`src/services/persistentStorageEngine.ts`, `src/types.ts`, `src/components/UserProfileModal.tsx`)**:
  - IndexedDB `wordloop_state_db`(`kv`, `media`, `snapshots`, `handles`)를 구축하고 부모님 사진(`momPhotoUrl`/`dadPhotoUrl`)을 `media` Blob + 캐시 `ObjectURL`로 분리, 부팅 시 기존 `localStorage` Base64 이미지를 무손실 자동 마이그레이션해 `localStorage`를 `< 100KB` 빠른 캐시로 경량화.
  - `navigator.storage.persist()` 영구 보존 권한 요청, FNV-1a 체크섬, `CompressionStream('gzip')` 기반 7일 회전 스냅샷 및 캐시 초기화 시 IndexedDB/동기화 폴더 자동 복구 구현.
- **로컬 폴더 자동 동기화 & Electron 샌드박스 IPC (`electron/main.cjs`, `electron/preload.cjs`, `src/services/deviceStorageService.ts`, `src/App.tsx`, `src/components/JsonBackupModal.tsx`)**:
  - 웹 File System Access API + Electron `native:fs:*` 샌드박스 IPC(원자적 `.tmp -> rename` 쓰기, `wordloop-sync-latest.json.gz` · `snapshots/` · `media/`)를 통합하고 `JsonBackupModal`을 3계층 저장소 & 폴더 동기화 허브로 개편, 새로고침 후 폴더 권한 재확인용 1-클릭 복구 배너 추가.

---

## 📌 Milestone: v4.5.1 — GitHub Pages 정적 웹 실행 불가(ESM 순환 참조) 근본 수정 & 정적 호스트 폴백
- **근본 원인 재현 및 해결 (`vite.config.ts`, `public/manifest.json`, `scripts/build-web.js`)**:
  - 프로덕션 `dist/` ESM 정적 청크 그래프 분석 및 Node ESM 실행 재현을 통해 `vendor-react` ↔ `vendor-misc` 순환 임포트로 인한 부팅 크래시(`TypeError: Cannot set properties of undefined (setting 'Activity')`)를 정확히 규명하고, `react`/`react-dom`/`scheduler`/`react-is`/`use-sync-external-store`를 단일 `vendor-react` 청크로 통합해 순환 참조 `0`건 달성.
  - `public/manifest.json`의 `start_url`·아이콘 경로를 `/WordLoop/` 서브패스 대응 상대 경로(`./`, `./favicon.svg`)로 교정하고, `scripts/build-web.js`의 `crossorigin` 정리를 로컬 `./assets/` 태그로 스코프 제한.
- **정적 호스트 `/api/*` HTML 404 방어 (`freeAiService.ts`, `CommercialDictionarySearch.tsx`, `pronunciationReportService.ts`)**:
  - `safeParseApiJson()` 및 `content-type: application/json` 검증을 전 경로에 적용해 백엔드 미존재 정적 웹 환경에서 `SyntaxError` 없이 브라우저 직결 무료 AI 및 직접 Gemini 키 테스트로 폴백하도록 보강.

---

## 📌 Milestone: v4.5.0 — 전 세계 키리스 무료 AI 4종 추가 발굴·검증 (총 7중 워터폴 확장)
- **신규 무료 AI 4종 라이브 검증 및 통합 (`apiClient.ts`, `freeAiService.ts`, `server.ts`, `pronunciationReportService.ts`)**:
  - **Kilo AI Gateway (`api.kilo.ai`)**: `kilo-auto/free`(최대 550B Nemotron Ultra) · `nvidia/nemotron-3.5-lightning:free`, 시간당 약 200회 무료 티어를 CORS 비허용 환경에 맞춰 Express 프록시 워터폴 최상단에 통합.
  - **OVHcloud EU AI (`oai.endpoints.kepler.ai.cloud.ovh.net`)**: `CORS=*` 지원 및 Live `200` 확인된 5개 모델(`DeepSeek-V4.1-Flash-1017`, `Mistral-Small-3.2-24B-Instruct-2506`, `Meta-Llama-3_3-70B-Instruct`, `gpt-oss-20b`, `gemma-4-26b-a4b`)을 모델별 65초 쿨다운 맵 + `max_tokens: 1024`로 브라우저/서버 양단에 통합.
  - **LLM7 Open Gateway (`api.llm7.io`) & MLVoca 이중 폴백 (`mlvoca.com`)**: IP별 무료 익명 할당량(`Authorization: Bearer unused`) LLM7 3모델 체인 + MLVoca `deepseek-r1:1.5b` → `tinyllama` 자동 폴백 추가.
  - **Chrome / Edge 내장 온디바이스 AI (`chrome_builtin`)**: Prompt API(`LanguageModel` / `window.ai.languageModel`) 지원 추가 및 미지원 환경 클라우드 폴백 연결.
- **UI & 문서 동기화 (`ApiKeyModal.tsx`, `AIRoleplayView.tsx`, `patchNotesData.ts`, `docs/*`)**:
  - 9종 AI 엔진 선택기(`auto_free`, `kilo_free`, `ovhcloud_free`, `pollinations`, `cloudflare_free`, `llm7_free`, `mlvoca`, `chrome_builtin`, `gemini_byok`) 및 연결 방식 배지 적용, v4.5.0 버전·문서 전체 동기화 완료.

---

## 📌 Milestone: v4.4.1 — 전방위 심층 감사(Deep Audit) · BYOK 격리 · 응답 정규화 & 문서 현행화
- **Gemini 키 테스트 거짓 양성 제거 & BYOK 엄격 격리 (`ApiKeyModal.tsx`, `server.ts`, `freeAiService.ts`)**:
  - `ApiKeyModal` 키 테스트가 사전 조회 폴백을 유효 키로 오인하던 문제를 `sourcesUsed` 내 `'Gemini'` 확인 및 `401`/`429` 즉시 실패 처리로 교정.
  - 서버 7개 AI/사전 라우트에서 `gemini_byok` 모드 시 키 누락/실패를 서버 키·가짜 폴백으로 우회하지 않고 명확한 HTTP 오류로 분리.
- **무료 AI 스키마 정규화 · UI 방어 · 스토리지 정화 & 메타 일원화 (`freeAiService.ts`, `AIRoleplayView.tsx`, `PronunciationCorrectionReport.tsx`, `UserProfileModal.tsx`, `SurpriseParentNagPopup.tsx`, `GitHubUpdateModal.tsx`, `ErrorBoundary.tsx`, `server.ts`)**:
  - `{ items/words/goals: [...] }` 래핑 JSON 배열 언래핑 및 롤플레잉/음소 드릴/열거형 정규화 적용.
  - BYOK 안내 모달 1-클릭 무료 AI 전환 버튼 추가, 커스텀 대본 파싱 정화(`safeJsonParse`+`sanitizeDeepObject`), APK 다운로드 URL 검증 및 타이머 정리, `ErrorBoundary` AI 모드 보존, `/api/health`·`/api/apk/info` live `4.4.1` 응답 통일 및 전체 문서 동기화 완료.

---

## 📌 Milestone: v4.4.0 — 전 세계 API 키 없는 무료 오픈 AI 다중 워터폴 엔진 탑재
- **실시간 검증된 글로벌 키리스 무료 AI 3종 통합 (`freeAiService.ts`, `apiClient.ts`, `server.ts`)**:
  - Pollinations AI (`text.pollinations.ai`), Cloudflare Workers AI Gateway (`devtoolbox-api.workers.dev`), MLVoca Public Ollama (`mlvoca.com`) 실응답 검증 후 브라우저 직결(Per-User IP) + Express 프록시 2계층 워터폴 구현.
  - DeepSeek `<think>`·코드펜스 정화 및 프로토타입 오염 방지(`extractJsonFromAiText`) + 한국어 스키마 검증 적용.
- **전 UI 기능 키리스 무료 AI 해금 (`ApiKeyModal.tsx`, `Navbar.tsx`, `AIRoleplayView.tsx`, `AIGenerator.tsx`, `PronunciationCorrectionReport.tsx`, `UserProfileModal.tsx`, `CommercialDictionarySearch.tsx`, `App.tsx`)**:
  - 5종 엔진 선택기(`auto_free`, `pollinations`, `cloudflare_free`, `mlvoca`, `gemini_byok`) 및 실시간 지연시간 연결 테스터 구축, `AIRoleplayView` API 키 잠금 해제, 구형 `gemini-2.5-flash` 테스트 URL을 `gemini-3.1-flash-lite`로 교정.

---

## 📌 Milestone: v4.3.2 — 자아성찰 심층 감사(Deep Audit) · 버그 수정 & 문서 전면 현행화
- **스토리지 Compact v2 정확성 및 중복 차단 (`deviceStorageService.ts`, `autoSavePersistenceService.ts`)**:
  - `edu3000-*`, `curr-*`, `elem-sent-*`, `mid-sent-*`, `sat-sent-*` ID 프리픽스 인식을 추가해 기본 목록 인자 누락 시에도 3,210단어 전체 덤프를 방지했습니다.
  - 긴급 스냅샷(`flushEmergencyAppState`)에 기본 커리큘럼 인자를 전달하고 복원 시 정규화 키 기준 제자리 덮어쓰기 병합을 적용했습니다.
- **음성·오디오 비동기 레이스 컨디션 및 메모리 누수 해소 (`PronunciationCorrectionReport.tsx`, `ShadowingQuizView.tsx`, `PronunciationModal.tsx`)**:
  - `AbortController` + 디바운스로 초기 텍스트 인식과 지연 도착 `audioBlob` 간 이중 AI 요청 경합을 차단했습니다.
  - `ShadowingQuizView`의 `phaseRef`/`transcriptRef` 최신화 및 타이머·ObjectURL 정리, `PronunciationModal`의 `readyState >= 1` 즉시 구간 재생 분기 및 플립 타이머 정리를 완료했습니다.
- **Focus Routine 세션 큐 보호 · 전역 `alert()` 제거 · 서버 모델 현행화**:
  - `FocusRoutinePlayer` 세션 스냅샷 적용, 앱 내 모든 잔여 `alert()` 호출 비차단 토스트화, `handleImportData`의 `safeJsonParse`+`sanitizeDeepObject` 적용, 미사용 `PronunciationDeficiencyHighlighter.tsx` 삭제.
  - `server.ts` 지원 모델 라인업(`gemini-4-hydrogen`, `gemini-3.1-flash-lite`) 및 동적 버전/APK 메타 추출 정비, `README.md`·`docs/*`·`metadata.json`·`index.html` v4.3.2 전면 동기화.

---

## 📌 Milestone: v4.3.0 ~ v4.3.1 — AI 음소 발음 교정 리포트 & 5MB 저장소 95.2% 포화 해결
- **AI 음소(Phoneme) 단위 발음 교정 리포트 (`v4.3.0`)**:
  - `phonemeAnalysisUtils.ts`, `PronunciationCorrectionReport.tsx`, `pronunciationReportService.ts`, `/api/ai/pronunciation-report` 구축.
  - 구강 단면도 SVG 조음 위치 시각화, 내 발음 음소 구간 슬라이스 재생, 최소대립쌍 비교 연습 지원.
- **Compact v2 델타 압축 & 원클릭 JSON 백업 후 캐시 정리 (`v4.3.1`)**:
  - `localStorage` 점유율을 95.2%에서 5% 미만으로 경량화하고, `JsonBackupModal` 원클릭 백업+정리 및 실시간 게이지 갱신 구현.

---

## 📌 Milestone: v4.1.0 ~ v4.2.0 — 초심자 미니멀 `TodayHub` · SM-2 SRS · 3,210개 학년별 예문 교체
- **React.lazy 코드 분할 & Tailwind v4 토큰 · `TodayHub` / `FocusRoutinePlayer` / `srsEngineService.ts` 구축 (`v4.1.0`)**.
- **기존 상용구 예문 3,021건 전면 삭제 및 초등·중학·고등/수능 학년별 실사용 예문·번역 교체 (`v4.2.0`)**.

---

## 📌 이전 작업 내역 (Milestone: v3.58.0 엄마·아빠 잔소리 영어/한글 이중 지원 & 음성 자막 HUD)
- **원어민 영어 잔소리 대본 탑재**: 츤데레, 엄격, 다정 톤 및 30분 휴식 등 모든 상황에 원어민 영어(`toneDataMapEn`, `fallbackSituationsMapEn`) 대본 추가
- **3단 언어 모드 지원**: `[🇰🇷 한글]`, `[🇺🇸 English]`, `[🌐 한+영 듀얼]` 팝업 상단 및 HUD 하단 토글 제공
- **한+영 듀얼 순차 재생**: 영어(`en-US`) 발화 후 한국어(`ko-KR`) 연속 재생으로 청취 및 의미 연계 극대화
- **실시간 이중 자막 & 발화 중 네온 하이라이트**: 현재 발화 중인 언어에 맞춰 동적 링 및 엠버 하이라이트 제공

---

## 📌 이전 작업 내역 (Milestone: v3.11.0 GitHub 자동 배포 및 업데이트 시스템 구축)

### 1. 깃허브 자동 연동 및 다단 동적 버전 추출 파이프라인
- **버전 하드코딩 제거 (Single Source of Truth 구축):** `package.json`, `src/constants/version.ts`, `docs/PATCH_NOTES.md` 연동.
- **자동화 스크립트 작성:** `scripts/github-sync.bat`, `scripts/github-sync.sh`, GitHub Actions CI/CD (`.github/workflows/release.yml`).

### 2. GitHub Releases 기반 실시간 자동 업데이트 시스템
- `src/services/githubUpdateService.ts`, `src/components/GitHubUpdateModal.tsx` 구축.

### 3. 문서화 표준 구축
- `docs/SECURITY_REPORT.md`, `docs/DLL_SPECS.md`, `docs/LICENSE_KR.md`, `docs/LICENSE_EN.md`, `docs/SELF_REFLECTION_AUDIT.md` 신설 및 유지보수.
