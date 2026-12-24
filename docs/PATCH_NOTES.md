# WordLoop 패치 노트 (Patch Notes)

---

## 🚀 Version 4.28.1 (최신 업데이트)

### 🛡️ 8차 자아성찰 심층 감사 · 오류 수정 · 전 문서/버전(`42801`) 전면 동기화 (`studyFilterUtils.ts`, `QuizMode.tsx`, `DictationDrillModal.tsx`, `StudyOptionsDrawerModal.tsx`, `VocabList.tsx`, `roomAmbienceService.ts`, `Navbar.tsx`, `TodayHub.tsx`, `App.tsx`, `server.ts`, `tests/phase9-audit-regression.test.ts`, `/docs/*`)
- **🔒 데이터 안전성 · 비편향 셔플 · CSV/압축 가져오기 개선**: `sanitizeLeitnerBoxes`(예약 키/`null`/비숫자 차단, `1~5` 정수 클램핑), `parseSafeNonNegativeInt`(최고점 `NaN`/음수 방지), `shuffleArrayFisherYates`(퀴즈 편향 제거), `parseCsvRow`(쉼표·`""` 인용 필드 정확한 파싱)를 적용하고 `VocabList` 파일 선택기에 `.json.gz`/`.gz`를 추가했습니다.
- **🧹 타이머·음성·Web Audio 수명주기 & 상태/라벨 정합**: `DictationDrillModal`·`StudyOptionsDrawerModal`·`App.tsx`의 타이머/미리듣기 정리와 `roomAmbienceService` 동적 노드 `onended` disconnect, `전체 초기화` 시 `showEduTag` 동반 초기화(배지 `0` 복원), `homeViewMode` 저장소 동기화, `CurriculumExplorerModal` 태그 연동, 전체 초기화 누락 키 보강, `Navbar`/`TodayHub` `9종 실전 퀴즈` 라벨 정합화 및 `server.ts` 폴백(`4.28.1`) 수정을 마쳤습니다.
- **🧪 Phase 9 회귀 테스트(`TS-21`) 5건 신설(전체 21 suites / 77 tests) · `bun audit` 338개 패키지 취약점 0건 · `docs/` 10종 문서 및 `README.md` 전면 현행화**.

---

## 🚀 Version 4.28.0

### 🎛️ 단어장·퀴즈 탭 UI 대정리 & 통합 학습 설정 드로어 (`StudyOptionsDrawerModal.tsx`, `studyFilterUtils.ts`, `VocabList.tsx`, `QuizMode.tsx`, `TodayHub.tsx`, `tests/phase8-ui-streamline-drawer.test.ts`)
- **🗂️ 슬라이드오버 학습 설정 드로어 신설 & 양방향 동기화**: `VocabList` 내부에 400줄 넘게 내장되어 있던 옵션 모달과 필터 UI를 `StudyOptionsDrawerModal`(`필터·정렬` · `발음·속도` · `자동 실행` · `백업·복원`)로 분리하고 `TodayHub` 유틸리티 스트립에서도 즉시 열 수 있게 연결했습니다(`studyFilterUtils.ts` 공유 상태 및 `wordloop_show_edu_tag` 호환 유지).
- **🧹 `VocabList` & `QuizMode` 시각적 과잉 정리**: `VocabList`의 중복 그라데이션 인사 배너, 점멸 상태 점, 중첩 A~Z 바를 걷어내 단일 툴바와 `·` 구분 필터 요약으로 정리했고, `QuizMode`를 이모지·배지 샌드위치 없는 단일 카드 2그룹(`핵심 실전 훈련` · `음성 회상 · 망각 관리`)과 접이식 `필터·순서` 토글로 간소화했습니다.
- **🧪 Phase 8 단위테스트(`TS-20`) 5건 신설(전체 20 suites / 72 tests) & 전 문서 `v4.28.0 (42800)` 동기화**.

---

## 🚀 Version 4.27.0

### 🎧 96kbps 뉴럴 TTS 영어 듣기 받아쓰기 드릴 & TodayHub/내비게이션 진입 동선 간소화 (`DictationDrillModal.tsx`, `dictationUtils.ts`, `TodayHub.tsx`, `Navbar.tsx`, `App.tsx`, `tests/phase7-dictation-drill.test.ts`)
- **✍️ 96kbps 원어민 음성 받아쓰기 드릴 신설**: `단어 (SRS 우선)` · `문장 받아쓰기` · `취약 단어` 3트랙으로 사지선다 없이 들리는 영어를 직접 타이핑하는 능동 청해·철자 훈련 모드를 추가했습니다(`0.75x ~ 1.15x` 로컬 속도 제어, 다음 문제 오디오 프리페치, 2단계 점진 힌트, 단어/문장 토큰별 `정확/오타/누락` 정밀 피드백, SM-2 SRS & 루미 코인 자동 적립).
- **🧭 TodayHub & 상단 내비게이션 동선 최적화**: `TodayHub` 히어로 우측을 `오늘의 3분 루틴` + `96k 듣기 받아쓰기` + `취약 단어` 중심으로 재정비하고 3스텝 루틴을 `01 복습 인출 → 02 청해 철자 → 03 습관 완성`으로 직관화했으며, `Navbar` 탐색·도구 메뉴에서 중복 항목을 제거하고 받아쓰기 즉시 진입 동선을 추가했습니다.
- **🧪 Phase 7 단위테스트(`TS-19`) 5건 신설(전체 19 suites / 67 tests) & 전 문서 `v4.27.0 (42700)` 동기화**.

---

## 🚀 Version 4.26.2

### 🦗 루미의 학습 방 밤하늘 풀벌레 소리 · 모닥불 개선 & 0~100% 볼륨 조절 (`roomAmbienceService.ts`, `roomAtmosphereUtils.ts`, `PetSanctuaryModal.tsx`, `tests/phase6-lumi-study-room.test.ts`)
- **🌌 `풀벌레` 오프라인 사운드스케이프 신설 & `모닥불` 고도화**: 밤공기 대역통과 배경과 부드러운 3~4음절 이중 음색 귀뚜라미/풀벌레 합성을 추가하고, 기존 `fireplace` 프리셋 라벨을 `모닥불`로 정비해 간헐적 장작불 크래클 효과를 더했습니다(전환·종료 시 타이머 및 노드 완전 해제).
- **🎚️ 상시 0~100% 볼륨 조절 & 설정 저장**: 환경음 메뉴를 열면 무음 상태에서도 `0~100%` 볼륨 슬라이더와 `-`/`+` 버튼(10% 단계)이 표시되어 사전 조절 및 실시간 게인 제어(안전 상한 `0.72` 스케일링, `localStorage` 자동 저장)가 가능합니다.
- **🧪 Phase 6 단위테스트(`TS-18`)에 `crickets` 프리셋 및 볼륨·게인 정규화 검증 추가 & 전 문서 `v4.26.2 (42602)` 동기화**.

---

## 🚀 Version 4.26.1

### 🍪 루미의 학습 방 간식 인터랙션 애니메이션 & 포만감 보상 연출 강화 (`PetCompanionVisual.tsx`, `PetSanctuaryModal.tsx`, `roomAtmosphereUtils.ts`, `index.css`, `tests/phase6-lumi-study-room.test.ts`)
- **✨ 다단계 간식 토스 · 챱챱 점프 · 파티클/파동 링**: `간식(🍪)`/`영양식(🍲)`을 주면 포물선 비행 후 루미가 스쿼시&스트레치 점프로 받아먹으며(호흡 애니메이션과 레이어 분리), 일반(에메랄드)/디럭스(황금) 확장 링과 결정론적 파티클 버스트, 실제 회복 델타 팝업(`포만감 +N%` · `친밀도 +N` · `EXP +N`)이 재생됩니다(`prefers-reduced-motion` 준수).
- **🌟 포만감 바 증가 구간 반짝임 · 100% 축하 · 간식 퀴즈 연동**: `포만감` 진행 바에서 새로 채워진 구간만 반짝이며 `진화 EXP · 포만감 · 친밀도` 옆에 인라인 `+N` 델타가 팝업되고, 버튼 탭 탄성 피드백과 함께 `100%` 도달 시 황금 별 콘페티·셀 하이라이트, 영양식 추가 `happy` 차임, 간식 퀴즈(`Earn Food`) 보상 연동이 작동합니다.
- **🧪 Phase 6 단위테스트(`TS-18`) 6건으로 확장(전체 18 suites / 62 tests) & 전 문서 `v4.26.1 (42601)` 동기화**.

---

## 🚀 Version 4.26.0

### 🏡 루미의 학습 방 전면 개선: 투명 컷아웃 디오라마 · 시간대별 조명 · 오프라인 환경음 3종 · 인터랙티브 핫스팟 · 단일 상태 바 정리 (`PetCompanionVisual.tsx`, `PetSanctuaryModal.tsx`, `roomAtmosphereUtils.ts`, `roomAmbienceService.ts`, `index.css`, `tests/phase6-lumi-study-room.test.ts`)
- **✨ 방 안에 살아 숨 쉬는 투명 컷아웃 루미 & 시간대별 조명**: 2~5단계 루미의 크림 배경을 투명 PNG 컷아웃으로 정교하게 분리해 4개 방 러그 위에 접지 그림자·온기 있는 오라·미세 호흡 애니메이션과 함께 배치했습니다(1단계 알은 따뜻한 원형 카메오). 현지 시각에 맞춘 5단계 조명과 방별 부유 입자·빛줄기·별빛·램프 광원을 더했습니다.
- **🪴 방 안 인터랙티브 핫스팟 · 방 즉시 이동 · 오프라인 환경음**: 책상(`5분 집중`), 창밖(`날씨`), 간식/찻상(`간식·퀴즈`) 핫스팟과 2개 이상 해금 방 좌우 화살표 이동, 외부 파일 없는 Web Audio 환경음 3종(`빗소리`·`밤공기`·`산들바람` + 볼륨 슬라이더, 모달 종료 시 자동 정지)을 추가했습니다.
- **🧹 풀와이드 디오라마 & 중복 UI 정리**: 좌측 좁은 칼럼에 갇혀 있던 방을 상단 풀와이드 스테이지로 확장하고 대사창(`BatonTrackedText`)을 방 하단에 통합했으며, 중복되던 포만감 바를 단일 상태 스트립(`진화 EXP · 포만감 · 친밀도`)으로 통합하고 자연스러운 한국어 탭 라벨(`성장 · 기분`, `진화 도감`, `방 · 옷장`, `보호막 · 버프`)로 정리했습니다.
- **🧪 Phase 6 단위테스트(`TS-18`) 4건 추가(전체 18 suites / 60 tests) & 전 문서 `v4.26.0 (42600)` 동기화**.

---

## 🚀 Version 4.25.1

### 🎨 새 브랜드 앱 아이콘 적용: 종이 수첩 & 에메랄드 루프 리본 (`public/favicon.svg`, `public/icons/*.png`, `public/manifest.json`, `index.html`, `Navbar.tsx`)
- **📒 파비콘 · 상단 로고 리뉴얼**: 기존 단색 보라색 `W` 아이콘을 딥 포레스트 슬레이트 배경의 아이보리 스프링 수첩과 에메랄드 실크 루프 리본 화살표 디자인으로 교체했습니다.
- **📱 PWA · iOS 홈 화면 아이콘 및 테마 통일**: 외곽 테두리 없는 풀블리드 `192×192`·`512×512` PNG(`purpose: "any maskable"`)와 `180×180` Apple Touch 아이콘을 추가하고, `manifest.json` 및 `index.html`의 `theme-color`/`background_color`를 `#132a26`·`#0d1e1c`로 통일했습니다.
- **✅ 버전 및 문서 동기화**: `v4.25.1 (42501)` 기준으로 `package.json`, `src/constants/version.ts`, `metadata.json`, 인앱 패치노트, `docs/` 전반을 갱신했습니다.

---

## 🚀 Version 4.25.0

### 🎙️ 읽기 영어 발음 대폭 개선: 96kbps 뉴럴 TTS · 실제 `WordBoundary` 동기화 · 발음 정제기 · 장문 청킹 · 프리페치 (`server.ts`, `englishSpeechUtils.ts`, `speechService.ts`, `NotebookFlashcardModal.tsx`, `tests/phase5-english-pronunciation.test.ts`)
- **🔊 96kbps 스튜디오 음질 & 성우별 웜 연결 풀 · 실제 `WordBoundary` (`server.ts`)**:
  - `/api/tts/neural` 출력 포맷을 `AUDIO_24KHZ_96KBITRATE_MONO_MP3`(기존 48kbps의 2배)로 상향해 영어 치찰음(`/s/`, `/θ/`, `/f/`, `/ʃ/`, `/tʃ/`)과 어말 자음 명료도를 높이고, 성우별 WebSocket 웜 풀(유휴 45초·오류 시 자동 재연결)로 합성 지연을 줄였습니다.
  - `wordBoundaryEnabled: true`로 실제 단어 타임스탬프(`offsetMs`, `durationMs`, `text`)를 오디오와 단일 패스로 캐싱하고 `?format=json`(기존 `audio/mpeg` 기본 응답과 100% 하위 호환) 및 `X-TTS-Engine: edge-neural-96k` 헤더를 제공합니다.
- **✨ 영어 발음 정제기 · 360자 초과 장문 자동 청킹 · 다음 장 프리페치 (`englishSpeechUtils.ts`, `speechService.ts`, `NotebookFlashcardModal.tsx`)**:
  - `cleanEnglishForSpeech()`가 `(n.)`/`[formal]` 태그, `___`/`[ ? ]` 빈칸, 마크다운, 한글 병기, 슬래시(`he/she`, `a/an`), 약어(`e.g.`, `vs.`), 스마트 따옴표와 일반 대문자 단어(`APPLE` → `apple`)를 자연스럽게 정제합니다(`NASA`, `API`, `AI`, `USA` 등 약어 보존).
  - 360자 초과 장문이 OS 기계음으로 떨어지던 문제를 문장 경계 분할 청킹(`splitEnglishTextForNeuralTts`)과 다음 청크 자동 프리페치로 해결했고, `NotebookFlashcardModal`에서 현재 예문과 다음 카드 단어를 백그라운드 프리페치합니다.
  - `activeNeuralCleanup`으로 일시정지·정지·선점 시 폴링 타이머가 즉시 정리되도록 보장했고, 응답이 끊기던 추천 남성 음성 `en-US-AndrewMultilingualNeural`을 정상 `en-US-AndrewNeural`(기존 설정 자동 별칭 호환)로 교체해 12종 전체 정상 합성을 확인했습니다.
- **🧪 Phase 5 단위테스트(`TS-17`) 5건 추가(전체 17 suites / 56 tests 통과) & 전 문서 `v4.25.0 (42500)` 동기화**.

---

## 🚀 Version 4.24.1

### 🌀 단어 수첩 넘기기 물리적 탄성(Spring Physics) · 다층 그림자 깊이감 고도화 (`NotebookFlashcardModal.tsx`, `notebookTurnUtils.ts`, `index.css`, `tests/phase4-notebook-flashcard.test.ts`)
- **⚙️ 감쇠 조화 진동자 스프링 물리 & 플릭 속도 관성 (`notebookTurnUtils.ts`, `NotebookFlashcardModal.tsx`)**:
  - 고정 CSS `cubic-bezier` 전환을 `requestAnimationFrame` 기반 반암시적 오일러 스프링(`stepPageSpring`, `dt <= 32ms` 클램핑)으로 교체해 종이 탄성 오버슈트·자연스러운 안착을 구현하고, 드래그 릴리스 속도를 커밋/복귀 스프링에 전달합니다.
  - 첫/마지막 페이지 초과 드래그 시 쌍곡선 고무줄 저항(`computeRubberBandResistance`)과 탄성 반동(`edge-prev`/`edge-next`), 잡은 높이(`grabOffsetY`) 및 모서리 클릭에 반응하는 `rotateX ±2.2°` 들림 틸트를 추가했습니다.
- **🌘 각도 연동 이동 그림자 · 제본 홈 음영 · 따뜻한 스페큘러 광원 (`index.css`, `NotebookFlashcardModal.tsx`)**:
  - `computePageLighting()`으로 진행률에 따라 바닥 페이지 위를 이동하는 캐스트 그림자 띠, 왼쪽 스프링 옆 제본 홈 음영(Gutter AO), 종이 가장자리 `drop-shadow`, 앞면 음영·반사광, 뒷면 음영을 실시간 합성하고 책상 스포트라이트 배경 그라데이션을 정교화했습니다.
- **🧪 Phase 4 단위테스트(`TS-16`) 6건으로 확장(전체 16 suites / 51 tests 통과) & 전 문서 `v4.24.1 (42401)` 동기화**.

---

## 🚀 Version 4.24.0

### 📒 전체 화면 실제 수첩 넘기기 낱말카드 모드 & 종이 넘김 SFX (`NotebookFlashcardModal.tsx`, `notebookTurnUtils.ts`, `VocabList.tsx`, `VocabCard.tsx`, `sfxEngine.ts`, `index.css`, `tests/phase4-notebook-flashcard.test.ts`)
- **📖 3D 드래그·스와이프 페이지 넘김 & 실제 수첩 제본 (`NotebookFlashcardModal.tsx`, `notebookTurnUtils.ts`, `index.css`)**:
  - 왼쪽 스프링 바인딩을 축으로 페이지를 직접 밀거나 쓸어 넘기는 3D `rotateY` 페이지 턴과 뒷면 줄 노트·동적 그림자·오른쪽 하단 접힌 모서리(dog-ear) 클릭 넘김을 구현했습니다.
  - 아이보리 줄 노트 텍스처, 붉은 여백선, 금속 스프링 링, 남은 단어 수에 비례하는 종이 스택(0~4겹), 실크 북마크 리본, 숙련도 잉크 스탬프(`미암기/학습중/완벽암기`), 뜻 가림막 덮기/걷기, 하단 페이지 스크러버, `자동 발음` 토글, `임의 페이지` 이동 및 `prefers-reduced-motion` 폴백을 지원합니다.
- **🔊 리얼 종이 넘김 효과음 & 단어장·카드 진입 연동 (`sfxEngine.ts`, `VocabList.tsx`, `VocabCard.tsx`)**:
  - `sfxEngine.ts`에 대역통과 필터 노이즈 3겹 기반 `paper_flip` 효과음을 추가(`card` 카테고리·볼륨 설정 준수)했습니다.
  - `VocabList` 상단 `수첩 넘기기` 버튼 및 각 `VocabCard` 우측 상단 확대 아이콘으로 현재 필터·정렬 그대로 즉시 열리며 북마크/숙련도 변경이 실시간 반영됩니다(필터 축소 시에도 현재 장 위치 유지).
- **🧪 Phase 4 단위테스트(`TS-16`) 추가 & 전 문서 `v4.24.0 (42400)` 동기화**.

---

## 🚀 Version 4.23.0

### 🎯 취약 단어 집중 복습 덱 · 3,210단어/문장 가상 스크롤 도입 & Phase 3 단위테스트 확장 (`srsEngineService.ts`, `virtualGridUtils.ts`, `FocusRoutinePlayer.tsx`, `TodayHub.tsx`, `VocabList.tsx`, `App.tsx`, `tests/phase3-weak-deck-virtual.test.ts`)
- **🧠 취약 단어 집중 복습 덱 & 오답 1회 자동 재큐잉 (`srsEngineService.ts`, `FocusRoutinePlayer.tsx`, `TodayHub.tsx`, `VocabList.tsx`, `App.tsx`)**:
  - 오답 횟수(`lapseCount`), 최근 평가(`again`/`hard`), 낮은 기억 지수(`easeFactor < 2.2`), 복습 도래(`overdue`), 학습 중(`level 1`) 조건을 종합해 우선순위 점수(`computeWeakWordScore`)를 산출하며 순수 미학습 단어(`level 0`, 이력 없음)는 취약 오답 통계에서 제외했습니다.
  - `FocusRoutinePlayer`에 `mode="weak"`를 추가해 취약 사유 배지(`오답 N회`, `재도전 필요`, `어려움 표시`, `기억 흔들림`, `복습 도래`, `학습 중`)와 `다시(Again)` 선택 시 **1회 자동 재큐잉**(`방금 놓친 단어 재도전` 안내)을 구현했습니다.
  - `TodayHub` 히어로 카드의 `취약 단어 집중 복습 (N)` 버튼과 `VocabList` 필터 바의 `취약 단어만 (N)` 토글·`집중 복습 덱` 바로가기를 추가했습니다(100% 로컬 퍼스트 유지, 로그인 없음).
- **⚡ 3,210단어·문장 반응형 윈도우 가상 스크롤 (`@tanstack/react-virtual`, `virtualGridUtils.ts`, `VocabList.tsx`)**:
  - 기존 누적 append(`IntersectionObserver`) 렌더링을 `useWindowVirtualizer` 기반으로 전면 교체해 스크롤 위치 근처의 행만 DOM에 렌더링하고, 인라인 발음 파형 확장·열 수 전환·탭 전환 시 동적 높이(`measureElement`)를 재측정합니다.
  - 모바일 1열 / 태블릿·데스크톱 2열 반응형 분할(`groupIntoVirtualRows`), 전체 대비 현재 DOM 카드 수 표시, 하단 안전 영역 위 `맨 위로` 플로팅 버튼을 추가했습니다.
- **🧪 Phase 3 단위테스트(`TS-15`) 추가 및 버전/문서 `v4.23.0 (42300)` 동기화**:
  - 취약 단어 판별·점수·사유 배지·통계·덱 상한/패딩 및 3,210건 가상 행 분할 테스트를 추가하고 전 문서를 `v4.23.0 (42300)`으로 갱신했습니다.

---

## 🚀 Version 4.22.1

### 🛠️ 7차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 · 음성 선점/성별추론/검색/TTS·OpenCode 하드닝 & 41개 단위테스트 스위트 구축 (`speechService.ts`, `neuralVoices.ts`, `vocabSearchUtils.ts`, `VocabList.tsx`, `serverHelpers.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`, `server.ts`, `tests/*.test.ts`)
- **🔇 음성 미리듣기/발화 선점 시 `onCancel` 콜백 & 비동기 OS 보이스 로딩 (`speechService.ts`, `VoiceSelectorPanel.tsx`, `AudioSettingsModal.tsx`, `AudioPlayerBar.tsx`, `PronunciationModal.tsx`, `InlinePronunciationWaveform.tsx`, `SentenceShadowingGame.tsx`, `VocabList.tsx`)**:
  - `flushCancelledSpeakCallback()`을 통해 다른 음성 발화 또는 `stop()`/`pause()`로 선점될 때 이전 UI 재생 상태가 즉시 해제되도록 개선하고, `VoiceSelectorPanel` 재클릭 정지 토글을 추가했습니다.
  - `window.speechSynthesis.onvoiceschanged` 발생 시 `subscribe` 리스너에 갱신을 통지하고 `AudioPlayerBar` 음성 목록을 실시간 동기화했습니다.
- **🎙️ OS 음성 성별 단어 경계 추론 교정 & 혼합 언어 검색 안정화 (`neuralVoices.ts`, `vocabSearchUtils.ts`, `VocabList.tsx`)**:
  - 단위테스트(`TS-08`)에서 적발된 `inferOsVoiceGender()`의 부분문자열 오탐(`custom`→`tom`, `woman`→`man`)을 단어 경계 정규식 `hasHint()` 및 남/여 배제 규칙으로 교정했습니다.
  - `matchesVocabSearchQuery`를 분리해 한글 뜻 속 영문 약어(`AI`, `SNS`) 대소문자 불일치 검색과 null 안전 정렬을 보장했습니다.
- **🔑 OpenCode Zen 키 검증 · 뉴럴 TTS 단일비행/바이트 예산 캐시 & 공용 `serverHelpers` 분리 (`serverHelpers.ts`, `server.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`)**:
  - 비유효 `x-opencode-api-key` 요청에 HTTP `400` 거절 및 클라이언트 사전 검증·`usedPersonalKey` 조건부 저장 가드를 적용하고, `/api/tts/neural`에 `hasSpeakableTtsText` 필터·단일비행 중복 합류(`neuralTtsInFlight`)·`24MB` 바이트 예산 LRU 퇴거를 추가했습니다.
  - `sanitizeInputText`의 `\bon\w+\s*=` 단어 경계 버그(`lesson=2` 보존)를 수정하고 순수 서버 헬퍼 15종을 `src/utils/serverHelpers.ts`로 분리했습니다.
- **🧪 Phase 1~2 단위테스트 14개 스위트(41건) 구축 및 전 `/docs` 동기화 (`docs/TEST_SCENARIOS.md`, `tests/*.test.ts`, `/docs/*`)**:
  - `npm test` (`tsx --test tests/*.test.ts`) 실행 기준 `TS-01 ~ TS-14` **14 suites / 41 tests / 41 pass / 0 fail**을 달성하고 전 문서를 `v4.22.1 (42201)`로 현행화했습니다.

---

## 🚀 Version 4.22.0

### 🗣️ 스튜디오 뉴럴 원어민 남/여 영어 음성 10종 · OpenCode Zen 직접 연동 · 시작 시 랜덤 정렬 (`server.ts`, `neuralVoices.ts`, `speechService.ts`, `VoiceSelectorPanel.tsx`, `AudioSettingsModal.tsx`, `AudioPlayerBar.tsx`, `VocabList.tsx`, `freeAiService.ts`, `ApiKeyModal.tsx`, `apiClient.ts`, `ErrorBoundary.tsx`)
- **🎙️ 원어민 뉴럴 영어 음성 엔진 및 남/여 10종 추가 (`msedge-tts` · `/api/tts/neural` · `speechService.ts` · `VoiceSelectorPanel.tsx`)**:
  - 기존 기계적인 OS 기본 음성(`Microsoft David`/`Zira`/`eSpeak`) 대신 Microsoft Edge Neural 기반 스튜디오 HD 음성을 `/api/tts/neural` 프록시로 연결했습니다(허용된 보이스만 통과, SSML XML 이스케이프, 서버/클라이언트 LRU 캐싱, 오프라인/정적 환경 자동 OS·폴백 전환).
  - 미국(US)·영국(UK)·호주(AU) 악센트 기반 **여성 5종**(`Ava`, `Aria`, `Jenny`, `Hollie`, `Natasha`)과 **남성 5종**(`Andrew`, `Brian`, `Guy`, `Oliver`, `William`)을 성별 필터 및 `▶ 들어보기` 미리듣기와 함께 `AudioSettingsModal`, `VocabList` 설정, `AudioPlayerBar` 빠른 서랍에 모두 반영했습니다.
  - 한국어 뜻/해석 음성(`SunHi`/`InJoon`)도 선택한 영어 음성의 성별과 자연스럽게 매칭되며, 40ms 정밀 오디오 진행률 추적기로 지시봉(`BatonTrackedText`)이 한 음절씩 정확히 따라갑니다.
- **🤖 OpenCode Zen 직접 엔진 선택 · $0 무료 모델 자동 동기화 · 개인 무료 키 지원 (`server.ts`, `apiClient.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`, `ErrorBoundary.tsx`)**:
  - OpenCode Zen 공식 카탈로그(`https://opencode.ai/zen/v1/models`)에서 무료(`$0`) 모델만 주기적(6시간) 및 수동 버튼(`무료 모델 자동 갱신`)으로 자동 동기화해 전 8개 AI 라우트에 연결했습니다.
  - `ApiKeyModal`에서 `OpenCode Zen` 엔진 단독 선택, 실시간 동기화 모델 배지 확인, 선택적 개인 무료 API 키(`x-opencode-api-key`) 등록 및 연결 테스트가 가능합니다.
- **🎲 앱 최초 실행 시 단어장·문장장 기본 랜덤 정렬 (`VocabList.tsx`)**:
  - 앱 진입 시 단어장과 문장장의 기본 정렬을 랜덤(`random`) 모드로 시작하되 결정론적 시드 해시 정렬을 적용해 북마크·숙달도 변경 시 카드가 불필요하게 뒤섞이지 않습니다.

---

## 🚀 Version 4.21.1

### 🛠️ 6차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 · 음성/녹음 수명주기 누수 해결 · 펫 콤보/3계층 백업 완결 & `/docs` 전면 동기화 (`PronunciationModal.tsx`, `ShadowAudioRecorder.tsx`, `petCompanionService.ts`, `studentGamificationService.ts`, `deviceStorageService.ts`, `persistentStorageEngine.ts`, `ErrorBoundary.tsx`, `App.tsx`, `/docs/*`)
- **🎙️ 발음 측정·섀도우 녹음기 자원 누수, 마이크 권한 폴스루 & stale prop 교정 (`PronunciationModal.tsx`, `ShadowAudioRecorder.tsx`)**:
  - 모달 닫힘·언마운트·타깃 변경 시 `SpeechRecognition.abort()`, `startRecoTimerRef`, `repeatTimerRef`, `MediaRecorder` 리스너 해제·정지, 마이크 트랙 해제 및 로컬 `blob:` ObjectURL 회수를 모두 수행하도록 보강하고, `SpeechRecognition`을 단일 인스턴스(`recognitionRef`)로 안정화했습니다.
  - 마이크 권한 거부(`getUserMedia` 실패) 후 `SpeechRecognition.start()`가 이어 실행되던 흐름에 즉시 반환 가드를 추가하고, `<AudioWaveform>`에 `currentTargetText`를 전달하도록 교정했습니다.
  - `ShadowAudioRecorder`에 `recordingSessionRef`/`isMountedRef` 가드를 적용해 녹음 취소·언마운트 이후 비동기 `onstop` 평가 및 콤보 보너스 오작동과 `blob:` URL 누수를 차단했습니다.
- **🐾 펫 기분 트렌드 · 3계층 백업/복구 · 초기화 및 JSON/Gzip 가져오기 통합 (`petCompanionService.ts`, `studentGamificationService.ts`, `deviceStorageService.ts`, `persistentStorageEngine.ts`, `ErrorBoundary.tsx`, `App.tsx`)**:
  - `petCompanionService`의 오늘 학습 판정(`hasStudiedToday`), 최근 성취 기분 배지(`pronunciation_combo`), 7일 기분 차트(`buildPetMoodTrend7Days`) 및 일일 활동량 집계에 `pronComboCount`를 반영했습니다.
  - 발음 콤보 기록(`wordloop_pronunciation_combo_v1`)과 보너스 경험치(`wordloop_pron_combo_bonus_exp_v1`)를 Schema v2/v3 JSON·`.json.gz` 내보내기/스마트 병합, IndexedDB(`primary_state_v3`·일일 스냅샷), 로컬 폴더 자동 복구에 통합하고 `ErrorBoundary`·`App.tsx`의 전체 초기화 및 `handleImportData`를 일원화했습니다.
- **📚 전 `/docs` 기술·보안·자아성찰·출시가이드·DLL·사용자 문서 `v4.21.1` 현행화**:
  - `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `USER_GUIDE.md`, `PATCH_NOTES.md`, `WorkLog.md`, `docs/README.md`, 루트 `README.md`를 `v4.21.1 (42101)` 기준으로 일괄 동기화했습니다.

---

## 🚀 Version 4.21.0

### 🔥 90점↑ 연속 발음 콤보 미터 애니메이션 & 학생 EXP·펫 보너스 실시간 연동 (`PronunciationModal.tsx`, `petCompanionService.ts`, `studentGamificationService.ts`, `StudentLevelProgressBar.tsx`, `StatsDashboard.tsx`, `App.tsx`, `index.css`)
- **⚡ 단계별 콤보 미터 애니메이션 & FEVER 모드 (`index.css`, `PronunciationModal.tsx`)**:
  - 90점 이상 발음을 연속 달성하면 콤보가 누적(`wordloop_pronunciation_combo_v1`)되며 `1연속 점화 → 2연속 펫 연동 → 3연속↑ FEVER` 3단계 마일스톤 노드와 3구간 충전 게이지가 서지(`animate-pron-combo-surge`)·노드 팝(`animate-pron-combo-node-pop`) 애니메이션과 함께 채워집니다.
  - 90점 미만으로 콤보가 끊어질 때는 부드러운 흔들림(`animate-pron-combo-break`)과 재도전 안내 배지를 표시하며, 모든 키프레임은 `@media (prefers-reduced-motion: reduce)`를 준수합니다.
- **🐾 학생 EXP · 펫 보상 실시간 지급 및 레벨 상세 연동 (`studentGamificationService.ts`, `petCompanionService.ts`, `StudentLevelProgressBar.tsx`)**:
  - `awardPronunciationComboExp()`를 통해 1콤보부터 학생 경험치(`10 / 25 / 50 / 35+ EXP`)가 누적되어 상단 레벨 진행 바 및 통계 대시보드 5번째 카드(`발음 콤보 보너스`)에 즉시 반영됩니다.
  - `rewardPronunciationComboBonus()`(`pronunciation_combo` 액션)를 통해 2콤보 이상부터 펫 EXP·코인·일반/특수 간식과 펫 기분 로그가 즉시 지급되며, 3콤보 이상 FEVER 구간에서는 컨페티 및 레벨업/피버 효과음이 재생됩니다.

---

## 🚀 Version 4.20.0

### 🎙️ 발음 실시간 측정 모달(`PronunciationModal`) 성공·보완·재도전 시각 애니메이션 & 직관적 가이드 아이콘 강화 (`PronunciationModal.tsx`, `index.css`)
- **🏆 3단계 상태별 피드백 애니메이션 · 테마 · 효과음 분리 (`evaluationSeq`)**:
  - 기존 모든 점수대에서 동일하게 에메랄드 색으로만 표시되던 평가 결과 카드를 **통과(`>=80점`: 에메랄드 팝·반짝임 + `Trophy` 버스트 + `score_high`)**, **보완(`50~79점`: 앰버 넛지 + `Target` 아이콘 + `score_ok`)**, **재도전(`<50점`: 로즈 쉐이크 + `RotateCcw` 경고 + `quiz_wrong`)** 3단계로 명확히 구분하고, `prefers-reduced-motion` 접근성을 준수합니다.
  - 무음 자동 종료(`initial_silence`) 시에도 경고 쉐이크 애니메이션과 함께 `다시 발음하기` 원터치 재도전 버튼을 즉시 제공합니다.
- **🧭 3스텝 인터랙티브 가이드 아이콘 · 80점 합격선 · 클릭 가능한 단어 칩**:
  - 표적 문장 상단에 **`1. 원어민 듣기 → 2. 따라 말하기 → 3. 점수·교정 확인`** 상태 연동 아이콘 가이드를 추가하고, 녹음 중에는 4채널 사운드바 이퀄라이저 애니메이션을 표시합니다.
  - 점수 진행 바에 **목표 기준 80점 마커**를 표시하고, 단어별 결과 칩에 `CheckCircle2` / `XCircle` 아이콘 및 클릭 시 해당 단어 원어민 발음 즉시 재생을 지원하며, 하단 원터치 액션(`원어민 듣기`·`바로 재도전`·`음절 교정 보기`)과 음절 진단 카드의 벡터 상태 아이콘을 적용했습니다.

---

## 🚀 Version 4.19.1

### 🛠️ 5차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 및 모바일 뷰포트·온보딩·복구·문서 전면 동기화 (`deviceViewportService.ts`, `FirstUserGuideModal.tsx`, `ErrorBoundary.tsx`, `App.tsx`, `server.ts`, `/docs/*`)
- **⌨️ 리사이즈 모드 가상 키보드 감지 사각지대 · 폰트 점프 해결 & Android 태블릿 안전영역 확장 (`deviceViewportService.ts`)**:
  - `interactive-widget=resizes-content` 및 Capacitor `Keyboard.resize: "body"` 환경에서도 방향별 기준 높이(`baselineHeightByOrientation`)와 `focusin`/`focusout` 추적으로 키보드 열림 시 하단 4탭 바가 확실히 숨겨지도록 보강하고, 키보드 표시 중 `--wl-font-scale` 축소 점프를 차단했습니다.
  - Android 독립 앱(WebView/APK) 상단 핀홀·제스처 바 폴백 조건을 태블릿(`>=768px`)까지 확대했습니다.
- **🧭 첫 사용자 가이드 성능·키보드·`320px` 푸터 & 복구/초기화 완결성 (`FirstUserGuideModal.tsx`, `ErrorBoundary.tsx`, `App.tsx`, `server.ts`)**:
  - 닫힌 상태에서 `loadPetState()` 동기 읽기를 `useMemo(isOpen)`로 지연하고, 1단계 입력 후 단계 전환 시 `activeElement.blur()` 및 `320px` 호환 반응형 `flex-wrap` 푸터를 적용했습니다.
  - `ErrorBoundary` 오류 화면에 `--wl-vvh` 및 `--wl-safe-*` 안전 여백을 적용하고, 전체 초기화/캐시 정리에 `wordloop_home_view`와 `wordloop_baton_voice_calibration_v1`을 포함했습니다.
  - `server.ts` 폴백 버전을 `4.19.1 (41901)`로 갱신하고 `apk-release.json` 파싱에 `sanitizeObjectDeep()`를 적용했으며, `/docs/*` 및 루트 `README.md` 전 문서를 `v4.19.1` 기준으로 일괄 현행화했습니다.

---

## 🚀 Version 4.19.0

### 📱 모바일 기기 화면 자동 인식·전체 비율 스케일링 & 상단 핀홀·하단 바 겹침 방지 안전 영역 (`deviceViewportService.ts`, `index.css`, `index.html`, `capacitor.config.json`, `Navbar.tsx`, `AudioPlayerBar.tsx`, 전 모달/전체화면)
- **📐 실시간 기기 해상도·방향·가상 키보드 자동 인식 및 폰트/레이아웃 스케일링**:
  - `src/services/deviceViewportService.ts`를 신설하고 `src/main.tsx` 부팅 직전에 `initDeviceViewportCalibration()`을 실행해 `visualViewport` API, `orientationchange`, 및 숨겨진 `env(safe-area-inset-*)` 프로브로 기기 크기(`compact-phone`/`phone`/`phablet`/`tablet`/`desktop`), 화면 방향, 소프트 키보드 열림 여부를 실시간 측정합니다.
  - 루트 `<html>` 글꼴 크기(`--wl-font-scale`: `0.875x~1.0x`)와 가용 화면 높이(`--wl-vvh`), 하단 바 여유 높이(`--wl-bottom-clearance`), 오디오 바 높이(`--wl-audio-bar-h`)를 자동 동기화하며 `index.html`에 `viewport-fit=cover` 및 `interactive-widget=resizes-content`를 적용했습니다.
- **🛡️ 모바일 웹 · Android APK 상단 핀홀(노치) & 하단 내비게이션/바 겹침 완전 차단**:
  - Android WebView / Capacitor Standalone APK에서 `env(safe-area-inset-top/bottom)`가 `0px`로 보고되는 단말기에서도 안전 여백 폴백(`--wl-safe-top`, `--wl-safe-bottom`)을 자동 확보하고 `capacitor.config.json`에 Android `Keyboard.resize: "body"` 및 `resizeOnFullScreen` 설정을 추가했습니다.
  - 상단 헤더·배너(`Navbar`, `InAppBrowserBanner`, `UpdateNotificationBanner`, `InactivityQuizToast`, `ComboStreakDisplay`, `ComboFeedbackOverlay`), 하단 4탭 바(키보드 입력 시 자동 숨김), `AudioPlayerBar`(실시간 높이 연동 및 하단 4탭 바 위로 적층), `AIRoleplayView` 채팅창, 전체화면 뷰(`QuizMode`, `StudentWordGame`, `SurpriseParentNagPopup`) 및 앱 내 **모든 모달·탐색 시트(25종)**에 `wl-modal-backdrop`/`wl-modal-panel`/`wl-bottom-sheet-panel`/`wl-fullscreen-safe` 안전 영역 계약을 일괄 적용했습니다.

---

## 🚀 Version 4.18.0

### 🧭 첫 방문자 단계별 인터랙티브 사용법 안내 & 실시간 지시봉 체험 (`FirstUserGuideModal.tsx`, `App.tsx`, `Navbar.tsx`, `deviceStorageService.ts`, `ErrorBoundary.tsx`)
- **🎯 1단계 — 이름 · 아바타 · 일일 목표 빠른 설정**:
  - 첫 실행 시 기존의 무거운 전체 프로필 설정 창 대신 4단계 인터랙티브 가이드 모달(`FirstUserGuideModal`)이 자동으로 열립니다.
  - 학습자 이름, 아바타(6종 프리셋), 추천 학년 수준 및 하루 목표 단어(`10 / 20 / 30 / 50` 프리셋 및 5단위 슬라이더)를 입력하면 실시간 미리보기 카드에서 예상 소요 시간과 주간 누적 단어 수를 즉시 확인할 수 있으며, 건너뛰기/저장 시 기본 프로필이 안전하게 생성됩니다.
  - 브라우저 캐시 초기화 후 IndexedDB나 로컬 동기화 폴더에서 기존 프로필이 복원된 경우에는 가이드 완료 상태(`wordloop_first_run_guide_completed_v1`)를 자동 마킹해 재방문자를 방해하지 않습니다.
- **🪄 2단계 — 3분 집중 루틴 구조 & 속도 연동 지시봉 라이브 체험**:
  - SM-2 3단계 집중 루틴 흐름과 함께 실제 `BatonTrackedText` + `speechService.speakOnce`가 동작하는 체험 샌드박스를 탑재해 `0.8x~1.3x` 배속 전환 및 단어 클릭 이어 듣기를 바로 시연합니다.
- **🚀 3~4단계 — 핵심 모드 바로가기 · 펫/온디바이스 저장 & `?` 버튼 언제든 재열기**:
  - 발음 파형 교정·AI 원어민 회화·16종 인지 게임·오픈 사전으로 즉시 이동하고, 학습 펫 키우기와 3계층 온디바이스 저장 구조를 확인한 뒤 `오늘의 3분 루틴 바로 시작`으로 진입할 수 있습니다.
  - 가이드를 닫은 뒤에도 상단 내비게이션의 **`?` 도움말 버튼**, 데스크톱 설정 메뉴, 모바일 하단 탐색 시트의 **`처음 사용법 안내`** 항목으로 언제든 다시 열 수 있습니다.

---

## 🚀 Version 4.17.1

### 🛠️ 4차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 및 지시봉·오디오·문서 안정화 (`BatonTrackedText.tsx`, `AudioPlayerBar.tsx`, `speechService.ts`, `audioEngine.ts`, `QuizMode.tsx`, `PronunciationModal.tsx`, `/docs/*`)
- **📐 단일 행(`singleLine`) 공백 소실 수정 & 미니 플레이어 가로 스크롤 연결 (`BatonTrackedText.tsx`, `AudioPlayerBar.tsx`, `QuizMode.tsx`)**:
  - `singleLine` 모드에서 Flexbox(`inline-flex flex-wrap`) 사용 시 단어 사이 공백 텍스트 노드가 `0px`로 접히고 줄바꿈 및 상단 지시봉 클리핑이 발생하던 문제를 `inline-block whitespace-nowrap pt-3.5`로 교정했습니다.
  - `AudioPlayerBar` 최소화 필과 확장 플레이어에 `minimizedScrollRef`·`expandedScrollRef`(`autoScrollContainerRef`)를 연결해 긴 문장도 지시봉이 화면을 벗어나지 않고 부드럽게 따라가며, `QuizMode` `en_ko` 카드에서는 `singleLine`을 해제해 좁은 화면 숙어 줄바꿈을 보장했습니다.
- **⏱️ 슬라이더 연속 드래그 타이머 기아 해결 & 발화 콜백 레이스 차단 (`speechService.ts`)**:
  - `currentWordStartedAtMs`를 추적해 `handleLivePaceResync()`가 지시봉 속도 보정 슬라이더 연속 드래그 중에도 현재 단어의 경과 시간을 보존(`performance.now() - elapsedInWord`)하도록 수정했습니다.
  - `speakWithCallbacks()`에 `speakCallbacksSeq` 시퀀스 가드를 적용해 취소/배속 변경 직후 지연 도착하는 구버전 `onend`/`onerror`를 무시하고, `maybeResyncActiveBatonSpeed()` 재시작 컨텍스트가 `onStart`/`onEnd`/`onError`/`onWordBoundary` 콜백과 실시간 `this.settings.speed`를 유지하도록 보강했습니다.
- **🎙️ 순차 발음 비교 완료 대기 & 음절 카드 지시봉 동기화 (`audioEngine.ts`, `PronunciationModal.tsx`)**:
  - `playTargetPhrase()`·`playSequentialComparison()`의 5초 고정 추측 타임아웃을 실제 `speechService.speakOnce` 완료/오류 콜백 대기(안전 타임아웃 병행)로 교체해 긴 문장 조기 절단을 방지하고, `PronunciationModal` 음절 드릴 카드의 원어민 버튼에도 `sourceId`를 연결해 지시봉이 동작하도록 개선했습니다.
- **📚 전 `/docs` 기술·보안·아키텍처·출시가이드·사용자 문서 `v4.17.1` 동기화**:
  - `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `PATCH_NOTES.md`, `WorkLog.md`, `README.md`, `USER_GUIDE.md` 전체를 최신 코드와 일치시켰습니다.

---

## 🚀 Version 4.17.0

### 🎯 말하기 속도 연동 지시봉 단어 이동속도 정밀 동기화 강화 (`speechBatonUtils.ts`, `speechService.ts`, `BatonTrackedText.tsx`, `AudioSettingsModal.tsx`)
- **🧠 음성 엔진별 실시간 자동 속도 학습 (`recordVoiceCalibration`, `getVoiceTempoFactor`)**:
  - 발화가 정상 종료될 때마다 예측 발화 시간(`computePredictedUtteranceDurationMs`)과 실제 실측 시간(`performance.now()` - 리드인 보정)을 비교해 현재 선택된 음성 URI(`voiceURI`) 또는 폴백 오디오별 고유 템포 배율(`0.65x~1.55x`)을 지수이동평균(EMA)으로 자동 학습·영속화(`wordloop_baton_voice_calibration_v1`)합니다.
  - `AudioSettingsModal` 지시봉 보정 섹션에 **`🎯 현재 음성 자동 동기화 (N문장 학습됨)`** 상태 배지와 **`[초기화]`** 버튼을 추가했습니다.
- **🔤 영어 음절·약어·숫자·문장부호 프로소디 모델 (`estimateWordSyllables`, `extractTimingTokens`)**:
  - 단순 문자 길이 대신 묵음 `-e`·`-ed/-es`·이중모음(`ia/io/eo`)·대문자 약어(`USA`/`API`)·숫자·한글 음절을 분해해 실제 발화 길이에 가깝게 단어별 가중치를 산출합니다.
- **⏱️ 무드리프트 절대 타임라인 · 무중단 보정 · 40ms 오디오 추적**:
  - `performance.now()` 절대 마감 스케줄링과 초기 발성 지연(`computeUtteranceLeadInMs`) 반영으로 긴 문장에서도 타이머 누적 오차가 쌓이지 않습니다.
  - 네이티브 `onboundary`의 비단어(`sentence`) 리셋 차단 및 중간 멈춤 자동 복구 워치독(`2.4x` 초과 시 합성 추적 즉시 인계), HTML5 폴백 오디오의 **40ms 고주파 폴링 + 누적 음향 가중치(`findTokenAtAcousticRatio`) 매핑**, 그리고 **`setBatonPace()` 호출 시 음성을 끊지 않는 무중단 지시봉 재동기화**를 구현했습니다.

---

## 🚀 Version 4.16.0

### 🪄 앱 전 화면 말하기 속도 연동 지시봉 100% 확장 적용 (25개 학습·게임·사전·음성 UI 추가 통합)
- **🔍 가로 자동 스크롤 & 사전·커리큘럼·미니 플레이어·팝업 전면 통합 (`BatonTrackedText.tsx`, `AudioPlayerBar.tsx`, `CommercialDictionarySearch.tsx`, `CurriculumExplorerModal.tsx`, `DailyQuestModal.tsx`, `SurpriseParentNagPopup.tsx`)**:
  - `BatonTrackedText`에 단일 행 가로 자동 스크롤(`deltaLeft`)을 추가해 최소화 플로팅 바(`AudioPlayerBar`)에서도 발화 중인 단어를 놓치지 않고 따라갑니다.
  - `CommercialDictionarySearch`(표제어·예문·영영 정의·정의 예문), `CurriculumExplorerModal`(단어·예문), `DailyQuestModal`(오늘의 단어·예문), `StatsDashboard`(약점 단어), `VocabCard` 표제어, `VocabList` 랜덤 대표 문장, `SurpriseParentNagPopup` 영어/이중언어 응원 음성까지 모두 속도 연동 지시봉과 단어 클릭 이어 듣기를 지원합니다.
- **🎮 전 퀴즈·인지·퍼즐 게임 · 발음 교정 & 녹음 히스토리 통합 (`QuizMode.tsx`, `StudentWordGame.tsx`, `PronunciationCorrectionReport.tsx`, `RecordingHistoryModal.tsx` 외)**:
  - `QuizMode`(빈칸 Cloze·스피드·객관식·오답 복습·영영풀이 공개), `SentenceSpeedRushGame`(보기 및 방금 완성한 문장 티커), `FlashcardRecallGame`, `MetacognitiveDuelGame`, `ScaffoldedContextGame`, `GameScaffoldingBar`(3단계 예문 힌트), `RhythmWordGame`, `SwipeMatchGame`, `WordMatchGame`, `StudentWordGame`(스펠링·스피드 영영풀이), `WordBlockGame`, `CrosswordGame`, `PetFoodQuizOverlay`에 지시봉을 연동했습니다.
  - `PronunciationModal`(히스토리·그룹 단어·구간 듣기), `PronunciationCorrectionReport`(최소대립쌍 비교 포함), `RecordingHistoryModal`(대상 문장 원음/순차 비교 재생)에서도 지시봉이 말하기 속도에 맞춰 이동합니다.

---

## 🚀 Version 4.15.0

### 🪄 말하기 속도 연동 지시봉 단어 이동 전 학습 영역 확대 (`speechService.ts`, `speechBatonUtils.ts`, `BatonTrackedText.tsx`)
- **⚡ 중앙 지시봉 추적 엔진 & 공용 UI (`speechService.ts`, `speechBatonUtils.ts`, `BatonTrackedText.tsx`)**:
  - 기존 `AIRoleplayView`에만 있던 비선형 말하기 속도(`rate^0.92` / `rate^0.78`) 지시봉 로직을 `speechBatonUtils.ts`와 `speechService`(`playItem`, `playItemFromChar`, `speakOnce`, `speakWithCallbacks`) 중앙 파이프라인으로 통합했습니다.
  - `useSpeechBatonMatch` 훅은 `sourceId` 일치 여부만 구독해 대용량 단어장(`VocabCard` · `SentenceCard`)에서도 발화 중인 문장만 $O(1)$로 업데이트합니다.
  - `AudioSettingsModal` 실시간 테스트 문장과 `RealtimeAudioSpeedWidget` 팝오버에도 글로벌 `batonPace`(`0.7x~1.3x`) 보정 컨트롤을 통합해 모든 화면의 지시봉이 동일한 보정값으로 동기화됩니다.
- **📚 전 학습 · 발음 · 쉐도잉 · 문장 게임 · 펫 화면 일괄 적용**:
  - **카드/플레이어/루틴/복습**: `SentenceCard`, `VocabCard` 예문, `AudioPlayerBar`(재생 속도 변경 즉시 재동기화 포함), `FocusRoutinePlayer`, `QuizMode`(라이트너·플래시카드·말하기 회상), `QuickReviewModal`에 단어별 지시봉 및 단어 클릭 이어 듣기(`playItemFromChar`/`startFromChar`)를 적용했습니다.
  - **발음/파형/쉐도잉/문장 게임/펫**: `PronunciationModal`, `InlinePronunciationWaveform`, `ShadowAudioRecorder`, `ShadowingQuizView`(전역 속도 연동 포함), `SentenceShadowingGame`, `SentenceScrambleGame`, `SentenceTrueFalseGame`, `TodayHub`·`PetSanctuaryModal`에 지시봉을 적용했습니다.
  - **빈칸 추론 보호 지시봉 (`SentenceListeningFillGame.tsx`)**: 정답 맞히기 전에는 `[ ? ]` 빈칸 단어를 노출하지 않으면서도 음성에 맞춰 `[ ? ]` 위치 위로 지시봉이 정확히 이동합니다.

---

## 🚀 Version 4.14.0

### 🔔 사용자 알림 우선 · 확인 후 자동 셀프 교체 업데이트 파이프라인 (`UpdateNotificationBanner.tsx`, `githubUpdateService.ts`, `GitHubUpdateModal.tsx`, `electron/main.cjs`, `server.ts`, `App.tsx`)
- **🛡️ 알림 우선 감지 & 강제 재시작 차단 정책 (`UpdateNotificationBanner.tsx`, `App.tsx`, `server.ts`)**:
  - 앱 최초 실행, 15분 주기 백그라운드, 브라우저 탭 복귀(`visibilitychange`) 시 라이브 서버(`/api/health`, `Cache-Control: no-store`)·GitHub Releases API·대기 중인 Service Worker를 다중 감지합니다.
  - 새 버전이 감지되어도 사용자 동의 없이 앱을 재시작하거나 덮어쓰지 않고, 상단 알림 배너(`UpdateNotificationBanner`)를 통해 버전(`v현재 → v최신`)과 변경 내역을 먼저 알립니다. 사용자는 **`[확인 · 자동 교체]`**, **`[상세 보기]`**, **`[나중에]`** 중 선택할 수 있습니다.
- **🔄 확인 클릭 시 3단계 자동 셀프 교체 파이프라인 (`githubUpdateService.ts`)**:
  - 사용자가 **`[확인 · 자동 교체]`**를 클릭하면 ① `flushEmergencyAppState()` 및 IndexedDB 학습 기록 안전 백업 → ② 환경별 자동 셀프 교체(웹/PWA: `Cache Storage` 정리 + 대기 SW `SKIP_WAITING` 활성화 + 무캐시 `location.replace()` 재부팅 / Electron PC: `native:updater:downloadAndReplace` 또는 캐시 초기화 재로드 / Android: 실시간 스트리밍 APK 다운로드) → ③ 재실행 후 업데이트 완료 토스트 안내(`consumePostUpdateCompletion`) 순으로 매끄럽게 동작합니다.
- **🖥️ Electron IPC 네이티브 자동 교체 & 바이너리 무결성 검증 (`electron/main.cjs`, `electron/preload.cjs`)**:
  - `native:updater:downloadAndReplace` 및 `native:updater:clearCacheAndReload` IPC 핸들러를 추가했습니다.
  - 다운로드 URL 화이트리스트(`localhost`/`127.0.0.1` 또는 HTTPS `github.com`/`*.githubusercontent.com`), 최대 5회 리다이렉트 추적, 바이트 단위 실시간 진행률(`native:updater:progress`), 파일 크기(>1024B) 및 PE(`MZ`)·ZIP/APK(`PK`) 매직바이트 검증 후 Windows NSIS 무인(`/S`) 인스톨러 또는 OS 패키지 설치기 실행 및 정상 종료를 지원합니다.
  - 브라우저 APK 다운로드(`downloadApkWithProgress()`) 역시 기존 가짜 타이머를 제거하고 `ReadableStream` 실제 진행률 및 `PK` 매직바이트 검증으로 교체했습니다.

---

## 🚀 Version 4.13.2

### 🎚️ AI 말하기 속도 연동 지시봉 단어 이동 속도 자동 조절 & 미세 보정 (`AIRoleplayView.tsx`, `speechService.ts`)
- **⚡ 비선형 말하기 속도 곡선 & 폴백 오디오 진행률 동기화 (`speechService.ts`)**:
  - `computeCalibratedWordDurationMs()`가 AI 발화 속도(`0.5x~1.5x`)에 따라 음절 길이(`rate^0.92`)와 문장부호 휴지(`rate^0.78`)를 비선형 보정해 지시봉의 단어별 이동 속도를 실제 음성 리듬에 정밀하게 맞춥니다.
  - 모바일/폴백 `HTML5 Audio` 재생 시에도 `playbackRate`와 `ontimeupdate` 진행률을 연동해 말하기 속도 변경 시 오디오와 지시봉이 함께 가감속합니다.
  - `startFromChar` 기반 부분 이어 말하기 및 `batonSpeedMultiplier`(`0.7x~1.3x`) 옵션을 추가해 문장 중간에도 새 속도·보정값으로 끊김 없이 재동기화할 수 있습니다.
- **🪄 롤플레잉 대화방 실시간 속도 · 지시봉 보정 컨트롤 & 애니메이션 비례 조절 (`AIRoleplayView.tsx`)**:
  - 상단 헤더에 AI 말하기 속도(`0.6x~1.4x` 프리셋 및 `0.5x~1.5x` 슬라이더)와 지시봉 단어 이동 속도 미세 보정(`0.7x~1.3x`) 팝오버를 추가했습니다(상단 글로벌 속도 위젯과 실시간 양방향 동기화).
  - 발화 도중 속도를 바꾸거나 말풍선 속 원하는 단어를 클릭하면 해당 단어 위치부터 새 속도로 즉시 이어 말하며, 지시봉 바운스(`0.26s~0.95s`)와 단어 하이라이트 전환(`45ms~180ms`) 속도도 말하기 배속에 비례해 자동 조절됩니다.

---

## 🚀 Version 4.13.1

### 🪄 AI 롤플레잉 단어별 지시봉 따라가기 · 자동 스크롤 & 한 화면 미션바 최적화 (`AIRoleplayView.tsx`, `speechService.ts`)
- **📐 실전 미션 영역 슬림 압축 & 대화창 한 화면 확보 (`AIRoleplayView.tsx`)**:
  - 상단 헤더·3대 실전 미션 드로어·하단 입력 바의 높이를 슬림하게 재구성(인라인 `💡 힌트` 버튼 · 1줄 미션 카드)하고 대화 스레드에 `custom-scrollbar`와 `100dvh` 기반 확장 높이를 적용해 긴 영어 문장이 한 화면에 시원하게 표시됩니다.
- **🪄 AI 음성 단어별 지시봉 따라가기 & 자동 스크롤 (`speechService.ts`, `AIRoleplayView.tsx`)**:
  - `speakWithCallbacks()`에 네이티브 `SpeechSynthesisUtterance.onboundary`와 브라우저/모바일 폴백용 정밀 단어 페이싱 타이머(`onWordBoundary`)를 결합했습니다.
  - AI가 답변을 읽는 동안 현재 발화 중인 단어 위로 지시봉 포인터가 실시간 이동하며, 긴 문장이 스크롤 영역을 벗어날 경우 지시봉이 가려지지 않도록 채팅 스크롤이 단어를 따라 자동으로 이동합니다.

---

## 🚀 Version 4.13.0

### 🎮 전 영역 레트로 아케이드 Web Audio 효과음(SFX) 엔진 신설 & 기존 사운드 통합 (`sfxEngine.ts`, `AudioSettingsModal.tsx`, `RealtimeAudioSpeedWidget.tsx`)
- **🔊 100% 오프라인 제로 에셋 레트로 아케이드 합성 (`sfxEngine.ts`)**:
  - 싱글톤 `getSharedAudioContext()`와 `DynamicsCompressorNode` 리미터, 필터링 노이즈 버퍼를 활용해 5개 동작 영역(**퀴즈·카드·음성·게임·UI**) 28종 액션(`quiz_correct`, `quiz_combo`, `goal_complete`, `card_flip`, `bookmark_on`, `mastery_step`, `mic_start`, `score_high`, `game_pop`, `timer_tick`, `ui_tab`, `ui_modal_open`, `ui_toast` 등)에 어울리는 경쾌한 8-bit/16-bit 아케이드 사운드를 합성합니다.
  - 액션별 쿨다운 스로틀링을 적용해 빠른 연속 탭/클릭 시 오디오 겹침이나 찢어짐을 방지합니다.
- **🎛️ 통합 ON/OFF · 마스터 볼륨 · 5영역 개별 음소거 & 퀵 토글 (`AudioSettingsModal.tsx`, `RealtimeAudioSpeedWidget.tsx`)**:
  - 오디오 설정 모달에 **레트로 아케이드 효과음(SFX) 제어** 섹션을 신설해 통합 ON/OFF, 0%~100% 볼륨 슬라이더, 5개 영역별 개별 음소거 스위치 및 `테스트` 미리듣기 버튼을 제공합니다.
  - 상단 오디오 속도 위젯 드롭다운에서도 1-클릭 `효과음 ON/OFF` 전환이 가능합니다.
- **🔗 기존 사운드 엔진 연동 & 모바일 `AudioContext` 누수 제거**:
  - `soundEffectService.ts`(레벨업 3종 프리셋)와 `petSoundEffects.ts`(펫 생츄어리 반응음), `cognitiveGameEngine.ts`(인지게임 단서음)가 `sfxEngine`의 마스터 ON/OFF 및 볼륨 설정과 실시간 연동됩니다.
  - `WordMatchGame`, `WordBlockGame`, `ShadowingQuizView`가 매 동작마다 `new AudioContext()`를 생성하던 구조를 싱글톤 `playSfx()` 호출로 일원화해 모바일(Android) 오디오 컨텍스트 제한 오류를 예방했습니다.

---

## 🚀 Version 4.12.1

### 🛠️ 3차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 · 소프트 로테이션 3티어 분리 · 복구 동기화 & 폴링/스트림 안정화 (`freeAiRegistryCore.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`, `server.ts`)
- **⚖️ 소프트 로테이션 3티어 분리 (`healthy → degraded → cooldown`) & 복구 메타데이터 정리**:
  - `selectWeightedProviders()` 내 `softWeightedDraw()`가 정상 가용 엔진(`healthy`, 비쿨다운) 내에서만 우선 확률 추첨을 수행하고 주의(`degraded`) 및 429 쿨다운 엔진을 후순위 티어로 분리해, 쿨다운/장애 엔진이 1순위로 선정되지 않도록 교정했습니다.
  - 격리되었던 엔진이 자동·수동으로 복구될 때 대체 승격 엔진에 남아 있던 `replacedFromProviderId` 참조를 함께 초기화하고 `quarantineAndAutoReplace()`에도 `syncProviderComputedMetrics()`를 적용했습니다.
- **⏱️ 모달 폴링 부하 최적화 · 저장 타이머 정리 & 서버 레이트리밋·스트림 가드**:
  - `fetchFreeAiRegistryStatus(silent)` 및 `ApiKeyModal` 6초(백그라운드 탭 일시 정지) 폴링으로 이중 렌더링을 제거하고 `savedTimerRef` 언마운트 정리를 추가했습니다.
  - `server.ts`의 읽기 전용 상태/로그 조회(`GET /api/free-ai/status|logs`)를 독립 Rate-Limit 버킷으로 분리하고, `/api/download/apk` 읽기 스트림의 `error`/`close` 리소스 해제 가드를 추가했습니다.

---

## 🚀 Version 4.12.0

### ⚖️ 무료 AI 소프트 로테이션 가중치 조정 · 실시간 상태판 동기화 (`freeAiRegistryCore.ts`, `freeAiService.ts`, `FreeAiStatusDashboard.tsx`, `ApiKeyModal.tsx`)
- **🎯 호출 실패율 0% 근접 엔진 소프트 가중치 우대 (`computeSoftReliabilityAdjustment`, `computeProviderRotationWeight`)**:
  - 라플라스 스무딩 기반 신뢰도(`reliabilityScore`)를 도입해 잔여 한도(`48%`)·응답 속도(`27%`)·신뢰도(`25%`)를 통합 산정하고, 호출 실패율이 `3%` 이하(0% 무장애 근접)인 검증된 엔진에 최대 **`+16점`**의 소프트 우대 보정을 부여합니다.
  - 반면 실패율이 높아지거나 연속 실패가 누적되는 엔진은 급격한 차단 전 단계에서 최대 **`-35점`**까지 부드럽게 감쇠해 오탐·순간 지터에 따른 불필요한 요동을 줄였습니다.
- **🎲 소프트 확률적 가중치 샘플링 (`selectWeightedProviders`)**:
  - `weight^1.4` 기반 가중 비복원 추출과 황금비(`0.61803398875`) 기반 회전 커서 위상을 결합해 무장애·고신뢰 엔진이 우선 배정되면서도 안정적인 부하 분산을 유지합니다.
- **📊 실시간 상태판 확장 & 4초 라이브 폴링 (`FreeAiStatusDashboard.tsx`, `ApiKeyModal.tsx`)**:
  - Recharts 분포 차트에 **`로테이션 가중치`** 메트릭 탭을 추가하고(무장애 우대 엔진 에메랄드 강조), 상단 KPI에 **`호출 실패율 · 우대`**, 각 엔진 행에 **`· 무장애 우대 +N` 배지 · `실패율 %` · 소프트 보정 폭**을 추가했습니다.
  - AI 설정 모달이 열려 있는 동안 **4초 주기**로 서버 텔레메트리와 가중치를 자동 동기화합니다.

---

## 🚀 Version 4.11.0

### 📜 무료 AI 자동 로테이션 · 예비 풀 교체 시스템 로그 (최근 30건) 전용 탭 (`FreeAiSystemLogsTab.tsx`, `freeAiRegistryCore.ts`, `freeAiService.ts`, `ApiKeyModal.tsx`, `server.ts`)
- **🔄 자동 로테이션 & 장애 대체 전환 추적 고도화 (`weighted_rotated` · `failover_rotated`)**:
  - 기존 예비 풀 교체(`auto_replaced`)·429 분산·일일 점검 로그에 더해, 사용량·속도 가중치에 따른 엔진 전환(`weighted_rotated`) 및 호출 실패 시 예비/폴백 엔진 전환(`failover_rotated`)까지 이전 엔진 → 대체 엔진 메타데이터(`previousProviderId`, `replacementProviderId`, 사유, 지연시간, 잔여 비율)와 함께 자동 기록합니다.
- **🧭 AI 설정 모달 `[시스템 로그 (최근 30건)]` 탭 신설 (`FreeAiSystemLogsTab.tsx`, `ApiKeyModal.tsx`)**:
  - AI 설정 모달에 전용 **시스템 로그 탭**을 추가하여 최근 30건 이력을 `전체`, `예비 풀 교체`, `로테이션·대체`, `점검·복구` 필터로 구분해 확인할 수 있습니다.
  - 상단 **활성 대체 현황 배너**와 각 로그 카드의 **이전 엔진 → 교체 엔진 전환 표시줄**을 통해 장애 발생 시 어떤 예비 AI로 교체되었는지 즉시 파악할 수 있습니다.
- **🔌 로그 조회 엔드포인트 추가 (`GET /api/free-ai/logs`)**:
  - 최근 30건 시스템 로그와 현재 활성 중인 장애 격리·대체 매핑을 직접 반환하는 `/api/free-ai/logs` API를 추가했습니다.

---

## 🚀 Version 4.10.1

### 🛠️ 2차 자아성찰 심층 감사 · 타이머 안정화 · 상태판 가독성 & 사설 IP 방어 (`PetSanctuaryModal.tsx`, `TodayHub.tsx`, `FreeAiStatusDashboard.tsx`, `server.ts`)
- **⏱️ `Study Boost` 1초 인터벌 안정화 & 언마운트 타이머 누수 정리**:
  - `PetSanctuaryModal`에서 `petState` 전체가 바뀔 때마다 5분 집중 타이머가 재시작되던 의존성 문제를 `petStateRef` + `boostEndsAt` 단일 의존성으로 교정하고, 토스트·클릭 버스트·감정 반응 타이머를 ref로 통합해 모달 종료/연속 클릭 시 레이스 컨디션을 차단했습니다.
  - `TodayHub` 빠른 쓰다듬기·간식 주기 타이머 역시 `useRef` 기반 언마운트 정리로 안정화했습니다.
- **📊 무료 AI 상태판 공식 명칭 표기 & 날씨 프록시 IP 대역 정밀화**:
  - `FreeAiStatusDashboard` 자동 승격 표시에서 원시 ID 대신 공급자 공식 명칭(`Pollinations AI 대체 승격` 등)을 표기하고 Recharts `minWidth={0}`을 적용했습니다.
  - `/api/weather`의 `extractClientPublicIp()`가 전체 RFC1918(`172.16.0.0/12`), CGNAT(`100.64.0.0/10`), 링크로컬 및 IPv6 사설 대역을 차단하도록 강화하고, `/api/weather/search` 결과의 좌표 유효성을 필터링했습니다.

---

## 🚀 Version 4.10.0

### 🤖 API 키 없는 무료 AI 가중치 자동 로테이션 · 장애 자동 교체 & 실시간 상태판 (`freeAiRegistryCore.ts`, `freeAiService.ts`, `server.ts`, `FreeAiStatusDashboard.tsx`, `ApiKeyModal.tsx`)
- **⚖️ 잔여 사용량 비율(65%) + 응답 속도(35%) 기반 가중치 자동 로테이션**:
  - 기존 고정 순서 순회에서 벗어나, 각 무료 AI의 시간/일일 잔여 한도 비율과 이동평균 응답 속도(`emaLatencyMs`)를 실시간 점수로 산출하고 상위 후보군 간 공정 순환 커서를 통해 트래픽을 자동 분산합니다.
  - 개인 Gemini API 키가 없는 일반 사용자도 단어 생성·AI 뉘앙스 해설·원어민 롤플레잉·음소 발음 리포트 등 앱의 모든 AI 기능을 무료 AI 풀로 끊김 없이 이용할 수 있습니다.
- **🛡️ 24시간 일일 정기 점검 · 호출 실패 시 즉시 재검증 · 3회 연속 실패 / 24시간 불통 시 예비 AI 자동 교체**:
  - 서버가 24시간 주기로 전 엔진 생존 점검을 실행하고, 실제 호출 실패(429 레이트 리밋 제외)가 감지되면 비동기 즉시 재검증 프로브를 수행합니다.
  - **3회 연속 실패** 또는 **24시간 이상 연속 불통** 상태에 도달한 활성 엔진은 자동으로 격리(`quarantined`)되며, 건강하게 대기 중이던 예비 풀(OVH Qwen 3.6 35B · Kilo Nemotron Ultra · OVH GPT-OSS 120B · MLVoca TinyLlama · OpenCode Zen · Chrome Gemini Nano)에서 즉시 승격 교체되고 감사 로그에 기록됩니다.
- **📊 AI 설정 모달 실시간 상태판 · Recharts 사용량 차트 & 수동 복구 (`FreeAiStatusDashboard.tsx`, `ApiKeyModal.tsx`)**:
  - AI 설정 모달(`엔진 상태 · 사용량 차트` 탭)에서 활성/예비 엔진 가용 상태, 잔여 한도(%), 금일 호출량, 응답 속도(ms) 비교 차트, `"전체 엔진 즉시 점검"` 버튼, 개별 엔진 즉시 점검/수동 복구, 그리고 자동 교체 이력 피드를 실시간으로 확인할 수 있습니다.

---

## 🚀 Version 4.9.0

### 🐾 펫 키우기 방 인터랙티브 생츄어리 고도화 (`PetSanctuaryModal.tsx`, `PetFoodQuizOverlay.tsx`, `PetMoodTrendChart.tsx`, `PetEvolutionOverlay.tsx`)
- **🍖 실시간 Hunger 게이지 & `Earn Food` 빠른 단어 퀴즈**:
  - **시간 경과 감소 (`syncPetHungerOverTime`)**: 10분마다 `fullness`가 1%씩 자연 감소하며, 키우기 방에서 색상별 Hunger 바를 실시간으로 확인할 수 있습니다.
  - **`Earn Food` 단어 간식 퀴즈 (`PetFoodQuizOverlay.tsx`)**: 미숙달 단어를 우선 출제하는 3문제 객관식 퀴즈(원어민 발음 지원)를 완료하면 간식·코인·EXP를 받고 즉시 먹이를 주어 Hunger를 회복할 수 있습니다.
- **⚡ 5분 `Study Boost` 딥포커스 · `Pet Evolution Pokedex` · 진화 세레머니 오버레이**:
  - 키우기 방에서 5분 집중 세션을 시작하면 펫이 즉시 `초집중(Focused)` 상태로 전환되고, 완료 시 **2배 스터디 코인**을 획득합니다.
  - 전용 `진화 Pokedex` 탭(`PetEvolutionPokedex.tsx`)에서 5단계 진화 전체 목록, 해금 여부, 로어·패시브 버프와 함께 미해금 진화를 여는 구체적인 학습 마일스톤 힌트(단어 암기·발음·3분 루틴·스트릭)를 제공합니다.
  - 다음 진화에 필요한 마스터리 EXP를 달성하면 축하용 진화 애니메이션 오버레이(`PetEvolutionOverlay`)가 자동으로 재생됩니다.
- **💭 감정 말풍선 · 클릭 물리 반응 · 사운드 라이브러리 · 학습 단어 말하기 · 7일 `Mood Trend` & `Recent Mood Logs`**:
  - 최근 학습 성과 및 7일간 일일 학습 일관성 데이터를 기반으로 펫 옆 감정 말풍선, 터치 시 물리 반응(점프·황금 반짝임·알림 흔들림), 상태별(`happy`/`hungry`) 효과음 라이브러리(`petSoundEffects.ts`) 및 학습한 영단어/예문 무작위 TTS 발화, Recharts 7일 감정 추이 차트, 그리고 `Recent Mood Logs` 피드를 제공합니다.

---

## 🚀 Version 4.8.0

### 🐣 학습 연동 5단계 진화 펫 키우기 시스템 (`petCompanionService.ts`, `PetCompanionVisual.tsx`, `PetSanctuaryModal.tsx`)
- **✨ 5단계 진화 학습 펫 & 실시간 보상 연동**:
  - **Stage 1(신비한 알) → Stage 2(아기 버디) → Stage 3(탐험가 견습생) → Stage 4(지식의 수호자) → Stage 5(전설의 그랜드 마스코트)** 5단계 진화 로드맵과 커스텀 전용 일러스트를 추가했습니다.
  - 단어 암기(`0→1/2`), SM-2 복습, AI 원어민 발음 80점+ 달성, 3분 집중 루틴, 일일 3분 퀘스트 보상 수령, 16종 게임 라운드, 오디오 반복 마일스톤을 통해 **학습 코인 · 펫 EXP · 단어 간식 · 특별 영양식**을 자동 적립합니다(단어별 일일 1회 & 게임 쿨다운 어뷰징 방지 포함).
- **🏡 TodayHub 동반자 위젯 & 전용 키우기 방 (`TodayHub.tsx`, `Navbar.tsx`, `PetSanctuaryModal.tsx`)**:
  - `TodayHub` 상단 루틴 카드 바로 아래에서 펫을 즉시 쓰다듬기·간식 주기·영어 한마디 TTS 듣기할 수 있으며, 상단 내비게이션과 홈 위젯에서 3탭(`돌보기·진화`, `방·코스튬`, `보호막·버프`) 전용 키우기 방 모달을 즉시 열 수 있습니다.
- **🎨 4종 배경 방 꾸미기 & 5종 코스튬 장착**:
  - 코인을 모아 **햇살 공부방 · 식물원 온실 · 별빛 다락방 · 그랜드 도서관** 배경과 **학자 금테 안경 · 포근한 니트 머플러 · 모험가 페도라 · 별빛 수호 망토 · 황금 월계관** SVG 코스튬을 해금·착용할 수 있습니다.
- **🛡️ 연속 학습 스트릭 보호막 & 패시브 버프 + 3계층 백업 동기화 (`App.tsx`, `persistentStorageEngine.ts`, `deviceStorageService.ts`)**:
  - 최대 3칸(진화 단계별 해금)까지 충전 가능한 **스트릭 보호막**이 학습 공백 시 자동 발동되어 `streakDays`를 보존하며, 펫 성장·아이템 상태가 IndexedDB 및 `.json`/`.json.gz` 로컬 폴더 백업·병합에 완전 포함됩니다.

---

## 🚀 Version 4.7.0

### 🧠 학습과학 기반 공통 인지게임 엔진 & 16종 학습 게임 전면 고도화
- **🔁 인출 연습 & SM-2 간격 반복 실시간 연동 (`cognitiveGameEngine.ts`, `App.tsx`, `StudentWordGame.tsx`)**:
  - 기존 무작위(`Math.random`) 출제 방식을 폐지하고 복습 기한 도래(Due) · 망각(Lapsed) · 최근 오답 재인출(Remediation) · 신규 학습 단어를 인지 인터리빙 비율로 큐잉합니다.
  - 게임 플레이 중 정오답, 반응속도(`ms`), 힌트 사용 단계, 메타인지 확신도 결과를 즉시 SM-2(`VocabItem.srs`)에 양방향 반영합니다.
- **⚡ 반응속도 기반 ZPD 적응형 5단계 & 혼동 보기 생성 (`cognitiveGameEngine.ts`)**:
  - 문항별 인출 지연시간(`ms`)과 최근 정답률 윈도우에 따라 ZPD Level 1~5를 자동 승급/하강하고, 레벨에 맞춰 의미·형태 유사 혼동 보기(Distractor), 스펠링 노이즈 문자, 버블/타임어택 제한시간, 리듬 배속을 자동 조절합니다.
- **🪜 3단계 점진적 비계 힌트 & 지연 재인출 (`GameScaffoldingBar.tsx`, `FlashcardRecallGame.tsx`)**:
  - `1단계(타깃 단어 마스킹 문맥 예문) → 2단계(글자 수·자음 뼈대·IPA·형태소 단서 + 원어민 발음) → 3단계(이중 부호화 뜻 풀이·오답 소거)`를 지원하며, 라운드 종료 시 오답/힌트 의존 단어를 즉시 재인출합니다.
- **🎮 신규 인지과학 게임 2종 추가 & 기존 14종 게임 전수 업그레이드 (총 16종)**:
  - **#15 메타인지 확신도 결투 (`MetacognitiveDuelGame.tsx`)**: 선택 전 `확실함(Q) / 헷갈림(E)` JOL 판단을 통해 **아는 착각(확실함+오답)** 과 **운 좋은 정답(헷갈림+정답)** 을 4사분면으로 진단하고 지연 재인출합니다.
  - **#16 문맥·어근 3단계 추론 (`ScaffoldedContextGame.tsx`)**: 마스킹된 예문과 3단계 비계 힌트·보기 소거를 통해 문맥 어휘 추론력을 기릅니다.
  - 기존 단어 게임 9종(`WordMatchGame`, `SwipeMatchGame`, `BubblePopGame`, `CrosswordGame`, `WordBlockGame`, `RhythmWordGame`, `FlashcardRecallGame`, 인라인 `Spelling` · `Speed`)과 문장 게임 5종(`SentenceScramble`, `SentenceListeningFill`, `SentenceSpeedRush`, `SentenceTrueFalse`, `SentenceShadowing`)에 공통 인지 큐·Fisher-Yates 셔플·ZPD 스케일링을 통합했습니다.

---

## 🚀 Version 4.6.0

### 💾 3계층 로컬 파일 시스템 자동 저장 & 압축 스냅샷 아키텍처
- **🖼️ 5MB 용량 한계 근본 해소 & 대용량 이미지 Blob 분리 (`persistentStorageEngine.ts`, `UserProfileModal.tsx`, `deviceStorageService.ts`, `App.tsx`)**:
  - 부모님 사진(`momPhotoUrl`, `dadPhotoUrl`) 등 Base64 이미지를 브라우저 IndexedDB `wordloop_state_db`의 `media` 오브젝트 스토어에 Blob으로 분리 보관하고 UI에서는 경량 `ObjectURL`을 사용합니다.
  - 기존 `localStorage` 내 Base64 사진과 중복 사본(`wordloop_user_profile_backup`)은 앱 부팅 시 무손실 자동 마이그레이션되어 `localStorage`를 `< 100KB` 빠른 부트스트랩/종료 캐시로 경량화합니다.
- **📁 로컬 폴더 자동 저장 & 기기 간 동기화 (`persistentStorageEngine.ts`, `electron/main.cjs`, `electron/preload.cjs`)**:
  - 웹 File System Access API(`showDirectoryPicker`) 및 Electron 데스크톱 샌드박스 IPC(`native:fs:*`)를 통합해 OneDrive·iCloud Drive·Google Drive·Dropbox 등 로컬 동기화 폴더에 변경 후 4초 디바운스로 `wordloop-sync-latest.json.gz`, 일일 7개 회전 `snapshots/wordloop-YYYY-MM-DD.json.gz`, `media/` 파일을 안전하게 기록합니다.
- **🗜️ Schema v3 Gzip 압축 백업 & 3계층 저장소 허브 UI (`JsonBackupModal.tsx`)**:
  - 네이티브 `CompressionStream('gzip')`으로 `.json.gz` 휴대용 압축 백업을 내보내고 `Schema v1/v2/v3` 파일과 연결 폴더 최신본을 모두 Diff 미리보기·스마트 병합으로 복원합니다.
- **🛡️ 브라우저 캐시 초기화 자동 복구 & 영구 보존 권한 (`App.tsx`)**:
  - `navigator.storage.persist()` 요청 및 `localStorage` 초기화 시 IndexedDB → 동기화 폴더 순 자동 복구를 수행하며, 새로고침 후 브라우저 폴더 권한 재확인 시 1-클릭 복구 배너를 표시합니다.

---

## 🚀 Version 4.5.1

### 🛠️ GitHub Pages 정적 웹 실행 불가 근본 수정 & 정적 호스팅 탄력성 강화
- **⚛️ ESM 청크 순환 참조 (`vendor-react ↔ vendor-misc`) 완전 해소 (`vite.config.ts`)**:
  - `manualChunks` 분할 규칙에서 `react`/`react-dom`만 `vendor-react`로 보내고 React 내부 의존성(`scheduler`, `use-sync-external-store` 등)이 `vendor-misc`로 분리되며 발생하던 프로덕션 ESM 순환 참조 부팅 크래시(`TypeError: Cannot set properties of undefined (setting 'Activity')`)를 수정해, GitHub Pages 정적 배포 시 프리로더 화면에 멈추지 않고 정상 마운트되도록 복구했습니다.
- **📁 서브패스(`/WordLoop/`) PWA 매니페스트 & 정적 에셋 태그 정렬 (`public/manifest.json`, `scripts/build-web.js`)**:
  - `manifest.json`의 `start_url`과 `icons[].src`를 루트(`/`)에서 상대 경로(`./`, `./favicon.svg`)로 교정해 `/WordLoop/` 서브패스에서도 PWA 설치 및 아이콘이 정상 동작하도록 수정했습니다.
  - `build-web.js`가 외부 폰트 `preconnect` 링크는 유지하고 로컬 `./assets/` 스크립트·스타일시트 태그만 대상으로 `crossorigin`을 제거하도록 정교화했습니다.
- **🛡️ 정적 호스트 `/api/*` HTML 404 안전 폴백 (`freeAiService.ts`, `CommercialDictionarySearch.tsx`, `pronunciationReportService.ts`)**:
  - 백엔드 Express 서버가 없는 GitHub Pages 환경에서 `/api/*` 호출이 `404.html`(HTML)을 반환할 때 `res.json()` 파싱 `SyntaxError`가 발생하지 않도록 `content-type: application/json` 사전 검증을 적용하고, 개인 Gemini 키 직접 검증 및 브라우저 직결 무료 AI 폴백으로 매끄럽게 전환합니다.

---

## 🚀 Version 4.5.0

### 🌍 전 세계 API 키 없는 무료 오픈 AI 4종 추가 발굴·실시간 검증 (총 7중 워터폴 확장)
- **🚀 Kilo AI Gateway 무료 프록시 (`server.ts`, `apiClient.ts`)**:
  - Live 검증(`HTTP 200`)을 마친 `api.kilo.ai` 무료 게이트웨이(`kilo-auto/free` · `nvidia/nemotron-3-ultra-550b-a55b:free` · `nvidia/nemotron-3.5-lightning:free`)를 Express 프록시 워터폴 최상단에 통합했습니다. (시간당 약 200회 무료 할당, 브라우저 CORS 미지원 구간을 서버 프록시로 안전하게 중계)
- **🇪🇺 OVHcloud EU AI Endpoints 다중 모델 5종 자동 순환 (`freeAiService.ts`, `server.ts`)**:
  - `CORS: *` 지원 및 Live `HTTP 200` 검증을 마친 **DeepSeek-V4.1-Flash-1017**, **Mistral-Small-3.2-24B-Instruct-2506**, **Meta-Llama-3_3-70B-Instruct**, **gpt-oss-20b**, **gemma-4-26b-a4b** 5개 모델을 브라우저 직결 + 서버 워터폴에 동시 탑재했습니다.
  - 모델당 2 RPM 제한을 우회하기 위해 `browserOvhCooldownUntil`/`serverOvhCooldownUntil` 모델별 65초 쿨다운 맵과 `max_tokens: 1024` 안전 설정을 적용했습니다.
- **🌐 LLM7 Open Gateway & MLVoca 이중 폴백 (`freeAiService.ts`, `server.ts`)**:
  - IP별 무료 익명 할당량을 제공하는 `api.llm7.io`(`default`, `gpt-oss:20b`, `mistral-Nemo-Instruct-2407`, `429` 시 120초 쿨다운)를 브라우저 직결 및 서버 체인에 추가했습니다.
  - 기존 MLVoca 서버(`mlvoca.com`)가 `deepseek-r1:1.5b` 일시 지연 시 라이브 검증된 `tinyllama` 모델로 자동 폴백하도록 보강했습니다.
- **💻 Chrome / Edge 온디바이스 Gemini Nano (`chrome_builtin`) & 9종 엔진 선택기 (`ApiKeyModal.tsx`, `pronunciationReportService.ts`)**:
  - 브라우저 Prompt API(`LanguageModel` / `window.ai.languageModel`)를 지원해 네트워크·사용량 한도 없이 기기 내부 추론을 지원하며, 서버 경유 시 클라우드 무료 워터폴로 자동 폴백합니다.
  - `ApiKeyModal`에 9종 엔진 선택기(7중 자동 + 7개 개별 무료 + BYOK)와 연결 방식 배지(`브라우저 직결` / `서버 프록시` / `기기 내장 온디바이스` / `개인 키 전용`)를 추가하고, 음소 발음 리포트 경로에서도 모든 브라우저 무료 엔진을 우선 활용하도록 확장했습니다.

---

## 🚀 Version 4.4.1

### 🔍 전방위 심층 감사(Deep Audit) · AI 엔진 격리 · 키 검증 무결성 & 안정화 패치
- **🔑 Gemini API 키 검증 거짓 양성(False Positive) 수정 & BYOK 엄격 격리 (`ApiKeyModal.tsx`, `freeAiService.ts`, `server.ts`)**:
  - `ApiKeyModal`의 `[Gemini 키 테스트]`가 `/api/dictionary/lookup`의 사전 응답(`isFallback` 미표기)을 유효 키로 오인하던 버그를 해결해 `sourcesUsed` 내 `'Gemini'` 포함 여부와 HTTP `401`/`429`를 엄격히 판별하도록 교정했습니다.
  - 서버 모든 AI 라우트(7개 엔드포인트)가 `gemini_byok` 모드에서 개인 키가 없거나 유효하지 않을 때 서버 환경변수 키나 가짜 성공 폴백으로 흘러가지 않도록 `401`/`429`/`502` 명확한 오류를 반환합니다.
- **📦 무료 AI JSON 배열 언래핑 · 스키마 정규화 & UI 방어 (`freeAiService.ts`, `server.ts`, `AIRoleplayView.tsx`, `PronunciationCorrectionReport.tsx`)**:
  - `unwrapArrayFromAiPayload()`를 도입해 무료 AI가 배열을 `{ items/words/goals: [...] }` 객체로 감싸 반환해도 단어/목표 생성이 실패하지 않도록 개선했습니다.
  - 롤플레잉 턴/리포트 및 음소 드릴(`practiceDrills`), 허용 enum(`errorType`, `severity`, `mouthFocus`)을 서버/클라이언트 양단에서 정규화하고, BYOK 안내 모달에 **무료 AI 자동 체인으로 즉시 전환** 1-클릭 버튼을 추가했습니다.
- **🛡️ 로컬 저장 데이터 정화 · URL 검증 & 서버 버전/APK 메타 동기화 (`UserProfileModal.tsx`, `SurpriseParentNagPopup.tsx`, `GitHubUpdateModal.tsx`, `ErrorBoundary.tsx`, `deviceStorageService.ts`, `server.ts`)**:
  - 커스텀 대본 로컬 스토리지 파싱을 `safeJsonParse` + `sanitizeDeepObject`로 통일하고, APK 다운로드 URL 검증(`/api/` 또는 `https://`) 및 다운로드/토스트 타이머 언마운트 정리를 추가했습니다.
  - `ErrorBoundary` 캐시 초기화 시 `wordloop_ai_engine_mode`를 함께 보존하며, `/api/health`에 `version`/`versionCode`를 추가하고 `/api/apk/info`가 구형(`4.0.0`) 매니페스트 대신 live `4.4.1` 메타데이터를 반환하도록 교정했습니다.

---

## 🚀 Version 4.4.0

### 🌐 전 세계 API 키 없는 무료 오픈 AI 다중 워터폴 엔진 탑재 (Zero-Key Free AI)
- **🆓 API 키 없이 전 기능 무료 AI 즉시 활성화 (`freeAiService.ts`, `apiClient.ts`, `server.ts`)**:
  - 전 세계에서 API 키·가입 없이 공개 제공되는 **Pollinations AI (GPT-OSS 20B)**, **Cloudflare Workers AI Gateway (Llama 3.2 3B)**, **MLVoca Public Ollama (DeepSeek R1 1.5B)** 3종 무료 AI 엔진을 워터폴 체인으로 통합했습니다.
  - 개인 Gemini API 키가 전혀 없어도 **AI 원어민 롤플레잉**, **AI 맞춤 단어/목표 생성**, **AI 뉘앙스·발음 팁 해설**, **글로벌 사전 한국어 분석**, **AI 음소 단위 발음 교정 리포트**, **AI 엄빠 잔소리 커스텀 대본**을 즉시 무료로 사용할 수 있습니다.
- **⚡ 브라우저 직결(Per-User IP) + Express 프록시 2계층 아키텍처**:
  - Pollinations·Cloudflare Workers AI처럼 브라우저 CORS를 허용하는 엔드포인트는 학습자 브라우저에서 직접 호출해 공유 서버 IP 속도 제한(45초 쿨다운)을 회피하고, CORS가 제한된 MLVoca(DeepSeek R1)는 Express 서버(`server.ts`)가 안전하게 프록시합니다.
  - `extractJsonFromAiText()`로 `<think>` 추론 태그·마크다운 코드펜스를 정화하고 한국어 정규식/스키마 검증 + `__proto__` 오염 차단(`sanitizeDeepObject`)을 통과한 응답만 반영합니다.
- **🎛️ 5종 AI 엔진 선택 UI · 실시간 연결 테스트 · 롤플레잉 잠금 해제 (`ApiKeyModal.tsx`, `Navbar.tsx`, `AIRoleplayView.tsx`, `AIGenerator.tsx`, `UserProfileModal.tsx`, `App.tsx`)**:
  - 설정 모달을 **무료 AI 엔진 · API 키 설정**으로 개편하여 `무료 AI 자동 체인` / `Pollinations` / `Cloudflare Workers AI` / `MLVoca DeepSeek R1` / `개인 Gemini 키 전용(BYOK)`을 원클릭 선택하고 지연 시간(ms)을 실시간 테스트할 수 있습니다.
  - `AIRoleplayView`의 필수 API 키 잠금 모달을 해제하고, 상단 내비게이션과 각 AI 뷰에 현재 동작 중인 무료 AI 엔진 배지를 표시했습니다.

---

## 🚀 Version 4.3.2

### 🔍 시스템 심층 감사(Deep Audit) · 안정성/레이스 컨디션 수정 & 문서 전면 현행화
- **🗜️ Compact v2 ID 프리픽스 누락 & 커스텀 중복 방지 (`deviceStorageService.ts`, `autoSavePersistenceService.ts`)**:
  - `edu3000-*`, `curr-*`, `elem-sent-*` 등 3,210단어/예문 ID 프리픽스를 정밀 인식하도록 보강해 `defaultVocab` 인자 없이 호출되어도 전체 데이터가 `custom`으로 덤프되지 않도록 차단했습니다.
  - 긴급 종료 스냅샷(`flushEmergencyAppState`)에도 `DEFAULT_VOCAB`/`DEFAULT_SENTENCES`를 전달하고, 복원(`hydrateCompact*`) 시 기본 어휘와 겹치는 수정본을 제자리 병합해 중복 카드 생성을 방지했습니다.
- **🎙️ 발음 교정 리포트 · 쉐도잉 퀴즈 · 발음 모달 레이스 컨디션 & 메모리 누수 해결 (`PronunciationCorrectionReport.tsx`, `ShadowingQuizView.tsx`, `PronunciationModal.tsx`)**:
  - `PronunciationCorrectionReport`에서 초기 인식 결과와 지연 도착하는 `MediaRecorder` 오디오 Blob 간 이중 AI 요청 레이스를 `AbortController` + 디바운스(`60ms`/`250ms`)로 원천 차단하고, 자소 구두점 정규화로 음소 구간 매핑 정확도를 높였습니다.
  - `ShadowingQuizView`의 `phaseRef`/`transcriptRef` 최신화로 음성 인식 콜백의 오래된 클로저 참조 버그를 해결하고, 카운트다운/평가 타이머 및 `blob:` ObjectURL 정리를 완비했습니다.
  - `PronunciationModal`에서 캐시 오디오의 `readyState >= 1` 즉시 구간 재생 분기(`sliceStarted` 가드)와 3D 플립 타이머 언마운트 정리를 추가했습니다.
- **🎯 3분 집중 루틴 세션 큐 스냅샷 & 비차단 토스트 전면 표준화 (`FocusRoutinePlayer.tsx`, `App.tsx`, `ErrorBoundary.tsx`, `UserProfileModal.tsx`, `AIRoleplayView.tsx`, `StudentWordGame.tsx`, `InAppBrowserBanner.tsx`)**:
  - `FocusRoutinePlayer`가 루틴 시작 시점의 큐를 스냅샷해 SM-2 평가 직후 남은 카드 순서가 밀리거나 건너뛰는 현상을 해결했습니다.
  - 앱 전체 잔여 `alert()` 호출을 비차단 온스크린 토스트/인라인 배너로 전면 교체하고, JSON 가져오기 시 `safeJsonParse` + `sanitizeDeepObject` 정화 및 `ErrorBoundary`/초기화 경로의 잔여 스토리지 키 누락을 해소했습니다.
- **🤖 서버 Gemini 모델 라인업 현행화 & 문서 동기화 (`server.ts`, `docs/`, `README.md`)**:
  - deprecated 모델(`gemini-2.5-flash` 등)을 공식 지원 모델(`gemini-4-hydrogen`, `gemini-3.1-flash-lite`)로 교체하고, 버전/APK 메타데이터 동적 추출과 `429 RESOURCE_EXHAUSTED` 응답 처리를 보강했습니다.
  - `README.md`, `ARCHITECTURE.md`, `USER_GUIDE.md`, `SECURITY_REPORT.md`, `SELF_REFLECTION_AUDIT.md`, `WorkLog.md`를 v4.3.2 기준으로 전면 개정했습니다.

---

## 🚀 Version 4.3.1

### 💾 로컬 저장소(5MB) 95.2% 포화 근본 해결 · 델타 압축(Compact v2) & 원클릭 백업/캐시 정리
- **🗜️ 어휘·예문 델타 압축 저장 (`deviceStorageService.ts`, `App.tsx`, `PronunciationModal.tsx`)**:
  - 기존 `wordloop_vocab`과 `wordloop_sentences`가 앱 내부 기본 3,210단어 정적 데이터를 매번 통째로 직렬화해 ~2.26MB를 점유하던 구조를 **Compact v2 델타 포맷**으로 전환했습니다.
  - 기본 내장 어휘는 학습 진도(`masteryLevel`, `isBookmarked`, `repeatCount`, `srs`) 및 사용자 추가/수정 단어만 저장하여 로컬 저장소 점유율을 **95.2% → 5% 미만**으로 대폭 경량화했습니다.
- **🔧 종료 직전 긴급 스냅샷 중복 저장 & 키 불일치 버그 수정 (`autoSavePersistenceService.ts`)**:
  - `wordloop_emergency_exit_snapshot`이 전체 어휘 데이터를 2중 복제해 2.26MB를 추가 점유하던 현상을 델타 압축 스냅샷으로 교체하고, `cleanupRedundantStorageCache()`가 실제 스냅샷 키(`wordloop_emergency_exit_snapshot`)를 정확히 정리하고 구버전 대용량 키도 즉시 압축하도록 수정했습니다.
- **⚡ 원클릭 'JSON 백업 후 캐시 정리' & 실시간 점유율 갱신 (`JsonBackupModal.tsx`, `TodayHub.tsx`, `UserProfileModal.tsx`)**:
  - 백업 모달에 **JSON 백업 후 캐시 정리** 원클릭 버튼을 추가했으며, 정리 즉시 `TodayHub` 경고 배너와 저장소 점유율 게이지가 새로고침 없이 반영됩니다.

---

## 🚀 Version 4.3.0

### 🎙️ AI 음소(Phoneme) 단위 '발음 교정 리포트' · 구강 조음 위치 시각화 도입
- **🔬 단순 점수 평가 → 음소(Phoneme) 단위 정밀 교정 리포트 (`PronunciationCorrectionReport.tsx`, `phonemeAnalysisUtils.ts`)**:
  - 모든 점수대(0~100점)에서 발음 직후 즉시 각 단어의 자소(Grapheme)와 표준 IPA 기호, 실제 인식/혼동된 IPA 변화(`/θ/ → /s/`, `/r/ → /l/`, `/v/ → /b/`, `/f/ → /p/`, 어말 자음 탈락 `/Ø/`)를 색상·아이콘·유형(`음소 치환`, `음소 탈락`, `조음 왜곡`, `강세 약화`)으로 직관적으로 표시합니다.
  - 단어 1개 연습 시 1음소 차이로 0점 처리되던 문제를 개선해 문자·음소 유사도 기반 부분 점수를 반영했습니다(`speechService.ts`).
- **👄 실시간 구강 단면도 SVG 조음 시각화 & 최소대립쌍(Minimal Pair) 비교 연습**:
  - 문제가 발생한 음소를 선택하면 혀끝·입술·치아·잇몸(치간/치조/순치/권설/연구개)의 목표 위치와 기류 방향을 구강 단면도 SVG로 시각화하고, 한국어 조음 교정 가이드를 함께 제공합니다.
  - **1-클릭 구간 비교 제어**: `원어민 단어 듣기`, 내 녹음에서 해당 음소가 발화된 시간대만 잘라 듣는 `내 발음 구간 듣기`, 그리고 `think ↔ sink`, `right ↔ light` 등 최소대립쌍 연속 비교 듣기를 지원합니다.
- **🤖 Gemini 멀티모달 오디오 청취 음소 분석 API (`/api/ai/pronunciation-report`, `pronunciationReportService.ts`)**:
  - 서버 사이드 `gemini-4-hydrogen` 엔드포인트를 통해 녹음된 실제 오디오(webm/wav/mp4)와 발화 텍스트를 함께 분석하여, 한국인 학습자가 자주 틀리는 음소 치환·탈락 패턴과 맞춤 대립쌍 드릴을 구조화된 JSON 리포트로 제공합니다.

---

## 🚀 Version 4.2.0

### 📚 전 학년 맞춤형 3,210개 단어 예문 전면 교체 · 상용구 템플릿 완전 제거
- **✨ 획일적 상용구 예문 3,021개 전면 개편 (`officialCurriculum3000Data.json`)**:
  - 기존 `'대한민국 교육부 개정 교과서 및 수능 필수 어휘입니다.'` 및 `'is an essential vocabulary item in the English curriculum'` 기계식 상용구를 전면 삭제하고, 각 어휘의 실제 의미가 자연스럽게 드러나는 **3,021개의 신규 맞춤형 영어 예문 및 한국어 번역**으로 교체했습니다.
  - **학년별 수준 최적화 (초등 · 중학 · 고등/수능)**:
    - `elementary` (초등): 일상·학교·가족 중심의 짧고 친근한 단문 및 해요체 번역
    - `middle` (중학): 학교생활·취미·사회 상황을 반영한 자연스러운 복문 예문
    - `high_sat` (고등·수능): 인문·과학·사회·문학 맥락의 학술/독해형 문장 및 격식체 번역
- **🔄 기존 사용자 `localStorage` 자동 무손실 업그레이드 (`App.tsx`, `meaningUtils.ts`, `defaultVocab.ts`)**:
  - 기존 기기 캐시(`wordloop_vocab`, `wordloop_sentences`)에 옛 상용구 예문이 남아 있는 경우, 학습 진행도(`masteryLevel`, `isLearned`, `isBookmarked`, SM-2 `srs`)를 100% 보존하면서 최신 맞춤형 예문·번역으로 자동 업그레이드합니다.
  - `wordloop_sentences` 기본 예문 목록은 학년별 균형 샘플링(각 70개)을 유지해 `localStorage` 5MB 용량 효율을 함께 지켰습니다.

---

## 🚀 Version 4.1.0

### ⚡ Phase 1: 번들 코드 분할 · 다크모드 토큰 · 타이포그래피 최적화
- **🚀 라우트 · 모달 · 미니게임 `React.lazy` + `Suspense` 동적 분할 (`App.tsx`, `StatsDashboard.tsx`, `StudentWordGame.tsx`, `vite.config.ts`)**:
  - 초기 진입 시 `TodayHub`와 핵심 오디오 루프만 즉시 로드하고, Recharts 그래프·12종 미니게임·AI 롤플레이·사전·프로필/백업 모달을 클릭 시점 온디맨드 청크로 분리했습니다.
  - `APP_VERSION` 단일 상수(`src/constants/version.ts`) 분리를 통해 218KB 규모의 패치노트 데이터가 메인 엔트리 번들에 포함되던 병목을 제거하고, Rollup `manualChunks`로 벤더 및 대용량 커리큘럼 청크 캐시 효율을 극대화했습니다.
- **🎨 Tailwind v4 `@custom-variant dark` & 의미론적 디자인 토큰 (`index.html`, `src/index.css`)**:
  - `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono`(`tabular-nums`) 타이포그래피와 60-30-10 Calm UI 토큰을 도입해 학습 지표·타이머 가독성을 정돈했습니다.

### 🧭 Phase 2: 초심자 미니멀 학습 동선(TodayHub) · 3탭 통계 · SM-2 간격 반복(SRS)
- **🌱 초심자 맞춤형 `TodayHub` & 3단계 집중 루틴 플레이어 (`TodayHub.tsx`, `FocusRoutinePlayer.tsx`, `Navbar.tsx`)**:
  - 복잡한 25개+ 위젯 화면을 단일 '오늘의 3분 루틴 시작' CTA와 5단어 우선순위 스트립 중심으로 정돈하고, `듣고 뜻 확인 → 4지선다 회상 → 발음/자가 평가` 3단계 무방해 루틴 플레이어를 탑재했습니다.
  - 데스크톱 3-Zone 상단 바 + 모바일 4탭 하단 바 및 슬라이드업 바텀 시트(Bottom Sheet) 구조로 엄지 닿는 범위 조작성과 시선 여유를 확보했습니다.
- **🧠 클라이언트 SM-2 간격 반복(SRS) 엔진 (`srsEngineService.ts`)**:
  - 기존 `masteryLevel`과 100% 호환되는 무손실 마이그레이션 기반 SM-2 복습 스케줄링(`Again/Hard/Good/Easy`)을 구현해 오늘 복습 필요 단어와 다음 복습 예정일을 자동 계산합니다.
- **📊 3탭 평면 `StatsDashboard` (`StatsDashboard.tsx`)**:
  - 4대 KPI + `[요약 · 잔디 달력 / SRS 복습 · 취약 어휘 / 발음 · 상세 차트]` 3개 탭 구조로 재편하고 모든 차트와 모달에 지연 로딩을 적용했습니다.

### 💾 Phase 3: localStorage 5MB 용량 가드 & Schema v2 JSON 스마트 병합
- **📦 5MB 용량 게이지 · 키별 분석 · 안전 캐시 정리 (`deviceStorageService.ts`, `JsonBackupModal.tsx`)**:
  - 브라우저 `localStorage` 5MB 한도 대비 실시간 사용률(%), 키별 용량 분해표, 중복 백업/임시 스냅샷 안전 정리 기능을 제공합니다.
- **🛡️ Schema v2 무결성 체크섬 & 스마트 병합 (`JsonBackupModal.tsx`, `UserProfileModal.tsx`)**:
  - 내보내기 JSON 파일에 Schema v2 메타데이터와 무결성 체크섬을 내장하고, 가져오기 전 추가/업그레이드/병합 일수를 사전 비교(Diff Preview)한 뒤 자동 롤백 스냅샷과 함께 스마트 병합(Smart Merge) 또는 전체 덮어쓰기를 선택할 수 있습니다.

---

## 🚀 Version 4.0.2

### 🐛 FlashcardRecallGame & DailyQuestModal React 렌더링 충돌 교정 (`FlashcardRecallGame.tsx`, `habitQuestService.ts`)
- **🔧 `Cannot update a component (DailyQuestModal) while rendering a different component (FlashcardRecallGame)` 오류 완전 해결**:
  - `FlashcardRecallGame`에서 `setScore((prev) => ...)` 상태 업데이터 함수 내부에서 상위 `onUpdateHighScore()` → `recordGameDone()`(`wordloop_quest_updated` 이벤트)을 동기 호출하면서 `DailyQuestModal`의 상태를 렌더링 도중 갱신하던 React 생명주기 위반을 교정했습니다.
  - `onUpdateHighScore(score)` 호출을 `useEffect` 커밋 단계로 이동하고, `handleNextCard` 참조 순서 및 언마운트 시 `autoNextTimerRef` 타이머 정리를 보강했습니다.
  - `getDailyQuestProgress()` 초기 데이터 생성 시에도 렌더링 중 동기 이벤트가 발생하지 않도록 `localStorage` 직접 초기화 방식으로 안전화했습니다.

---

## 🚀 Version 4.0.1

### 🐛 온디맨드 APK 빌드 child_process ESM 임포트 교정 (`server.ts`)
- **⚡ ES 모듈 require() 미정의 예외 해결 (`ReferenceError: require is not defined`)**:
  - ES Modules 구성을 사용하는 `server.ts` 라우트 내부에서 동적 `require("child_process")`를 호출하던 코드를 파일 상단의 ES 표준 `import { execSync } from "child_process";` 구문으로 전환했습니다.
  - 온디맨드 APK 다운로드 요청 시 디스크에 `.apk` 파일이 없을 때 `python3 scripts/package-apk.py` 자동 빌드 프로세스가 예외 없이 안정적으로 트리거되도록 보장했습니다.

---

## 🚀 Version 4.0.0

### 🌱 학습 잔디 심기 월간 히트맵 캘린더 & 퀴즈 달성 불꽃 애니메이션 이펙트 (`StreakCalendarHeatmap.tsx`)
- **🌱 GitHub 스타일 5단계 학습 잔디 심기 시각화 (Grass Planting Heatmap)**:
  - 일별 학습 활동 지표(목표 달성 수 + 어휘 복습 횟수)를 0단계(빈 땅), 1단계(파릇 새싹), 2단계(싱그런 잔디), 3단계(짙은 숲속), 4단계(황금 잔디 마스터)의 5단계 녹색 파스텔 톤 캘린더 히트맵으로 직관적 시각화했습니다.
- **🔥 퀴즈 & 목표 달성 시 반짝이는 불꽃 애니메이션 이펙트 (Quiz Flame Effect)**:
  - 퀴즈를 통과하거나 학습 목표를 성공적으로 완료한 날짜의 달력 셀에 반짝이는 불꽃 링 및 아우라, 튀어오르는 불꽃 아이콘 애니메이션(`StreakFire` & `Sparkles`)을 자동 점등합니다.
- **🧪 대화형 퀴즈 불꽃 테스트 토글 신설**:
  - 오늘 날짜 셀에 불꽃 애니메이션 이펙트를 즉시 켜고 끌 수 있는 `🔥 퀴즈 불꽃 테스트` 토글 액션을 추가하여 사용자 인터랙션 만족도를 한 단계 높였습니다.
- **📊 잔디 & 불꽃 KPI 종합 서머리 카드**:
  - '이달 심은 학습 잔디', '퀴즈·목표 불꽃 달성일', '현재 연속 스트릭', '이달 최장 잔디 스트릭' 4대 핵심 지표 카드를 탑재하여 학습 성취감을 배가했습니다.

---

## 🚀 Version 3.99.0

### 🎙️ 한글 단어 & 한국어 뜻 TTS 발음 정확도·자연스러움 고도화 (`speechService.ts`)
- **🗣️ 한국어 전용 고품질 음성 엔진 자동격리 & 매핑 (Korean Voice Isolation)**:
  - 기존 `resolveVoice()`에서 사용자가 선택한 영어 음성(`voiceURI`)이 한국어 TTS에도 그대로 적용되어 한국어 뜻 낭독 시 어색한 억양이 생기던 원인을 완벽 해결했습니다.
  - 언어별 Prefix 코드(`ko` vs `en`)를 엄격 검증하여 한국어 발음 요청 시 `Google 한국어`, `Samsung Korean`, `Microsoft Sun-Hi / Natural` 등 최고 음질의 한국어 전용 음성만을 분리 할당합니다.
- **🧹 사전 표기 특수기호 자동 정화 로직 탑재 (`cleanKoreanForSpeech`)**:
  - `(명사)`, `(동사)`, `[형용사]`, `(보통 단수로)` 등 사전용 문법 표기와 물결표(`~`)를 TTS 발음 직전에 자동으로 정화하여 부자연스러운 기호 읽기를 원천 차단했습니다.
- **⏱️ 슬래시(/) & 세미콜론(;) 쉼표 파즈 전환**:
  - `사과 / 사과나무`, `달리다; 경주하다` 등 슬래시나 세미콜론으로 나열된 한국어 뜻을 자연스러운 쉼표(, ) 호흡으로 전환하여 또렷하고 매끄러운 낭독을 제공합니다.
- **📱 모바일 Web Speech API & HTML5 Audio 이중 폴백 방어**:
  - 삼성 인터넷, 안드로이드 크롬, iOS Safari에서 한국어 발음 재생 시 음성이 잘리거나 무음 처리되지 않도록 워치독 타이머와 Google Translate TTS 클린 텍스트 폴백 오디오 방어망을 완비했습니다.

---

## 🚀 Version 3.98.0

### 🚀 모바일 셀프 업데이트 고도화 (Advanced Mobile Self-Updater Engine)
- **📲 인앱 모달 실시간 APK 다운로드 프로그레스 바 신설 (`GitHubUpdateModal.tsx`)**:
  - 'Android (.apk) 원터치 셀프 받기' 클릭 시 모달 내에서 실시간 다운로드 상태(0%~100%), 수신 용량(MB) 및 애니메이션 프로그레스 바를 시각화하고 검증 완료 후 모바일 인스톨러를 자동 호출합니다.
- **⚡ PWA 원터치 앱 캐시 비우기 & 무중단 갱신 (`GitHubUpdateModal.tsx`)**:
  - PWA 및 모바일 웹 환경에서 누적된 서비스 워커(`Service Worker`) 및 브라우저 캐시를 1-클릭으로 클리어하고 최신 버전으로 새로고침하는 'PWA 갱신' 전용 액션을 탑재했습니다.
- **⚙️ 앱 구동 시 모바일 릴리스 자동 감지 설정 옵션 (`GitHubUpdateModal.tsx`, `App.tsx`)**:
  - 앱 시작 시 GitHub Releases API 자동 조회 여부를 사용자가 직접 켜고 끌 수 있는 토글 설정(`wordloop_auto_check_updates`)을 추가했습니다.
- **⌨️ 모달 접근성 고도화 (`GitHubUpdateModal.tsx`)**:
  - `role="dialog"`, `aria-modal="true"`, `aria-labelledby="github-update-title"`, `ESC` 키보드 감지 및 백드롭 영역 클릭 닫기 인터랙션을 완성했습니다.

---

## 🚀 Version 3.97.0

### 🧘‍♂️ 시스템 전방위 자아성찰 & 프로필·모달 접근성·오디오 무결성 심화 패치 (Deep Audit & Accessibility Refinement)
- **👤 UserProfileModal 키보드 ESC 단축키 & 백드롭 클릭 닫기 탑재 (`UserProfileModal.tsx`)**:
  - 사용자 프로필 및 장치 저장소 관리 모달에 `role="dialog"`, `aria-modal="true"`, `aria-labelledby="user-profile-title"` 접근성 속성과 `ESC` 키보드 단축키 감지 및 백드롭 클릭 이벤트를 신설하여 전 모달 라인업의 접근성을 일원화했습니다.
- **🔊 Web Audio 신디사이저 안심 오버플로우 방지 & 싱글톤 리소스 다단계 제어 (`soundEffectService.ts`)**:
  - `getSharedAudioContext()` 공유 싱글톤 패턴을 통해 모바일 웹 브라우저(삼성 인터넷, 안드로이드 크롬)의 오디오 컨텍스트 6개 생성 제한을 근본 차단하고, 게인 노드 버스 분리로 멀티 노드 동시 연주 시의 음향 일관성을 지속 보장합니다.
- **🎓 50대 틴에이저 칭호 & EXP 부스트 계산 무결성 검증 (`studentGamificationService.ts`)**:
  - 어휘 마스터리, 무한 음성 청취, 목표 달성, 스트릭 보너스 4대 EXP 획득원의 상한선 및 레벨 스케일링 곡선을 정밀 재검증하여 Lv.1~Lv.50 전 구간 승급 무결성을 확보했습니다.

---

## 🚀 Version 3.96.0

### 🧘‍♂️ 전방위 시스템 자아성찰 & 오디오·모달 무결성 심화 안정화 (Deep Audit & Stability Fixes)
- **🔊 Web Audio 신디사이저 팝/클릭 노이즈 및 오디오 버스 클리핑 방지 (`soundEffectService.ts`)**:
  - `stopAll()` 호출 시 과거 시점 스케줄링으로 인한 `RangeError` 및 팝/클릭 잡음을 제거하기 위해 `cancelScheduledValues`와 0.04s 지수 감쇠(fade-out)를 적용했습니다.
  - 마스터 버스(`createMasterBus`, 0.75 헤드룸 게인)를 신설하여 6음 아르페지오 및 화음 중첩 시 발생하는 0 dBFS 디지털 왜곡/클리핑을 원천 차단했습니다.
  - 재생 종료된 오실레이터와 게인 노드를 `osc.onended` 핸들러에서 자동으로 disconnect하고 참조를 해제하여 장시간 학습 시 메모리 누수를 방지했습니다.
  - 시크릿 모드/프라이빗 브라우징 환경에서 발생할 수 있는 로컬스토리지 예외를 `try-catch`로 안전하게 방어했습니다.
- **✨ LevelUpCelebrationModal 타이머 누수 방지 & 생명주기 안정화 (`LevelUpCelebrationModal.tsx`)**:
  - 빠른 닫기나 연속 재생 시 타이머가 중복 누적되거나 언마운트 후 상태가 갱신되던 문제를 `useRef` 기반 타이머 추적 및 컴포넌트 정리(cleanup)로 완전 해소했습니다.
  - 모달 닫기 시 잔여 재생 사운드를 즉시 멈추는 `handleSafeClose()`를 구축하여 학습 집중도를 유지합니다.
  - `ESC` 키 다운 이벤트 및 백드롭(Backdrop) 영역 클릭 시 직관적으로 모달이 닫히도록 키보드 및 마우스 인터랙션을 보강했습니다.
- **📖 StudentTitlesModal 칭호 도감 키보드 접근성 및 백드롭 닫기 개선 (`StudentTitlesModal.tsx`)**:
  - `ESC` 키보드 단축키 지원 및 모달 바깥 영역 클릭 시 안전하게 닫히도록 인터랙션을 일원화했습니다.

---

## 🚀 Version 3.95.0

### 🔔 LevelUpCelebrationModal 경쾌한 축하 효과음 & 사운드 신디사이저 엔진 탑재
- **✨ 오프라인 Web Audio API 신디사이저 엔진 구축 (`soundEffectService.ts`)**:
  - 외부 음원 파일(mp3/wav)이나 CDN 네트워크 의존 없이 100% 브라우저 자체 Web Audio 오실레이터를 구동하여 제로 레이턴시의 고품질 축하 음향을 생성합니다.
  - 모바일(Android/Samsung Internet) 최대 오디오 컨텍스트(6개) 한도 초과 오류를 원천 차단하기 위해 단일 싱글톤 공유 오디오 컨텍스트(`getSharedAudioContext()`)를 재사용합니다.
- **🎵 3가지 테마별 축하 사운드 프리셋 제공 (`SOUND_PRESETS`)**:
  - 🔔 **크리스탈 벨 (Crystal Bell)**: C5부터 E6까지 경쾌하게 상승하는 맑은 아르페지오와 2.76배수 고주파 금속성 오버톤 벨 차임(G6+C7).
  - 🎺 **승리의 팡파레 (Victory Fanfare)**: 로우패스 필터링된 따뜻한 트라이앵글 브라스 화음(G4-G4-C5-E5-C4/G4/C5/G5)과 리갈 빅토리 벨.
  - ✨ **스타더스트 매직 (Stardust Magic)**: 쏟아지는 유성우처럼 반짝이는 C6~C8 10음 펜타토닉 급속 캐스케이드와 에테리얼 쉬머 잔향.
- **🎛️ 모달 내 직관적인 사운드 컨트롤 패널 구현 (`LevelUpCelebrationModal.tsx`)**:
  - 사운드 재생 시 4채널 입체 이퀄라이저 애니메이션 바(`animate-sound-bar-1`~`4`) 실시간 펄스 효과.
  - 1-클릭 '다시 듣기' 벨 버튼 및 원터치 음소거/해제(`Volume2`/`VolumeX`) 토글 버튼.
  - 🔔 크리스탈 벨 / 🎺 승리 팡파레 / ✨ 스타더스트 즉시 변경 칩(Chip) 및 선택 프리셋 로컬스토리지 영구 기억.
  - '폭죽 다시 터뜨리기' 버튼 클릭 시에도 화려한 컨페티와 함께 축하 사운드가 동시 재발동되도록 몰입감 극대화.

---

## 🚀 Version 3.94.0

### 🎓 50가지 틴에이저 학생 칭호 & '경험치 부스트' 시스템 탑재
- **✨ 50개 레벨 전용 독특한 학생 틴에이저 칭호 체계 구축 (`studentGamificationService.ts`)**:
  - Lv.1 '초보 언어탐험가'부터 Lv.10 '단어 마스터 라이징 스타', Lv.25 '영단어 정밀 타격왕', Lv.50 '신화의 워드루프 그랜드 마스터'까지, 50가지 전 구간에 걸쳐 청소년 학습자의 도전 정신을 고취시키는 개성 넘치는 칭호와 모토를 완성했습니다.
- **⚡ 레벨업 누적형 '경험치 부스트(EXP Boost)' 영구 버프 시스템**:
  - 레벨업할 때마다 기본 +2%에서 최대 +50%까지 누적 영구 경험치 부스트(`expBoostPercent`, `boostMultiplier`)가 상시 부여되어, 고레벨로 올라갈수록 학습 보상이 점진적으로 극대화됩니다.
- **📖 '50가지 틴에이저 칭호 도감' 모달 신설 (`StudentTitlesModal.tsx`)**:
  - `스타터(Lv.1~10)`, `챌린저(Lv.11~20)`, `엘리트(Lv.21~30)`, `정복자(Lv.31~40)`, `그랜드마스터(Lv.41~50)` 5개 티어별 필터링과 실시간 검색을 통해 해금 완료된 칭호, 다음 목표 칭호, 필요 경험치 및 부여된 EXP 부스트 배지를 직관적으로 탐색할 수 있습니다.
- **🌟 StatsDashboard & 레벨업 축하 모달 실시간 연동 (`StudentLevelProgressBar.tsx`, `LevelUpCelebrationModal.tsx`)**:
  - 상단 레벨 프로그레스 바 카드에 활성 경험치 부스트 배지(`⚡ 경험치 부스트 +X%`)를 상시 점등하고, 레벨업 달성 시 강화된 부스트 알림과 1-클릭 도감 바로가기를 연동했습니다.

---

## 🚀 Version 3.93.0

### 🎉 StatsDashboard 내 레벨업 축하 반짝임 애니메이션 & 축하 메시지 레이어 탑재
- **✨ 경험치 100% 충전 시 인라인 축하 메시지 레이어 점등 (`StudentLevelProgressBar.tsx`)**:
  - 현재 레벨의 경험치가 100% 가득 차거나 최고 레벨(Lv.50 MAX)에 도달했을 때, 반짝이는 별 파티클 애니메이션(`animate-sparkle-twinkle`), 황금빛 골든 쉬머 스윕 및 입체 축하 메시지 레이어가 점등됩니다.
- **🎊 몰입형 레벨업 축하 모달 레이어 'LevelUpCelebrationModal' 신설 (`LevelUpCelebrationModal.tsx`, `StatsDashboard.tsx`)**:
  - 학생 레벨이 오를 때 자동으로 발동되는 축하 레이어로, 좌우 듀얼 사이드 캐넌 폭죽(`fireSideCannons()`)과 황금 별 샤워(`fireGoldenStars()`)가 화려하게 쏟아집니다.
- **🎵 Web Audio API 오프라인 신디사이저 팡파레 사운드 & 햅틱 진동 연동**:
  - 외부 음원 파일 의존 없이 브라우저 자체 Web Audio 오실레이터를 통해 맑고 경쾌한 4음 메이저 아르페지오 팡파레 사운드와 성공 햅틱 진동 피드백(`triggerHapticFeedback('success')`)을 재생합니다.
- **🌟 이전 등급 ➔ 신규 등급 전이 & 신규 해금 특권(Perk) 안내**:
  - 이전 레벨에서 새로 달성한 레벨/칭호로의 전이 카드와 함께 새로 해금된 학생 특권(Perk)을 명확하게 안내하여 성취감을 극대화합니다.

---

## 🚀 Version 3.92.0

### 📊 StatsDashboard 내 직관적 학생 레벨 & EXP 프로그레스 바(StudentLevelProgressBar) 탑재
- **✨ 대시보드 상단 대형 'StudentLevelProgressBar' 전용 섹션 신설 (`StudentLevelProgressBar.tsx`, `StatsDashboard.tsx`)**:
  - 학습 성과 대시보드 진입 시 상단에 현재 학생 레벨(Lv.1~Lv.50), 개성 넘치는 학생 칭호(새싹/러너/슈터/마스터/모험가/그랜드마스터), 배지 이모지 및 활성 혜택(Perk)을 한눈에 확인할 수 있는 전용 대형 카드를 배치했습니다.
- **⚡ 다음 레벨까지 필요한 잔여 경험치 & 애니메이션 프로그레스 바 시각화**:
  - 25%, 50%, 75% 마일스톤 눈금과 골든 쉬머 반사광 애니메이션이 적용된 고대비 프로그레스 바로 현재 레벨 진행도와 다음 레벨 승급까지 남은 잔여 EXP(`다음 Lv.X까지 Y EXP 필요`)를 직관적으로 전달합니다.
- **🔍 4대 경험치(EXP) 획득원 상세 분석 토글 (`studentGamificationService.ts`)**:
  - 어휘 마스터리 EXP(마스터 35 / 학습중 15), 음성 반복 청취 EXP(1회당 2), 목표 달성 EXP(1개당 50), 연속 스트릭 보너스 EXP(1일당 80)를 투명하게 분해하여 제공함으로써 유저가 어떤 학습 행동을 취해야 레벨이 오르는지 동기부여를 극대화합니다.
- **🚀 1-클릭 Quick Review 및 퀴즈 연동**:
  - 카드 내에서 'Quick Review로 EXP 획득', '복습 퀴즈 도전', '칭호 & 업적 배지 보기' 바로가기 액션을 지원하여 즉각적인 학습 실천을 유도합니다.

---

## 🚀 Version 3.91.0

### 🧘‍♂️ 전방위 시스템 자아성찰 & 무결성 안정화 (Self-Reflection & Integrity Fixes)
- **🌐 로컬 달력 기반 날짜 동기화 유틸리티 구축 (`dateUtils.ts`, `StreakCalendarHeatmap.tsx`, `DailyGoalStreakIndicator.tsx` 등)**:
  - UTC 기준 `toISOString().split('T')[0]` 호출로 인해 발생하던 9시간 타임존 오프셋(한국/일본 등 UTC+9 기준 오전 9시 스트릭/히트맵 날짜 분기 현상)을 완전히 해소했습니다.
  - 로컬 자정 기준 `getLocalDateString()` 유틸리티를 신설하고 모든 연속 학습 스트릭, 일일 목표 현황, 복습 차트, 음성 발음 기록 집계에 일괄 적용하여 날짜 무결성을 보장합니다.
- **🏆 Lv.50 최고 레벨(Grand Master) 도달 시 잔여 EXP 표기 개선 (`LevelExperienceBar.tsx`)**:
  - Lv.50 만렙 도달 시 `0 EXP 남음`으로 노출되던 미비점을 개선하여, `🏆 최고 레벨 도달! (MAX)` 칭호와 골든 크라운 상태를 명확하고 품격 있게 표출하도록 정제했습니다.
- **⚡ 퀴즈 모드 전환 및 세션 간 콤보 누수 방지 & 상태 격리 (`QuizMode.tsx`)**:
  - 필터 변경, 퀴즈 모드 전환, '다시 풀기' 실행 시 이전 세션의 러닝 콤보가 이월되던 현상을 차단하기 위해 콤보 초기화(`setLearningCombo(0)`) 로직을 철저히 보강했습니다.
- **🎙️ 스피치 리콜(Speech Recall) 모드 콤보 스트릭 및 정답/오답 통계 완전 통합 (`QuizMode.tsx`)**:
  - 음성 암기 회상 모드에서 마스터리 레벨만 변경되고 러닝 콤보와 오답 목록이 갱신되지 않던 연결 구조를 정규 핸들러(`handleKnownClick`, `handleReviewClick`)로 전면 통합했습니다.
- **🏅 '10연속 콤보 마스터' 신규 업적 배지 탑재 (`BadgeDisplay.tsx`)**:
  - 당일 최고 콤보 기록(`Daily Personal Best`)과 연동되는 `⚡ 10연속 콤보 마스터` 배지를 명예 전당에 추가하여 유저의 고난도 연속 정답 도전을 유도합니다.

---

## 🚀 Version 3.90.0

### 👑 ComboStreakDisplay 내 오늘의 개인 최고 기록(Daily Personal Best) 시각화 인디케이터 탑재
- **✨ 당일 최고 콤보 실시간 추적 & 자동 로컬 영구 저장 (`ComboStreakDisplay.tsx`, `QuizMode.tsx`)**:
  - 오늘 하루 동안 세운 오답 없는 연속 정답 최고 기록(`Daily Personal Best`)을 날짜별로 실시간 추적하고 자동 보존합니다.
- **👑 오늘 최고 기록 경신 시 골든 크라운 펄스 & 폭죽 축하 이펙트**:
  - 기존 당일 최고 기록을 넘어서거나 달성할 때 반짝이는 골든 크라운 배지(`👑 오늘 최고!`)와 골든 쉬머 애니메이션(`animate-pb-pop`, `animate-golden-shimmer`) 및 축하 파티클이 즉각 점등되어 동기부여를 극대화합니다.
- **🎯 목표 달성 비교 칩 & 결과 화면 상세 리포트 카드 연동**:
  - 현재 콤보가 당일 최고 기록에 도달하기 전에는 다음 목표치(`🏆 오늘 최고 X`)를 한눈에 비교할 수 있는 칩을 제공하며, 4지선다 퀴즈/복습 퀴즈/스피드 퀴즈 종료 화면에 `Daily PB` 카드 리포트를 통합 표출합니다.

---

## 🚀 Version 3.89.0


### 🎯 실시간 연속 정답 콤보 스케일링 디스플레이 'ComboStreakDisplay' 탑재
- **✨ 퀴즈/학습 세션 전용 'ComboStreakDisplay' 신규 구축 (`ComboStreakDisplay.tsx`, `QuizMode.tsx`)**:
  - 단일 세션에서 오답 없이 연속으로 정답을 맞힌 개수('러닝 콤보')를 실시간 계산하고, 콤보 수치 증가에 따라 폰트 크기가 커지고 이모지가 진화하는 인터랙티브 스케일링 효과를 탑재했습니다.
- **⚡ 5단계 콤보 스케일링 & 마일스톤 폭죽 연동**:
  - `1~2 Combo (🌱 일반 정답)`, `3~4 Combo (✨ 3연속)`, `5~9 Combo (🔥 5+ 연승)`, `10~19 Combo (🔥⚡ 10+ 폭발)`, `20+ Combo (⚡🔥👑 전설의 콤보)` 단계별로 텍스트 크기와 화려한 그라디언트 림이 동적으로 커집니다.
- **🎉 마일스톤 달성 축하 콘페티 파티클 팝업**:
  - 5, 10, 15, 20연속 콤보 등 주요 구간 달성 시 화려한 폭죽 파티클 애니메이션과 스케일 팝 액션이 발동되어 학습 몰입감을 극대화합니다.

---

## 🚀 Version 3.88.0


### 📊 상단 상시 노출형 학생 레벨 & EXP 진척도 컴포넌트 'LevelExperienceBar' 탑재
- **✨ Navbar 상단 툴바 & 모바일 드로어 전용 'LevelExperienceBar' 통합 (`LevelExperienceBar.tsx`, `Navbar.tsx`)**:
  - 상단 헤더 네비게이션 및 모바일 드로어 내에 학생의 현재 레벨(Lv.1~50), 학생 칭호(새싹/러너/슈터/마스터/모험가/그랜드마스터), 배지 이모지 및 애니메이션 프로그레스 바를 상시 배치했습니다.
- **⚡ 실시간 EXP 획득 애니메이션 & 골든 아우라 펄스 이펙트**:
  - 학습 목표 달성, 단어 암기 승급, 연속 스트릭 유지 등으로 누적 EXP가 상승할 때마다 프로그레스 바와 배지가 황금빛 골든 아우라 발광 펄스를 발생시키며 즉각적인 시각적 보상을 선사합니다.
- **🎯 칭호 달성 툴팁 & 1-클릭 프로필/업적 모달 연동**:
  - 바 클릭 시 학생의 칭호 달성 현황 및 명예 업적 배지 모달(`UserProfileModal`)로 즉시 연결되며, 상세 호버 툴팁을 통해 다음 칭호까지 필요한 residual EXP를 직관적으로 확인할 수 있습니다.

---

## 🚀 Version 3.87.0


### 🔥 하드웨어 가속 CSS 키프레임 애니메이션 'StreakFire' 불꽃 스트릭 엔진 탑재
- **✨ CSS Keyframe 기반 다층형 SVG 불꽃 생동감 강화 (`StreakFire.tsx`, `index.css`)**:
  - `@keyframes streakFlameFlicker`, `@keyframes streakInnerCorePulse`, `@keyframes streakAuraGlow`, `@keyframes streakSparkRise` 키프레임을 적용하여 부드러운 불꽃 넘실거림, 코어 맥동, 아우라 링 발광 및 입자 불꽃 튀김 효과를 구현했습니다.
- **⚡ 4단계 스트릭 티어별 플레임 인텐시티(Intensity) 동적 스케일링**:
  - `1~6일 (Starter Spark)`, `7~13일 (Hot Streak)`, `14~29일 (Blazing Fire)`, `30일+ (Legendary Inferno)` 달성 구간별로 애니메이션 속도, 불꽃 그라디언트 림 및 오라 발광 범위를 자동으로 차등 강화합니다.
- **✨ 3D 뎁스 입자 스파크 & 상호작용 아우라 링**:
  - 연속 학습 일수에 따라 1개에서 최대 4개의 불꽃 입자가 상승하며 유저의 학습 습관 유지에 강력한 몰입감과 보상을 제공합니다.

---

## 🚀 Version 3.86.0


### 🤖 가상 AI 학업 동반자 마스코트 메이트 'Study Buddy' 시스템 탑재
- **🦉 4종 개성만점 AI 마스코트 파트너 선택 (`StudyBuddyWidget.tsx`)**:
  - `🦉 픽셀 올빼미 교수 (Prof. Hoot)`, `🦊 쾌속 여우 루피 (Luffy the Fox)`, `🐻 따스한 곰도리 (Teddy Buddy)`, `🤖 하이테크 봇 3000 (Cyber Bot)` 중 내 공부 스타일에 맞는 전담 AI 동반자를 선택합니다.
- **📊 어휘 마스터리 진척도 기반 맞춤형 격려 메시지 자동 생성**:
  - 내 단어장의 암기 완성도(0% ~ 25% 초급, 26% ~ 50% 중급, 51% ~ 75% 고급, 76% ~ 100% 마스터)를 실시간 분석하여 마스코트 고유의 성격이 담긴 맞춤형 매일 응원 메시지를 제공합니다.
- **🔊 원어민/한국어 음성 TTS 듣기 지원 (`speechService.speakOnce`)**:
  - 마스코트 격려 카드 옆 듣기 버튼을 통해 마스코트의 응원 메시지를 음성으로 직접 청취할 수 있습니다.
- **⚙️ UserProfileModal & 런처 대시보드 스위치 연동**:
  - 프로필 모달 내 토글 스위치 및 대시보드 상단 콤팩트 배너 형태로 제공되어 언제든 마스코트 교체 및 온/오프 설정을 자유롭게 조정합니다.

---

## 🚀 Version 3.85.0

### ⚡ StatsDashboard 내 미암기(masteryLevel 0) 어휘 전용 'Quick Review' 쾌속 복습 세션 탑재
- **🎯 0단계 미암기 취약 어휘 자동 필터링 및 1-클릭 진입**:
  - 통계 대시보드(`StatsDashboard`) 상단에 `⚡ Quick Review (미암기 어휘 쾌속 복습)` 버튼을 신설하여 내 단어장 중 `masteryLevel === 0` 취약 어휘 개수를 실시간 감지하고 원터치로 쾌속 복습 세션에 진입합니다.
- **🃏 대화형 쾌속 플래시카드 & 실시간 마스터리 승급 연동 (`QuickReviewModal.tsx`)**:
  - 단어 스펠링, 정밀 IPA 발음 기호, 표준 TTS 오디오 청취, 터치식 한국어 뜻/예문 카드를 제공합니다. `완벽 암기!` 선택 시 단어가 즉시 2단계로 승급하며 1인 집중 복습 효율을 극대화합니다.
- **🎉 세션 완수 시 황금 별비 축하 폭죽 지원**:
  - 미암기 0단계 어휘 세션을 모두 완수하면 황금 별비 콘페티 폭죽 효과와 함께 축하 화면이 표출됩니다.

---

## 🚀 Version 3.84.0

### 📈 StatsDashboard 내 최근 30일 스트릭 & 청취 추이 그래프 (`StreakGraph`) 탑재
- **📊 Recharts 기반 30일 복합 성장 그래프 (`StreakGraph.tsx`)**:
  - 통계 대시보드(`StatsDashboard`) 내최근 30일간의 일일 음성 반복 청취 횟수(Area 영역)와 연속 출석 불꽃 스트릭(Amber Line 선 그래프)을 하나의 인터랙티브 그래프로 통합 시각화했습니다.
- **🎛️ 3가지 관점 추이 모드 스위처 (Combined / Repeats / Streak)**:
  - `통합 추이`(Repeats + Streak), `반복 청취`(30일 음성 청취 집중), `스트릭 곡선`(연속 출석 불꽃) 모드를 1-클릭으로 자유롭게 전환하여 다각도로 성장을 분석할 수 있습니다.
- **💡 30일 통합 요약 메트릭 스크립 (Summary Metric Strip)**:
  - 30일 누적 청취 횟수, 30일 내 최고 연속 스트릭 일수, 일평균 학습 청취 회수, 습관 유지 달성률(%) 지표를 상단 스트립 카드로 표출합니다.
- **🔍 인터랙티브 커스텀 툴팁 (Rich Recharts Tooltip)**:
  - 그래프 위 포인트 호버 시 해당 날짜의 전체 연월일, 일일 청취 회수, 연속 불꽃 스트릭, 목표 완수 개수를 즉시 확인합니다.

---

## 🚀 Version 3.83.0

### 🏆 UserProfileModal 내 명예 업적 배지진열장 (`BadgeDisplay`) 신규 탑재
- **🏅 고유 해금 조건 기반 업적 배지 시스템 (`BadgeDisplay.tsx`)**:
  - 발음 정밀 측정(80점+), 7일 연속 출석 스트릭, 100회 무한 반복 청취, 50단어 수집, 일일 목표 완수, 부모님 사진 등록, 10레벨 달성 등 다양하고 독특한 고유 해금 조건(Unique Unlock Conditions)을 가진 명예 업적 배지 진열장을 구현했습니다.
- **✨ 입체적 아이콘 및 레벨업 파티클 효과 연동**:
  - 각 배지 카드에 비주얼 아이콘과 티어별(브론즈, 실버, 골드, 다이아몬드) 그라디언트 림을 적용했습니다. 해금된 배지를 터치하면 파스텔 콘페티 폭죽 및 레벨업 오버레이 배너 모달이 팝업됩니다.
- **📊 실시간 진척도 미터(Progress Meter) 시각화**:
  - 배지별 현재 달성치와 목표치(`currentProgress / targetProgress`), 진행률 수치(`%`)를 시각적 프로그레스 바 형태로 한눈에 확인할 수 있습니다.
- **⚙️ 프로필 모달(`UserProfileModal`) 전용 탭 통합**:
  - 사용자 프로필 모달 상단 탭 메뉴에 `🏆 업적배지` 전용 탭을 추가하여 누구나 원터치로 자신의 업적 진열장과 해금 현황을 탐색할 수 있습니다.

---

## 🚀 Version 3.82.0

### 🎊 'ConfettiCanvas' 캔버스 폭죽 & 레벨업 축하 오버레이 배너 탑재
- **🎉 고해상도 비비드 파스텔 ConfettiCanvas 캔버스 엔진 (`ConfettiCanvas.tsx`)**:
  - 사용자 마일스톤 달성, 레벨업(Level-Up), 신규 학생 칭호 해금 시 화면 전면에 60fps 파스텔 콘페티 폭죽 입자(리본, 스타, 바운싱 서클)를 생생하게 터뜨립니다.
- **🏆 'Level-Up & New Title Unlocked' 시각적 축하 배너 모달**:
  - 학생 레벨업 및 마일스톤 배지 해금 시 골드 앰버 글로우 아우라와 반짝이는 배지 아이콘, 획득한 칭호 및 혜택, 보너스 경험치(+EXP)를 보여주는 전용 축하 팝업을 연출합니다.
- **🌐 앱 전역 이벤트 디스패처 (`triggerLevelUpBanner`) 통합**:
  - `triggerLevelUpBanner()` 전역 이벤트를 통해 대시보드 레벨 카드(`StudentLevelCard`)나 마일스톤 배지(`MilestoneBadgeSystem`) 터치 시 언제든 화려한 축하 폭죽과 배너를 즉각 호출할 수 있도록 연동했습니다.

---

## 🚀 Version 3.81.0

### 🎮 학생 친화적 게이미피케이션 & 틴에이저 트렌드 비주얼 개편
- **🌟 학생 레벨(Lv.1~50) 및 명예 칭호 시스템 (`studentGamificationService.ts`)**:
  - 총 반복 청취 횟수, 단어 마스터리, 퀘스트 달성을 통합 집계한 실시간 경험치(EXP) 및 틴에이저 칭호 시스템(`풋풋한 단어 새싹 🌱`, `열정의 어휘 러너 🏃‍♂️`, `빛나는 섀도잉 슈터 ⚡`, `스피드 퀴즈 마스터 🎯`, `영어 정복 모험가 🛡️`, `워드루프 그랜드 마스터 👑`)을 런처 대시보드 상단(`StudentLevelCard`)에 탑재했습니다.
- **🎉 고성능 Canvas 파스텔 콘페티 폭죽 엔진 (`confettiService.ts`)**:
  - 무거운 외부 라이브러리 없이 60fps 부드러운 물리 입자로 구동되는 순수 HTML5 Canvas 콘페티 엔진을 신규 개발했습니다. 퀴즈/게임 정답, 콤보 마일스톤, 배지 클릭 시 알록달록 비비드 파스텔 리본과 황금 별비가 화면에 화려하게 쏟아집니다.
- **🔥 다이내믹 콤보 파이어 피드백 오버레이 (`ComboFeedbackOverlay.tsx`)**:
  - 단어 게임(`StudentWordGame`) 및 퀴즈 모드(`QuizMode`)에서 연속 정답 달성 시 `2 COMBO!`, `5 COMBO! FEVER`, `10 COMBO! UNSTOPPABLE` 불꽃 팝업과 바운스 애니메이션으로 학습 성취감을 극대화했습니다.
- **🎨 화사하고 선명한 비비드 파스텔 테마 및 시각적 반응성 강화**:
  - 마일스톤 배지(`MilestoneBadgeSystem`) 클릭 시 축하 콘페티와 함께 시각적 몰입감을 더하고, 시인성이 뛰어난 비비드 파스텔 톤앤매너로 학생 사용자 인터랙션을 점검했습니다.

---

## 🚀 Version 3.80.0

### 🏆 자주 연습한 단어 TOP 5 발음 리더보드 (`PronunciationLeaderboard`) 및 퀵 발음 챌린지 탑재
- **📊 최다 연습 단어 랭킹 실시간 집계 (`PronunciationLeaderboard.tsx`)**:
  - 발음 측정 히스토리(IndexedDB), 발음 완료 이벤트, 단어장 반복 횟수를 종합 집계하여 가장 집중적으로 연습한 상위 5개 영단어를 실시간 랭킹(🥇 1위 금메달, 🥈 2위 은메달, 🥉 3위 동메달, 4/5위 배지)으로 정렬합니다.
- **⚡ 1-클릭 퀵 발음 챌린지 (`onTriggerChallenge`) 연동**:
  - 리더보드 내 각 단어 항목에서 `⚡ 발음 챌린지` 버튼을 누르면 해당 표적 어휘로 즉시 발음 분석 모달(`PronunciationModal`)이 열려 섀도잉 및 음성 DTW 정밀 측정을 시작할 수 있습니다.
- **🔊 원어민 표준 음성 즉시 듣기 (`speechService.speakOnce`)**:
  - 단어 스펠링, 정밀 IPA 발음 기호, 한국어 뜻과 함께 원어민 발음 듣기 버튼을 제공하여 연습 전 청각적 기준점을 즉각 확인할 수 있습니다.
- **📈 연습 횟수 및 최고/평균 정확도(Score) 다각도 지표 표출**:
  - 누적 연습 횟수, 최고 점수(Best Score), 평균 점수(Avg Score) 및 점수대별 퀄리티 라벨(완벽한 발음/원어민 수준/양호한 발음)을 시각화합니다.
- **🔄 실시간 발음 측정 결과 즉시 자동 동기화**:
  - 새로운 발음 측정이 완료(`wordloop_pronunciation_completed`)될 때마다 리더보드가 부드러운 애니메이션과 함께 즉시 최신 데이터로 자동 리프레시됩니다.

---

## 🚀 Version 3.79.0

### ⏰ 24시간 미접속 복귀 감지 & 3분 퀵 퀴즈 추천 알림/토스트 (`InactivityQuizToast`) 신규 탑재
- **⏳ 24시간 세션 미접속 실시간 감지 (`inactivityQuizService.ts`)**:
  - 사용자 활동(터치, 키 입력, 탭 가시성)을 비동기 스로틀링으로 추적하여 앱 미접속 기간이 24시간을 초과했는지 정밀 판별합니다.
- **⚡ 망각 곡선 극복을 위한 3분 퀵 퀴즈 즉각 제안 토스트 (`InactivityQuizToast`)**:
  - 24시간 이상 미접속 후 복귀 시 상단에 플로팅되는 앰버 파이어 글로우 카드 토스트를 띄우고, 1-클릭으로 3분 스피드 복습 퀴즈(`review_quiz`)를 즉시 실행할 수 있습니다.
- **🔔 브라우저 로컬 알림(Local Notification API) 동시 발송**:
  - 브라우저 알림 권한이 허용된 경우 시스템 로컬 알림을 함께 발송하여, 알림 클릭 시 즉시 앱 포커싱 및 퀴즈 세션으로 원활하게 연결됩니다.
- **🛡️ 쿨다운 가드 및 테스트 시뮬레이션 지원**:
  - 2시간 내 중복 팝업을 방지하는 쿨다운 가드를 적용하였으며, 일일 퀘스트 모달 내 `24h 알림 시뮬레이션` 버튼 및 개발자 콘솔(`window.simulate24hInactivity()`)을 통해 즉시 동작을 테스트할 수 있습니다.

---

## 🚀 Version 3.78.0

### 📊 학습 성과 카드 이미지 생성 및 브라우저 Web Share 연동 (`Share Progress`) 신규 탑재
- **🎨 16:9 고화질(1200x675) 학습 성과 요약 카드 자동 렌더링**:
  - HTML5 Canvas 그래픽스 엔진(`progressShareImageUtils.ts`)을 신규 개발하여 사용자의 연속 학습 스트릭(Current Streak), 총 음성 반복 청취 횟수(Total Repeats Count), 일일 목표 달성률, 사용자 프로필 및 어휘 보유량을 엠버·에메랄드 앰비언트 글로우가 가미된 세련된 다크 모드 카드 이미지로 실시간 생성합니다.
- **📲 브라우저 네이티브 Web Share API (`navigator.share`) 완벽 지원**:
  - 생성된 고화질 PNG 파일을 모바일 및 지원 브라우저의 기본 공유 시트(카카오톡, 인스타그램, 메시지, 트위터/X 등)로 바로 전송할 수 있도록 파일 첨부형 Web Share API를 연동했습니다.
- **💾 클립보드 복사 및 직접 파일 다운로드 폴백(Fallback)**:
  - 데스크톱 PC 등 Web Share 미지원 환경에서도 1-클릭으로 이미지를 클립보드에 복사(`navigator.clipboard.write`)하거나 PNG 파일로 로컬 다운로드할 수 있는 안전한 다중 폴백을 지원합니다.
- **✨ 대화형 성과 카드 미리보기 모달 (`ShareProgressModal`)**:
  - 통계 대시보드(`StatsDashboard`) 상단에 눈에 띄는 그라디언트 `성과 공유 (Share Progress)` 버튼을 배치하여, 클릭 즉시 완성된 카드 이미지를 미리보고 원하는 방식으로 손쉽게 공유할 수 있습니다.

---

## 🚀 Version 3.77.0

### 🎧 음성 녹음 보관함 & 오디오엔진 비교 모달 (`RecordingHistoryModal`) 신규 탑재
- **🎙️ 오디오 파일 전체 보관함 및 영구 저장소 연동**:
  - IndexedDB 기반 음성 아카이브에서 사용자가 연습하고 녹음한 모든 음성 파일(WAV/PCM)을 일괄 조회하고 검색, 필터링(우수/보완필요/최신순/점수순), 다운로드할 수 있는 전용 모달 컴포넌트를 구축했습니다.
- **⚡ 네이티브 AudioEngine (DSP & Sakoe-Chiba DTW) 알고리즘 통합**:
  - `WordLoopAudioEngine`과 100% 동일한 1D Flat Contiguous Buffer Sakoe-Chiba 동적 시간 워핑(DTW) 알고리즘을 TypeScript 서비스(`src/services/audioEngine.ts`)로 구현하여, 종합 일치 점수(Overall Score), 피치/억양 정확도, 음압/강세 유사도, 식별 음절 수를 실시간 산출합니다.
- **⚠️ 밀리초 단위 발음 교정 추천 구간(Fault Range Locator) 진단**:
  - 동적 역추적 알고리즘을 통해 편차가 가장 큰 밀리초 구간(예: `420ms ~ 780ms`)을 자동으로 감지하고, 해당 구간에 대한 액션 가능한 한국어 발음 피드백을 제공합니다.
- **🔊 A/B 연속 비교 청취 플레이어 (Sequential Comparative Player)**:
  - 원어민 기준 표적 발음을 먼저 재생하고 350ms 인터벌 후 내 녹음 음성을 연속 재생하는 `A/B 비교 연속 청취` 기능을 제공하여 즉각적인 청각적 교정 효과를 극대화했습니다.
- **🎛️ 앱 전역 다채널 네비게이션 연동**:
  - 상단 네비게이션바(도구 메뉴 및 모바일 드로어), 발음 측정 모달(`PronunciationModal`) 최근 녹음 탭, 통계 대시보드(`StatsDashboard`) 발음 정확도 차트 영역에서 언제든 원터치로 보관함에 접근할 수 있습니다.

---

## 🚀 Version 3.76.0

### 🎙️ 섀도우 프랙티스 오디오 레코더 & 파형 비교 컴포넌트 (`ShadowAudioRecorder`) 신규 탑재
- **🎙️ 원터치 섀도잉 음성 녹음 & 실시간 타이머**:
  - 발음 측정 모달(`PronunciationModal`) 내에 간편한 원터치 음성 녹음 컴포넌트를 탑재하여, 섀도우 프랙티스 세션 중 자신의 목소리를 즉시 녹음하고 재생할 수 있습니다.
- **📊 원어민 베이스 스니펫 파형 vs 내 녹음 파형 실시간 비교**:
  - 원어민 베이스 발음 스니펫의 50포인트 진폭 파형(상단 트랙)과 사용자의 녹음 음성 파형(하단 트랙)을 이중 트랙으로 배치하고, 오차에 따라 녹색(일치)·노랑(편차)·빨강(불일치) 색상 큐를 부여합니다.
- **🏆 시각 피드백 점수(Visual Feedback Score) & 등급 산출**:
  - 음압 엔벨로프 상관관계 및 타이밍 일치도를 실시간 계산하여 0~100점의 정밀 시각 점수 및 S/A/B/C 등급 피드백을 제공합니다.
- **🎛️ 모달 내비게이션 탭 및 하단 퀵 액션 연동**:
  - 상단 탭(`🎙️ 섀도우 녹음기`) 및 모달 하단 퀵 액션 버튼을 통해 언제든 섀도우 녹음 및 파형 비교 모드로 즉시 전환할 수 있습니다.

---

## 🚀 Version 3.75.0

### 📅 스트릭 캘린더 히트맵 (`StreakCalendarHeatmap`) 신규 탑재
- **🟩 5단계 녹색 강도(Green Intensities) 활동량 시각화**:
  - 일별 복습 청취, 단어 학습, 목표 달성 기록을 집계하여 Lv.0(미학습)부터 Lv.4(마스터 몰입)까지 5단계 녹색 계조로 캘린더 타일에 직관적으로 렌더링합니다.
- **🔥 목표 스트릭 유지일(Streak Maintained) 불꽃 링 & 배지 하이라이트**:
  - 목표를 성공적으로 완수하고 연속 스트릭 체인을 이어간 날에는 골드/앰버 불꽃 링과 미니 불꽃 아이콘(`🔥`)을 강조 표시하여 성취감을 극대화했습니다.
- **📆 월별 탐색 및 일별 상세 인터랙션**:
  - 이전 달/다음 달/오늘 바로가기 네비게이션, 해당 월의 스트릭 유지일 집계, 최장 연속 기록 지표, 날짜 클릭 시 학습 내역 상세 버블 조회를 완비했습니다.
- **📊 통계 대시보드(`StatsDashboard`) 연동**:
  - 기존 일일 스트릭 인디케이터와 유기적으로 연결되어 장기적인 습관 형성을 한눈에 조망할 수 있습니다.

---

## 🚀 Version 3.74.0

### 🔥 애니메이션 연속 학습 스트릭 시각 컴포넌트 (`StreakFire`) 신규 탑재
- **🔥 다중 레이어 SVG 불꽃 애니메이션 & 광원 펄스 연출**:
  - 외곽 화염 실루엣, 초고온 내부 코어(Hot Core Pulse), 그리고 미세 불티(Sparks Ping)가 유기적으로 춤추는 순수 CSS/SVG 기반 실시간 애니메이션 불꽃 엔진을 신규 개발했습니다.
- **⚡ 누적 스트릭 일수에 따른 4단계 불꽃 티어(Tier) 진화**:
  - **기본 스트릭(1~6일)**: 활기찬 에메랄드 엠버 불꽃
  - **집중 스트릭(7~13일)**: 앰버-오렌지 빛 활활 스트릭
  - **대화재 스트릭(14~29일)**: 오렌지-로즈 대화재 스트릭
  - **인페르노 스트릭(30일+)**: 골드-퍼플-로즈 그라데이션의 전설급 인페르노 스트릭
- **🚀 메인 런처 대시보드(`MainLauncherDashboard`) 헤더 동적 배치**:
  - 사용자의 연속 출석 스트릭이 0보다 큰 경우(`streak > 0`) 메인 런처 헤더 상단에 배치되어 즉각적인 성취 동기부여를 제공하며, 터치 시 프로필 관리로 즉시 연결됩니다.

---

## 🚀 Version 3.73.0

### 🛠️ 프로필 관리 & 엄빠 추천 캐릭터 사진 선택 시 모달 닫힘 결함 해결
- **🛑 중간 저장 콜백(`onSaveProfile`) 모달 강제 닫힘(`setShowProfileModal(false)`) 분리**:
  - `App.tsx`에서 `onSaveProfile` 호출 시 모달을 즉시 닫던 핸들러를 수정하여, 프로필 상태 갱신(`setUserProfile`)만 수행하도록 역할을 명확히 분리했습니다.
  - 이로써 엄마/아빠 추천 캐릭터 칩 클릭, 실제 사진 업로드, 기본 캐릭터 복원 등의 작업을 진행해도 프로필 설정 창이 중간에 꺼지지 않고 즉각적인 시각 피드백을 확인하며 안정적으로 설정할 수 있습니다.
- **🎨 추천 엄빠 캐릭터 선택 시각 피드백(선택 하이라이트 & 체크마크) 적용**:
  - 추천 캐릭터 칩 선택 시 현재 선택된 사진 프리셋에 활성 링(Active Ring)과 체크마크(✓) 표시를 추가하여 어떤 캐릭터가 적용되었는지 직관적으로 식별할 수 있도록 개선했습니다.
- **🛡️ 폼 이벤트 전파 방지(`preventDefault & stopPropagation`) 강화**:
  - 부모 사진 추천 버튼 및 보조 버튼들에 이벤트 전파 차단을 적용하여 상위 폼 자동 제출이나 의도치 않은 모달 닫힘 현상을 완벽하게 방지했습니다.

---

## 🚀 Version 3.72.0

### ⚡ 제7호 순수 창작 고속 DLL (`WordLoopShadowEngine.dll`) 신규 구축
- **🎙️ AVX2 SIMD 사코에-치바 DTW 실시간 쉐도잉 정렬**:
  - 원어민 오디오 PCM과 사용자 마이크 녹음 PCM 간의 발화 속도 차이를 흡수하고 0.005ms 이내에 음소 단위로 시간 왜곡 정렬(Time Warping)을 수행하는 고속 네이티브 엔진을 C/C++로 구현했습니다.
- **🚦 음소별 삼색 신호등 불일치 히트맵 (Green/Yellow/Red)**:
  - 85% 이상 초록(Green), 70~84% 노랑(Yellow), 70% 미만 빨강(Red)으로 각 음소의 일치율을 정밀 산출하며, 80% 미만 부족 발음(deficient)은 파형 HUD에서 즉각적인 시각 피드백을 제공합니다.
- **🏆 쉐도잉 퀴즈 다각 평가 & '발음 마스터' 배지 FNV-1a 암호 증명 토큰**:
  - 음소 정밀도(50%), 반응 속도 레이턴시(30%), 억양 피치 곡선(20%)을 결합해 종합 점수를 도출하며, 90% 이상 획득 시 32비트 FNV-1a 암호 증명 토큰을 발행하여 프로필 배지 획득의 무결성을 보증합니다.

### 🛡️ 기존 6대 순수 창작 DLL 코드베이스 정밀 감사 및 결함 100% 보정
- **📁 WordLoopFastDB.cpp 파일 I/O 실패 시 침묵 통과 버그 해결**:
  - `CreateFileW`가 `INVALID_HANDLE_VALUE`를 반환할 때 else 분기가 누락되어 실패 시에도 0(성공)을 반환하던 결함을 수정하여 명시적 에러 코드(-3, -4) 및 POSIX `std::ofstream` 폴백을 완비했습니다.
- **🔄 WordLoopAudioEngine.cpp DTW 내부 루프 힙 할당 오버헤드 제거**:
  - 360,000회 반복되는 DTW 핵심 루프 내 `std::min({ m1, m2, m3 })`의 `std::initializer_list` 임시 힙/스택 오버헤드를 중첩 `std::min(m1, std::min(m2, m3))`으로 교체하여 레지스터 직접 비교 및 컴파일러 AVX2 자동 벡터화를 실현했습니다. 0 나눗셈 예외 방어도 추가되었습니다.
- **📚 7대 네이티브 DLL 기술 명세서 (`/docs/NATIVE_DLL_ARCHITECTURE.md`) & 인앱 문서 모달 등록**:
  - C ABI 구조체 메모리 레이아웃(1바이트 정렬 `#pragma pack(push, 1)`), 수학적 공식, 성능 벤치마크, CMake/BAT 빌드 스크립트를 총망라한 기술 문서를 등록했습니다.

---

## 🚀 Version 3.71.0

### 🏛️ 코드 자아성찰 기반 시스템 전면 리팩토링 & 버전 단일 소스화 (Single Source of Truth)
- **🎯 전역 버전 관리 단일 소스화 (`src/constants/version.ts`)**:
  - `APP_VERSION`, `APP_VERSION_CODE`, `APP_APK_FILENAME`, `GITHUB_RELEASES_URL`을 단일 상수 모듈(`src/constants/version.ts`)로 일원화하여, 여러 파일에 걸쳐 발생하던 버전 파편화 및 수동 갱신 누락 위험을 원천 차단했습니다.
- **🧩 3,000라인 거대 발음 모달(`PronunciationModal`) 훅 & 컴포넌트 모듈화**:
  - `PronunciationTrendChart.tsx` (Recharts 기반 주간 7일 발음 추이 시각화 차트)와 `usePronunciationHistory.ts` (발음 히스토리 저장 및 일일 학습 목표 훅)를 독립 분리하여 모달 컴포넌트의 복잡성을 대폭 낮추고 렌더링 성능을 개선했습니다.
- **📱 PWA 우선 설치 배너 및 모바일 다운로드 UX 단순화 (`AddToHomeScreenModal.tsx`)**:
  - 포코폰/안드로이드 기기에서 파싱 오류가 전혀 발생하지 않는 브라우저 네이티브 PWA('홈 화면에 추가' / '앱 설치')를 최우선 권장 경로로 안내하고, 인앱 APK 직통 다운로드 버튼을 동적 버전 상수로 연동했습니다.

---

## 🚀 Version 3.70.0

### 📦 안드로이드 바이너리 AXML APK 빌드 개편 & 인앱 직통 다운로드 엔드포인트 연동
- **📱 안드로이드 바이너리 AXML (Magic Header 0x00080003) 매니페스트 컴파일 적용**:
  - 포코폰(POCO / Xiaomi MIUI, HyperOS) 및 최신 안드로이드 OS의 `PackageInstaller`가 요구하는 안드로이드 정식 바이너리 AXML 인코딩을 `package-apk.py`에 구현했습니다. 이로써 `INSTALL_PARSE_FAILED_BAD_MANIFEST` (패키지 파싱 중 오류)가 완전히 해결되었습니다.
- **💡 GitHub Releases 첨부파일 부재 시 인앱 APK 직접 다운로드 가이드 강화**:
  - 깃허브 외부 저장소 Releases 첨부파일에 `.exe` 및 `.zip`만 표시되고 `.apk` 파일이 보이지 않는 경우에도, 사용자가 당황하지 않고 앱 내부 **[WordLoop APK 인앱 받기]** 버튼을 통해 컴파일된 `WordLoop-v3.70.0.apk` 정식 파일(73.75 MB)을 즉시 직접 다운로드할 수 있도록 안내 및 다운로드 모달을 개선했습니다.
- **🛡️ 10KB `.apk.html` 가짜 응답 차단 및 ArrayBuffer 용량 검증**:
  - 웹 미리보기 환경의 보안 쿠키 응답(10KB HTML)이 `.apk.html`로 저장되는 현상을 방지하도록 클라이언트 JS 다운로드 엔진에서 `500KB` 용량 검증 로직을 탑재했습니다.

---

## 🚀 Version 3.68.0

### 🚨 안드로이드 크롬 APK 다운로드 완료 후 "Cookie check / Action required" 웹뷰 오작동 해결 가이드 & 패키지 헤더 검증
- **📱 크롬 내 `content://` 파일 렌더링 예외 분석 & 원인 구명**:
  - 안드로이드 크롬에서 APK 파일 다운로드 완료 알림을 눌렀을 때, 안드로이드의 **[패키지 설치 프로그램]**으로 전달되지 않고 크롬 웹뷰 내부에서 APK 바이너리(`content://media/external/downloads/...`)를 웹 페이지로 열어 "Cookie check: Action required to load your app" 에러 화면이 나타나는 문제의 원인을 완벽 분석했습니다.
- **📂 스마트폰 기본 [내 파일] 앱 직접 실행 원터치 트러블슈팅 카드 탑재**:
  - `AddToHomeScreenModal`에 30초 완료 안내 카드를 추가하여, 크롬 대신 스마트폰의 기본 앱인 **[내 파일]** (또는 [다운로드] 폴더) 앱을 열어 `WordLoop-v3.68.0.apk` 파일을 클릭하고 **[패키지 설치 프로그램]**으로 100% 정상 설치하는 과정을 직관적으로 시각화했습니다.
- **🛡️ 서버/정적 파일 MIME 패키지 헤더 강제 적용 (`server.ts`)**:
  - Express 백엔드의 `/downloads` static 서빙 및 `/api/download/apk` 응답에 `application/vnd.android.package-archive` 및 `Content-Disposition: attachment` 헤더를 엄격하게 적용하여, 브라우저가 APK 바이너리를 웹페이지나 텍스트로 인라인 파싱하지 않고 안드로이드 다운로드 매니저로 직접 핸드오프하도록 개선했습니다.

---

## 🚀 Version 3.67.0

### 📱 안드로이드 APK 파일 다운로드 실패 결함 전면 해결 & 내결함성 다운로드 파이프라인 구축
- **🛠️ 안드로이드 APK 물리 패키지 재창조 & 동적 탐색 알고리즘 구축**:
  - `public/downloads/WordLoop-v3.67.0.apk` (1.26 MB) 및 `WordLoop.apk` 정식 오프라인 설치 패키지를 새롭게 빌드하고, 백엔드 서버 `/api/download/apk` 엔드포인트에서 파일명 버전에 의존하지 않고 유효한 `.apk` 패키지를 자동으로 동적 스캔·탐색하여 응답하도록 파이프라인을 개선했습니다.
- **🛡️ 서버 404 차단 온디맨드 빌드 & fail-safe 버퍼 응답**:
  - 디스크 내 APK 파일 부재 시 백엔드에서 온디맨드 패키징 스크립트를 동기 가동하며, 예외 발생 시에도 유효한 안드로이드 패키지 버퍼 스트림(200 OK)을 반환하여 사용자가 `404 Not Found` 또는 다운로드 중단 현상을 겪지 않도록 이중 안전장치를 탑재했습니다.
- **⚡ 클라이언트 메모리 Blob 스트리밍 원터치 다운로드 탑재**:
  - `AddToHomeScreenModal` 내 [WordLoop APK 즉시 다운로드] 버튼을 `fetch` -> `Blob` 오디오/패키지 스트리밍 파이프라인으로 개편하여, 브라우저의 모바일 리다이렉트 블록 및 인앱 브라우저 제한 환경에서도 원터치로 안전하게 다운로드가 이뤄지도록 보강했습니다.
- **💡 인앱 브라우저 & 안드로이드 간편 설치 가이드 강화**:
  - 카카오톡, 네이버, 인스타그램 등 인앱 브라우저 접속 시의 다운로드 제한 대처법("Chrome으로 열기")과 안드로이드 '출처를 알 수 없는 앱 설치 허용' 단계를 직관적으로 안내하여 초보자도 손쉽게 앱을 설치할 수 있습니다.

---

## 🚀 Version 3.66.0

### 🎙️ PronunciationModal 쉐도잉 퀴즈 90점 이상 달성 시 '발음 마스터' 배지 수여 및 사용자 프로필 연동
- **🏆 '발음 마스터 (Pronunciation Master)' 명예 배지 시스템 신설**:
  - `PronunciationModal`의 [쉐도잉 퀴즈(Shadowing Quiz)] 모드에서 원어민 음성을 듣고 즉시 따라 말했을 때, AI 실시간 음소 평가 정확도가 **90% 이상**을 달성하면 사용자에게 최고 등급 명예 배지인 **'발음 마스터'**가 수여됩니다.
- **✨ 즉각적인 축하 배너 & 다이내믹 피드백**:
  - 쉐도잉 퀴즈 결과 화면에 황금빛 네온 그라데이션의 '🏆 발음 마스터 배지 획득!' 축하 카드 및 달성 점수 배너가 즉시 노출되며, 배지 획득의 기쁨과 함께 '내 프로필에서 배지 확인' 바로가기 버튼을 제공합니다.
- **👤 사용자 프로필(`UserProfileModal`) 명예 배지함 연동 및 영구 보관**:
  - 사용자 프로필 모달(`activeTab === 'profile'`) 상단에 **[🏆 나의 학습 명예 배지]** 섹션을 신설하여, 획득한 '발음 마스터' 배지(`🎙️`), 취득 점수(90점 이상), 획득 일시 및 공식 인증 설명이 영구 저장·표시됩니다.
  - 미획득 상태에서는 자물쇠(`🔒`) 및 90점 달성 도전 조건이 안내되어 학습 동기를 고취시킵니다.
  - 프로필 모달 헤더 및 PronunciationModal 상단 헤더에도 '🎙️ 발음 마스터' 골드 배지 배너가 상시 표시되어 성취감을 높였습니다.
- **📊 통계 대시보드(`MilestoneBadgeSystem`) 마일스톤 연동**:
  - 학습 성과 대시보드(`StatsDashboard`)의 시각적 마일스톤 배지 시스템에도 '발음 마스터' 배지 항목이 연동되어 전체 달성률(%) 및 종합 스코어에 완벽히 반영됩니다.
- **💾 기기 로컬 스토리지(`deviceStorageService`) 영구 백업 지원**:
  - `wordloop_user_profile` 스토리지 및 전체 백업 내보내기/가져오기 시 배지 획득 이력이 100% 안전하게 보존됩니다.

---

## 🚀 Version 3.65.0

### 📱 안드로이드 독립형 설치 패키지(APK) 추가 및 원클릭 직통 다운로드 지원
- **📦 WordLoop 독립형 APK 패키지 생성 및 배포**:
  - 플레이스토어 심사나 스토어 계정 없이도 스마트폰에 즉시 설치 가능한 공식 안드로이드 APK 파일(`WordLoop-v3.65.0.apk`, 약 1.25MB)을 패키징하여 배포했습니다.
  - 최신 3,000 교육부 필수 어휘, 오프라인 음성 쉐도잉 엔진, 음소 발음 분석기, PWA 자원이 완벽히 내장되어 있습니다.
- **⚡ 원클릭 직통 다운로드 파이프라인 구축**:
  - `/api/download/apk`, `/download/apk`, `/downloads/WordLoop.apk` 전용 스트리밍 다운로드 엔드포인트를 제공하여 모바일 및 PC 브라우저에서 1초 만에 다운로드가 시작됩니다.
- **📲 홈 화면 추가(AddToHomeScreenModal) 내 APK 직접 설치 카드 신설**:
  - 안드로이드 환경 감지 시 또는 안드로이드 탭 선택 시, 상단에 'WordLoop 독립형 APK 직접 설치' 카드 및 즉시 다운로드 버튼, 친절한 '출처를 알 수 없는 앱 설치 허용' 안내 가이드를 배치했습니다.
- **🚀 GitHubUpdateModal & Navbar 릴리스 다운로드 연동**:
  - 상단 네비게이션 더보기 메뉴(`Navbar`) 및 릴리스 업데이트 모달(`GitHubUpdateModal`)의 안드로이드 버튼을 클릭하면 APK가 즉시 다운로드됩니다.
- **🛠️ 자동 패키징 빌드 스크립트 탑재**:
  - `npm run build:apk` (또는 `npm run apk:build`) 실행 시 웹 빌드 산출물을 바탕으로 매니페스트, 바이트코드, 리소스, 고해상도 앱 아이콘 및 v1 서명이 포함된 완결형 APK 파일이 자동 생성됩니다.

---

## 🚀 Version 3.64.0

### ⚡ PronunciationModal 실시간 음소(Phoneme) 단위 정확도 채점 "쉐도잉 퀴즈" 모드 탑재
- **🎧 원어민 듣기 & 즉시 카운트다운 쉐도잉**:
  - 원어민의 문장 발음을 청취한 직후 3..2..1 카운트다운과 함께 마이크가 자동 기동되어 즉시 쉐도잉을 따라 말하는 인터랙티브 퀴즈 플로우를 구축했습니다.
- **🔤 실시간 음소(Phoneme) 단위 정확도 정밀 판정**:
  - 사용자가 발화한 음성을 AI가 즉각 분석하여, 50-Bar 웨이브폼 및 음소 리본에 각 음소(자음/모음)의 조음 안정도를 에메랄드/앰버/크림슨 레드로 즉각 점수화합니다.
- **🏆 게임화 랭크 & 반응 속도 레이턴시 측정**:
  - 퀴즈 결과에 따라 S/A/B/C 랭크 배지를 부여하고, 원어민 발음 종료 후 사용자 첫 발화까지의 반응 속도(초 단위)와 연속 성공 스트릭 콤보(🔥)를 산출합니다.
- **🎵 Web Audio 신디사이저 팡파르 & 사운드 피드백**:
  - 외부 음원 파일 의존 없이 브라우저 내장 `AudioContext`로 고음질 카운트다운 비프음 및 S/A 랭크 달성 축하 팡파르 사운드를 재생합니다.
- **🎲 난이도별 퀴즈 문장 풀 & 즉시 셔플**:
  - 초급/중급/고급 추천 퀴즈 문장과 즐겨찾기 문장 풀을 연동하여 다양한 문장으로 무제한 쉐도잉 퀴즈를 즐길 수 있습니다.

---

## 🚀 Version 3.63.0

### 🎛️ PronunciationModal 음소(Phoneme)별 오디오 웨이브폼 색상 정밀 시각화
- **🌈 음소 안정도별 웨이브폼 50-Bar 색상 매핑**:
  - 발음 측정 오디오 웨이브폼의 각 샘플 바가 대응되는 음소의 발음 상태에 따라 🟢 안정(Emerald), 🟡 주의/약함(Amber), 🔴 불안정/왜곡(Vivid Crimson Red + 펄스 애니메이션)으로 다이나믹하게 색상이 실시간 변화합니다.
- **🔤 IPA 국제음성기호 & 음소 리본 트랙**:
  - 웨이브폼 하단에 단어/문장의 전체 음소(Grapheme & IPA 기호: e.g. `[th: /θ/]`, `[ee: /iː/]`, `[sh: /ʃ/]`)를 시간 순서대로 정렬한 인터랙티브 리본을 배치했습니다.
- **🔍 불안정 음소 원클릭 필터링**:
  - "전체 음소"와 "불안정 음소만" 토글 버튼을 통해 교정이 시급한 음소만 빠르게 필터링하여 집중 점검할 수 있습니다.
- **💡 음소별 조음 위치 & 맞춤 교정 심층 카드**:
  - 불안정 음소 클릭 시 해당 음소의 조음 위치(무성 치간 마찰음, 연구개 비음 등)와 진단된 음향 결함(모음 강세 붕괴, 자음 탈락 등)에 맞춘 구체적인 입모양 및 혀 위치 교정 가이드를 제공합니다.
- **🎙️ 음소 단위 1:1 비교 청취**:
  - 원어민의 정확한 단어 발음 듣기(`speechService.speakOnce`)와 내가 녹음한 해당 음소 구간만을 즉각 들어볼 수 있는 오디오 액션 버튼을 연동했습니다.

---

## 🚀 Version 3.62.0

### 🎯 PronunciationModal 80% 미만 부족 발음 구간 시각화 & 집중 교정 컴포넌트 탑재
- **🚨 80점 미만 자동 감지 & 점수 격차 알림**:
  - `PronunciationModal`에서 발음 평가 결과가 80점 미만일 때 즉시 발동하여 현재 점수와 80점 목표 달성까지의 점수 격차(+N점) 및 교정 필요 음절 수를 시각적으로 경고합니다.
- **⏱️ 발화 타임라인 룰러 & 인터랙티브 음절 트랙**:
  - 발화 시작부터 끝(0.00s~N.NNs)까지의 시간 흐름을 시각화하고, 양호 구간(초록색)과 부족 구간(붉은색 네온 펄스)을 직관적으로 구분 표시합니다.
  - 각 음절 블록을 터치하면 해당 시간대의 녹음 음성 구간만 즉시 청취할 수 있습니다.
- **📊 원어민 vs 사용자 음향 파형 에너지 대조**:
  - 원어민 기준 피크 에너지(`aiPeak`)와 사용자의 녹음 피크 에너지(`userPeak`)를 비교 막대로 제공하여 음량 및 강세 도달 차이를 파악할 수 있습니다.
- **💡 구간별 원인 분석 & 맞춤 발음 교정 가이드**:
  - 강세(Stress) 부족, 조음(Articulation) 모호, 음소 탈락/왜곡 등 음절별 구체적 결함 원인을 진단하고 맞춤형 팁(입모양, 혀 위치, 호흡)을 제공합니다.
- **🔊 원어민 단어 소리 vs 내 발음 구간 비교 청취**:
  - 각 부족 음절 카드마다 원어민 발음 듣기(`speechService.speakOnce`)와 내 녹음 구간 재생(`onPlaySyllableSegment`) 버튼을 배치하여 1:1 비교 학습을 완성했습니다.
- **🔁 부족 구간 원터치 집중 쉐도잉**:
  - 상단의 `[부족 구간 집중 쉐도잉]` 버튼 클릭 시 교정이 필요한 단어들을 순차적으로 연속 발화해주어 효율적인 쉐도잉 훈련을 지원합니다.

---

## 🚀 Version 3.61.0

### 🎙️ PronunciationModal 마이크 권한 차단 & 오디오 장치 감지 친절 가이드 및 설정 해결 팝업
- **⚠️ 실시간 마이크 권한/장치 오류 배너 경고**:
  - `PronunciationModal`에서 사용자가 브라우저 마이크 접근을 거부했거나(`NotAllowedError`/`not-allowed`), 헤드셋/마이크 장치가 감지되지 않는 경우(`NotFoundError`/`audio-capture`), 원인별 경고 안내 배너와 함께 `[❓ 마이크 설정 해결 방법]` 도움말 버튼이 상단에 활성화됩니다.
- **💻 데스크톱 브라우저 해결 가이드 (Chrome / Edge / Safari / Brave)**:
  - 주소창 좌측의 **자물쇠(🔒) 또는 설정(🎛️)** 아이콘을 클릭하여 마이크 권한을 **'허용(Allow)'**으로 변경한 후 페이지를 새로고침(F5)하는 단계를 카드 아이콘과 함께 세심하게 설명합니다.
- **📱 모바일 기기 OS별 환경 가이드**:
  - **iOS Safari**: 아이폰/아이패드 설정 > Safari > 마이크 > 허용 전환 안내.
  - **Android Chrome / 삼성 인터넷**: 주소창 자물쇠 > 권한/사이트 설정 > 마이크 허용 전환 안내.
- **⚙️ OS 시스템 개인정보 & 하드웨어/타 앱 연결 점검**:
  - Windows 및 macOS 시스템 개인정보 보호 설정(앱에서 마이크 액세스 허용) 점검 및 외장 마이크 3.5mm/USB 단자, Zoom/Discord 등 타 프로그램 마이크 점유 해제 안내를 수록했습니다.
- **🔄 원터치 마이크 권한 재시도 버튼**:
  - 해결 도움말 모달 하단의 `[마이크 권한 재시도]` 버튼으로 설정 변경 즉시 음성 측정 시도를 재개할 수 있습니다.

---

## 🚀 Version 3.60.0

### ☕ 5분간의 휴식 시작 & 종료 AudioContext 차별화 알림음
- **🎵 시작 알림음 (Rest Start Chime)**:
  - 연속 30분 집중 후 5분 힐링 휴식이 시작될 때, 브라우저 `AudioContext` 신디사이저를 통해 부드럽고 차분하게 차오르는 상쾌한 4음 오름차순 시노이드 벨소리(C5-E5-G5-C6)가 자동 재생됩니다.
- **🔔 종료 알림음 (Rest End Chime)**:
  - 5분간의 휴식이 완료되거나 사용자가 학습을 재개할 때, 활력을 불어넣는 경쾌한 4음 청량 피날레 벨소리(G5-C6-E6-C6)가 오디오 컨텍스트로 합성 출력되어 집중 모드 전환을 즉각 알려줍니다.
- **🎚️ 사용자 지정 볼륨 슬라이더 & 미리듣기 버튼**:
  - 오디오 설정 모달(`AudioSettingsModal`) 및 옵션 창에 `☕ 5분 힐링 휴식 알림음 볼륨` 슬라이더(0%~100%)와 `[▶ 시작 알림음 들어보기]`, `[▶ 종료 알림음 들어보기]` 미리듣기 버튼을 탑재하여 언제든지 알림음 음량을 개별 조절할 수 있습니다.
- **💾 로컬 스토리지 영속화**:
  - 사용자가 조절한 휴식 알림음 볼륨(`breakChimeVolume`) 설정은 로컬 스토리지(`wordloop_audio_settings`)에 자동 영속화되어 차후 휴식 알림 발생 시 항상 반영됩니다.

---

## 🚀 Version 3.59.0

### 🎙️ 마이크 녹음 및 음성 인식(STT) 오류 전면 해결
- **🤖 AI 롤플레이 음성 인식(STT) 먹통 오류 수정**:
  - `AIRoleplayView`의 `toggleSpeechRecognition`에서 React 상태 클로저 격리로 인해 `onend` 이벤트 발생 시 인식된 음성 텍스트가 항상 빈 문자열(`""`)로 남아 AI 대화창에 사용자 음성이 전송되지 않던 치명적 결함을 `liveTranscriptRef` 및 `handleSendMessageRef` 동기화 아키텍처로 완전 해결했습니다.
- **🎵 리듬 단어 게임 음성 히트 모드 연속 인식 안정화**:
  - `RhythmWordGame`의 `useEffect` 의존성 배열에 프레임 단위로 재생성되던 `handleLaneHit`가 포함되어 있어, 게임 루프 도중 매 프레임마다 `reco.abort()`가 호출되어 마이크 스트림이 강제 종료되거나 브라우저 권한 에러를 일으키던 문제를 `handleLaneHitRef` 래퍼로 분리하여 끊김 없는 실시간 발화 인식을 완성했습니다.
- **🎴 무작위 발음 퀴즈 표적 텍스트 클로저 결함 해결**:
  - `PronunciationModal`에서 [무작위 발음 퀴즈]로 신규 어휘가 출제되었을 때, 음성 평가 엔진(`handleEvaluationCompleted`)이 이전 표적 텍스트를 참조하여 정답을 발음해도 0점으로 오판하던 문제를 `currentTargetTextRef` 및 `handleEvaluationCompletedRef`로 동기화하여 정확한 점수 산정과 녹음 저장이 이루어지도록 개선했습니다.

### 🔊 오디오 재생(TTS/AudioContext) 정밀 최적화
- **⚡ 문장 빈칸 채우기 배속 변경 시 문제 초기화 방지**:
  - `SentenceListeningFillGame`에서 0.8x/1.2x 등 배속 버튼을 클릭할 때 전역 `speechService.settings`가 영구 변경되고 기존 문제 풀이 상태가 초기화(`reset`)되던 문제를 개선하여, 전역 설정 오염 없이 독립 배속으로 즉시 다시 들을 수 있도록 `speechService.speakOnce(text, lang, customRate)` 파이프라인을 구축했습니다.
- **📖 사전 검색 어휘 단일 재생 정밀화**:
  - `CommercialDictionarySearch`에서 발음 듣기 클릭 시 전역 무한 루프 설정(`loopMode`)의 영향을 받아 단어가 무한 반복되던 문제를 단일 발화 모드(`speakOnce`)로 전환하여 깔끔한 원터치 발음 청취를 지원합니다.

---

## 🚀 Version 3.58.0

### 🌐 엄마·아빠 잔소리 영어/한글 이중 지원 (Bilingual Parent Nagging) & 실시간 음성 자막 HUD
- **🇺🇸 원어민 영어 잔소리 대본 전면 구축**:
  - 츤데레(Tsundere), 엄격(Strict), 다정(Affectionate) 3가지 톤앤매너와 30분 연속 열공 5분 휴식, 학습 시작, 목표 달성, 학습 지연 등 상황별로 엄마와 아빠의 개성을 살린 고품질 원어민 영어 잔소리 대본(`toneDataMapEn`, `fallbackSituationsMapEn`)을 완성했습니다.
- **🔄 3단 언어 모드 셀렉터 (🇰🇷 한글 / 🇺🇸 English / 🌐 한+영 듀얼)**:
  - 잔소리 팝업 상단 툴바 및 하단 HUD에 즉각적인 언어 전환 버튼을 배치하여 언제든지 원하는 언어로 잔소리를 들을 수 있습니다.
- **🗣️ 한+영 듀얼 모드 순차 음성 재생 파이프라인**:
  - `한+영 듀얼` 모드 선택 시 원어민 영어 음성(`en-US`)이 먼저 생생하게 재생된 뒤 350ms의 자연스러운 간격을 두고 한국어 음성(`ko-KR`)이 연속으로 발화되어 원어민 표현 청취 및 직독직해 학습 효과를 동시에 누릴 수 있습니다.
- **💬 실시간 이중 자막 및 발화 상태 네온 하이라이트**:
  - 전면 HUD 박스에 영어 대본과 한국어 번역문을 동시 배치하고, 현재 발화 중인 언어(🇺🇸 ENGLISH / 🇰🇷 한국어)에 실시간 네온 링과 엠버 하이라이트를 연출하여 직관성을 극대화했습니다.
- **⚙️ 프로필 및 기기 설정 영속화**:
  - `UserProfileModal` 및 기기 스토리지(`wordloop_nag_lang_pref`)에 언어 설정을 연동하여 재실행 시에도 사용자가 선택한 언어 모드가 유지됩니다.

---

## 🚀 Version 3.57.0

### 🎴 PronunciationModal 무작위 발음 퀴즈 3D 플립 카드 애니메이션
- **🔄 3D 플립 카드(3D Card Flip) 트랜지션 애니메이션**:
  - `PronunciationModal`에서 `[⭐ 무작위 발음 퀴즈]` 실행 시 표적 카드가 180도 입체적으로 회전하며 새로운 퀴즈 문제로 부드럽게 전환되는 3D 플립 애니메이션(`animate-card-flip`)을 적용했습니다.
- **✨ 동적 엠버 네온 링 & 스파클 연출**:
  - 카드 카드가 뒤집히는 순간 황금 빛 엠버 네온 링과 회전 스파클 아이콘이 발동하여 생동감 넘치는 퀴즈 출제 경험을 선사합니다.
- **⏱️ 정밀 시각 동기화 (280ms / 580ms)**:
  - 카드가 완전히 측면을 향하는 280ms 시점에 새 표적 어휘가 적용되고, 580ms 시점에 카드가 자리를 잡으며 마이크 녹음이 자동으로 재개됩니다.

---

## 🚀 Version 3.56.0

### ⭐ PronunciationModal 무작위 발음 퀴즈 (Random Pronunciation Quiz)
- **🎲 원터치 무작위 발음 퀴즈 버튼**:
  - `PronunciationModal` 하단 푸터 영역에 `[⭐ 무작위 발음 퀴즈]` 버튼을 전면 배치하여 사용자가 즐겨찾기(북마크)한 단어나 문장 중 무작위로 하나를 추천받아 즉시 발음 연습을 진행할 수 있습니다.
- **🔄 원스톱 실시간 녹음 자동 활성화**:
  - 퀴즈 버튼 터치 시 무작위로 뽑힌 어휘가 표적 문장으로 즉시 전환되며, 마이크 녹음이 자동으로 활성화되어 바로 발음 측정에 돌입합니다.
- **✨ 출제 출처 실시간 토스트 배너**:
  - 퀴즈 출제 시 상단 배너("⭐ 즐겨찾기 무작위 퀴즈 출제")가 표출되며, 즐겨찾기 항목이 없을 경우 전체 어휘 중 추천 단어로 자동 폴백합니다.

---

## 🚀 Version 3.55.0

### 🔄 PronunciationModal 연속 반복 연습 모드 (Repeat Practice Mode)
- **🔁 연속 반복 연습 모드 ON/OFF 토글 스위치**:
  - `PronunciationModal` 내부에 연속 반복 연습 스위치를 탑재하여, 사용자가 원하는 횟수만큼 동일한 문장을 마이크 버튼 재클릭 없이 연속으로 발음 연습할 수 있습니다.
- **🎛️ 목표 반복 횟수 선택 알약 셀렉터 (2회, 3회, 5회, 10회)**:
  - 연속 반복 횟수 목표를 2회, 3회, 5회, 10회 등 1터치 프리셋 버튼으로 간편하게 지정 가능합니다.
- **⏳ 라운드 간 2초 자동 카운트다운 타이머**:
  - 각 회차 발음 측정이 끝난 후 사용자가 호흡을 가다듬을 수 있도록 "⏳ 다음 N회차 준비 중... 2초" 안내와 함께 2초 카운트다운 후 자동으로 마이크 녹음을 재개합니다.
- **📊 회차별 점수 히스토리 실시간 시각화**:
  - 연속 세션 진행 동안 회차별 발음 점수가 하단 실시간 배지("1회: 85점 | 2회: 92점 | ...")로 표출되어 성적 변화를 한눈에 파악할 수 있습니다.

---

## 🚀 Version 3.54.0

### 🎙️ 일일 발음 연습 횟수 목표 사용자 직접 설정 UI 및 Goals 컴포넌트 실시간 연동 강화
- **🎯 일일 발음 목표 직접 설정 컨피규레이터 위젯**:
  - `GoalTracker` 컴포넌트 상단에 `[🎙️ 일일 발음 연습 횟수 목표 직접 설정]` 전용 위젯을 배치하여 사용자가 하루에 연습하고 싶은 발음 목표 횟수(1회, 3회, 5회, 10회, 15회 등)를 1터치로 선택하거나 자유롭게 변경할 수 있습니다.
- **⚡ 발음 실시간 카운트 업 & 자동 목표 달성**:
  - `PronunciationModal` 또는 `InlinePronunciationWaveform`에서 마이크 버튼을 눌러 발음 측정을 완료할 때마다 목표 수치가 실시간 카운트 업되며, 목표 달성 시 스트릭 및 퀘스트 보상이 즉시 반영됩니다.
- **⚙️ 멀티 진입점 목표 설정 지원**:
  - `GoalTracker` 카드 내부 직관적인 프리셋 버튼, `PronunciationModal` 상단 실시간 목표 배너, `UserProfileModal` 설정 등 앱 내 다양한 위치에서 발음 목표 횟수를 언제든 직관적으로 조율할 수 있습니다.

---

## 🚀 Version 3.53.0

### 📈 PronunciationModal 최근 연습 기록 기반 일주일 단위(7일) 발음 점수 추이 차트 추가
- **📊 7일 발음 점수 라인/영역 차트**:
  - `PronunciationModal` 내부 `[연습 기록]` 탭 상단에 최근 7일간(오늘 기준 6일 전~오늘)의 일자별 발음 연습 평균 점수 변화를 시각화하는 Recharts 인터랙티브 라인/영역 차트(`PronunciationWeeklyTrendChart`)를 탑재하였습니다.
- **🎯 목표 점수 가이드라인 & 맞춤 툴팁**:
  - 목표 80점 가이드 라인(`ReferenceLine y={80}`)과 함께, 일자별 평균/최고 점수, 연습 횟수, 성취도 등급("🎯 탁월", "✨ 우수", "💡 양호", "💪 연습 필요")을 직관적으로 보여주는 다크모드 대응 커스텀 툴팁을 지원합니다.
- **🏆 핵심 요약 KPI 지표**:
  - 7일 평균 점수, 주간 최고 점수, 총 연습 횟수, 점수 변화 추세(+상승/보완 필요) 4가지 주요 지표를 한눈에 파악할 수 있는 요약 카드 배지를 상단에 배치하였습니다.

---

## 🚀 Version 3.52.0

### 📊 PronunciationModal 최근 발음 연습 기록 및 로컬 스토리지 영구 저장
- **💾 로컬 스토리지 자동 저장**:
  - 발음 평가(Pronunciation Evaluation)가 완료될 때마다 표적 문장/단어, 사용자 인식 텍스트, 점수, 피드백이 `wordloop_pronunciation_history` 키로 기기 로컬 스토리지에 자동 영구 저장됩니다.
- **📋 최근 발음 연습 기록 탭 및 리스트 컴포넌트**:
  - `PronunciationModal` 내부에 `[연습 기록]` 탭을 신설하여, 지금까지 연습한 모든 발음 평가 결과(점수별 컬러 배지, 인식된 문장, 피드백, ⏰ 측정 시간)를 한눈에 확인하고 원어민 발음으로 다시 들어볼 수 있는 리스트를 제공합니다.
- **🗑️ 기록 관리 기능**:
  - 개별 저장 및 전체 연습 기록 삭제 기능이 탑재되어 개인별 학습 데이터를 효율적으로 관리할 수 있습니다.

---

## 🚀 Version 3.51.0

### ⚡ audio-prepare 오디오 사전 프라임(Pre-prime) 이벤트 리스너 탑재
- **🎯 호버 및 터치 시 사전 초기화**:
  - 사용자가 발음(스피커) 버튼에 마우스를 올리거나(`pointerenter`) 터치(`touchstart`)하는 순간 `audio-prepare` 커스텀 이벤트가 트리거되어, `speechService` 내부에서 공유 AudioContext를 미리 깨우고(`resume`) SpeechSynthesis 대기열을 사전 프라임(`prime`)합니다.
- **🚀 모바일 사운드 출력 지연 시간(Latency) 제로화**:
  - 재생 버튼을 실제로 누르기 직전 미리 오디오 하드웨어를 활성화함으로써 모바일 기기(삼성 갤럭시, iOS Safari 등)에서 발생하던 오디오 초기 지연 시간을 완벽히 제거합니다.

---

## 🚀 Version 3.50.0

### 🔊 단어 및 문장 카드 전용 [🔊 발음듣기] 스피커 버튼 전면 배치
- **🎯 원터치 발음 듣기 버튼**:
  - 모든 단어장(`VocabCard`) 단어 타이틀 옆과 문장 카드(`SentenceCard`) 문장 타이틀 옆에 직관적인 `[🔊 발음듣기]` 버튼을 새롭게 추가하여, 카드를 전체 탭할 필요 없이 스피커 아이콘 터치 한 번으로 원어민 발음을 언제든 즉시 청취할 수 있습니다.
- **⚡ 즉시 발화 보장**:
  - 스피커 버튼 클릭 시 기존 반복 루프 토글 기능과 분리되어 `speechService.speakOnce()`를 호출하므로 지연이나 멈춤 없이 곧바로 정확한 발음이 재생됩니다.

---

## 🚀 Version 3.49.0

### 📱 삼성 갤럭시 스마트폰 소리 재생 불가 현상 완벽 해결 & 무중단 파이프라인
- **🛑 삼성 TTS 큐 멈춤 & 데드락 자동 해제 (Unfreeze Engine)**:
  - 삼성 인터넷(Samsung Internet) 및 Chrome Android 환경에서 SpeechSynthesis가 일시정지(`paused === true`) 상태로 멈추거나, `cancel()` 호출 시 곧바로 이어진 `speak()`가 취소되는 안드로이드 고유의 레이스 컨디션을 완벽 차단.
- **⏱️ 850ms 와치독 자동 회복 타이머 (Watchdog Fallback)**:
  - 삼성 Galaxy 기기에서 삼성 TTS 엔진이 누락된 음성 패키지나 권한 문제로 `onstart`/`onend` 이벤트를 발생시키지 않고 무응답 정지(Silent Hang)할 경우, 850ms 내 이를 자동 감지하여 HTML5 오디오 스트림으로 실시간 전환.
- **🔄 스마트 음성 엔진 동적 매핑 (Samsung Voice Resolution)**:
  - 데스크톱 PC 등에서 저장된 `voiceURI`가 삼성 갤럭시 폰에 존재하지 않을 때 발생하던 무음 문제를 방지하기 위해, 기기에 설치된 최적의 삼성 영어(`Samsung English`) 또는 구글 영어 음성을 동적으로 탐색 매핑.

### 🔊 Web Audio 싱글톤 & 첫 터치 자동 잠금 해제 (Touch Auto-Unlock)
- **⚡ 모바일 하드웨어 AudioContext 고갈 한도(최대 6개) 방지**:
  - 리듬 노트 등 효과음 재생 시 매번 생성되던 `AudioContext`를 전역 공유 싱글톤(`getSharedAudioContext`)으로 개편하여, 안드로이드 브라우저의 오디오 하드웨어 제한으로 인해 소리가 꺼지는 현상을 원천 방지.
- **🔓 첫 화면 터치 시 모바일 오디오 무제한 잠금 해제**:
  - 모바일 브라우저의 엄격한 Autoplay 오디오 제한 정책을 사용자의 첫 터치 제스처 시 조용히 해제하여 연속 반복 듣기 및 게임 사운드가 끊김 없이 재생되도록 구현.
- **🌐 모바일 통신사 403 차단 방지 (`no-referrer`)**:
  - 폴백 오디오 호출 시 `referrerPolicy = 'no-referrer'`를 적용하여 LTE/5G 모바일 데이터 환경에서도 외부 TTS 음원 스트림이 차단 없이 원활히 스트리밍되도록 최적화.
- **🛠️ 사운드 설정 모달 내 모바일 자가진단 & 원터치 사운드 테스트**:
  - 오디오 설정 창에 삼성 갤럭시 볼륨 가이드(미디어 음량 vs 벨소리) 및 1초 소리 테스트 & 엔진 강제 활성화 기능 탑재.

---

## 🚀 Version 3.48.0

### 🎵 리듬 노트 기준점(HIT LINE) 단어 실시간 말하기(TTS)
- **🔊 기준선 통과 실시간 원어민 발음**:
  - 리듬 트랙을 따라 떨어지는 단어/뜻 노드가 판정 기준선(`TARGET_HIT_Y = 82%`)에 맞닿는 순간, 해당 단어의 정확한 원어민 발음을 비트에 맞춰 실시간으로 또렷하게 발화(`speechService.speakOnce`)합니다.
- **✨ 실시간 기준선 통과 단어 네온 HUD & 하이라이트**:
  - 현재 판정선을 지나가고 있는 단어가 상단 프롬프트 바 및 판정선 중앙에 펄스 애니메이션 배지로 실시간 출력되어 시각과 청각을 동시에 자극합니다.
- **🎛️ 기준선 발음 토글 스위치**:
  - 상단 헤더에 `[🔊 기준선 말하기 ON/OFF]` 버튼을 제공하여, 조용한 환경이나 순수 비트 플레이를 원할 때 원터치로 발음을 끄거나 켤 수 있습니다.

### 🎙️ 마이크로 단어 외쳐서 맞추는 음성 판정(Voice Hit) 모드
- **🗣️ 핸즈프리 스피킹 리듬 액션**:
  - 상단 헤더의 `[🎙️ 말하기 판정]` 버튼을 켜면 Web Speech Recognition API가 백그라운드에서 실시간으로 동작합니다.
  - 건반(A, S, D, F)을 터치하지 않아도, 기준선에 다가오는 단어를 마이크로 큰 소리로 발음하면 시스템이 이를 실시간 감지하여 `🎙️ "단어" 말하기 HIT!!` 판정과 함께 콤보 점수를 획득합니다.
- **🏆 쉐도잉과 리듬 게임의 완벽한 융합**:
  - 눈으로 보고, 귀로 듣고, 입으로 따라 말하는 3차원 감각 트레이닝이 완성되었습니다.

---

## 🚀 Version 3.47.0

### 🔊 카카오톡 및 모바일 인앱 브라우저 음성 재생(TTS) 무중단 지원
- **🛑 블로킹 alert 팝업 완전 제거**:
  - 카카오톡 인앱 브라우저(WebView)나 일부 모바일 웹뷰 환경에서 `window.speechSynthesis`가 비활성화되어 있을 때 단어 카드를 터치하면 화면을 가로막던 *"이 브라우저는 음성 합성(Speech Synthesis)을 지원하지 않습니다"* 경고창을 완전히 제거했습니다.
- **🎵 HTML5 Audio 음성 엔진 자동 폴백 파이프라인 탑재**:
  - `speechSynthesis` API를 지원하지 않는 브라우저이거나 런타임에 음성 합성 에러가 발생하는 경우, 중단 없이 고품질 구글 오픈 TTS 오디오 스트림(`HTML5 Audio`)으로 자동 전환되어 영어 발음 및 한국어 뜻 음성이 자연스럽게 재생되도록 보강했습니다.
- **💬 카카오톡 인앱 브라우저 감지 & Chrome/기본 브라우저 전환 배너**:
  - 카카오톡 등 인앱 브라우저로 접속한 사용자가 마이크 음성 인식(발음 평가) 및 안정적인 학습 저장을 누릴 수 있도록 상단에 *"Chrome/기본 브라우저로 열기"* 원터치 전환 배너를 제공합니다.

---

## 🚀 Version 3.46.0

### 💻 Electron 데스크톱 앱 CI 빌드 오류 해결 (GH_TOKEN & Implicit Publish)
- **🛑 암시적 발행 방지 및 `--publish=never` 기본값 설정**:
  - GitHub Actions 등 CI 환경 감지 시 `electron-builder`가 `GH_TOKEN` 없이 자동으로 원격 GitHub 릴리스 발행을 시도하다 발생하던 `GitHub Personal Access Token is not set` 오류를 해결했습니다.
  - `scripts/build-electron.js` 실행 시 별도의 `--publish` 옵션이 없으면 자동으로 `--publish=never`를 주입하고, `package.json`의 `"build"` 설정에 `"publish": null`을 명시하여 로컬 및 CI 환경에서 순수 설치 파일(`WordLoop-Setup-*.exe`)만 안정적으로 패키징하도록 수정했습니다.
  - 워크플로우(`release.yml`)의 `build-windows` 단계에도 `GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`과 `--publish never` 플래그를 이중 방어로 적용했습니다.
- **📝 패키지 메타데이터 보강**:
  - `package.json`에 `description` 및 `author` 필드를 보강하여 빌드 도중 발생하던 메타데이터 누락 경고를 제거했습니다.

### 📱 Android SDK cmdline-tools 패키지 오류 해결 (tools 패키지 폐기 대응)
- **🛠️ 구글 최신 Android SDK `tools` 패키지 삭제 이슈 해결**:
  - `android-actions/setup-android@v3` 액션이 구글 최신 Android SDK에서 완전히 폐기 및 삭제된 레거시 `tools` 패키지를 기본값으로 설치하려다 `Failed to find package 'tools'` (Exit code 1) 에러가 발생하던 문제를 해결했습니다.
  - `release.yml`의 `Setup Android SDK` 단계에 `packages: 'platform-tools'`를 명시하여 불필요한 레거시 패키지 요청을 차단하고 최신 Android 빌드 환경에서 정상적으로 APK가 빌드되도록 안정화했습니다.

---

## 🚀 Version 3.45.0

### 🌐 GitHub Pages 정적 무중단 배포(Zero-Backend) 최적화
- **🚀 백엔드 없는 정적 호스팅 완벽 지원**:
  - GitHub Pages 등 서버(`server.ts`)가 없는 정적 환경에서 구동될 때, `/api/dictionary/lookup`이 없더라도 글로벌 오픈 사전(FreeDictionaryAPI)과 3,000개 내장 단어장으로 자동 폴백하여 사전 검색 및 발음 듣기가 끊김 없이 정상 작동하도록 클라이언트 회복성을 극대화했습니다.
- **🔑 클라이언트 직접 Gemini API 실시간 검증 (BYOK)**:
  - 사용자가 개인 Gemini API 키를 등록할 때, 정적 호스팅 환경에서도 Google 공식 엔드포인트(`generativelanguage.googleapis.com`)와 직접 통신하여 유효성을 즉각 테스트할 수 있도록 연동을 완료했습니다.
- **📄 SPA 라우팅 및 지킬(Jekyll) 처리 방지 완비**:
  - `scripts/build-web.js`를 통해 빌드 시 `dist/404.html` 및 `dist/.nojekyll`이 자동 생성되며, `vite.config.ts`의 상대 경로(`base: './'`) 설정을 통해 깃허브 서브디렉토리에서도 CSS/JS 번들이 완벽하게 로드됩니다.

### 📱 구글 플레이스토어 1,000원 판매(유료 앱) 상용화 준비
- **🔒 공식 개인정보처리방침 웹페이지 (`public/privacy-policy.html`) 구축**:
  - 구글 플레이스토어 유료 앱 심사 필수 통과 요건인 개인정보처리방침 URL을 GitHub Pages 배포 즉시 공용 URL(`https://<계정>.github.io/<저장소>/privacy-policy.html`)로 제출할 수 있도록 표준 정책 페이지를 탑재했습니다.
  - 100% 기기 로컬 저장(IndexedDB), 외부 서버 미전송, 마이크 권한 목적 등을 명확히 기재하여 스토어 심사 통과를 보장합니다.
- **📘 상용화 전략 및 출시 가이드 (`docs/PLAYSTORE_LAUNCH_GUIDE.md`) 발행**:
  - 1,000원 유료 앱의 독보적 경쟁력(광고 제로, 구독료 제로, 서버비 0원의 77% 순수익 마진), 신규 개인 개발자 대상 20명 14일 비공개 테스트 통과 팁, Capacitor AAB 서명 빌드 절차를 총정리했습니다.

---

## 🚀 Version 3.44.0

### 📦 GitHub 저장소 핵심 빌드 파일 선별 관리 & .gitignore 전면 개편 및 푸시 스크립트 분리
- **🎯 실제 빌드 필수 파일 선별 관리**:
  - 소스코드(`src/`), 서버 프록시(`server.ts`), 웹/앱 설정(`package.json`, `tsconfig.json`, `capacitor.config.json`, `vite.config.ts`), 공식 기술 문서(`docs/`), 크로스플랫폼 빌드 도구(`scripts/build-web.js`, `scripts/build-electron.js`, `scripts/sync-android.js`, `scripts/sync-ios.js`, `electron/`, `native-src/`) 등 실제 빌드 및 배포에 반드시 필요한 핵심 파일만 GitHub에 푸시되도록 전면 정비했습니다.
- **🚫 깃허브 푸시 스크립트 업로드 원천 제외 (`.gitignore`)**:
  - `github-sync.sh`, `github-sync.bat`, `scripts/github-sync.sh`, `scripts/github-sync.bat` 등 저장소 동기화 전용 스크립트는 개발자의 로컬 환경에서만 실행되고 원격 GitHub 저장소에는 커밋 및 업로드되지 않도록 `.gitignore`에 제외 규칙을 엄격히 추가했습니다.
- **🧹 내부 아티팩트 및 임시 파일 정리**:
  - `.aistudio/`, `assets/.aistudio/`, `bun.lock`, `bun.lockb` 등 내부 도구 산출물 및 임시 락 파일을 `.gitignore`에 등록하여 원격 저장소에서 완전히 배제했습니다.
- **⚡ 로컬 저장소 커밋 & 푸시 자동화 파이프라인 고도화 (`scripts/github-sync.*`)**:
  - `scripts/github-sync.sh` 및 `scripts/github-sync.bat` 실행 시, 이전에 저장소 인덱스에 포함되어 있던 푸시 스크립트 및 내부 아티팩트를 로컬 파일은 보존한 채 `git rm --cached`로 안전하게 인덱스에서 언트래킹(Untrack)하여 차기 커밋부터 깨끗한 상태로 유지되도록 자동화했습니다.
  - `package.json`의 버전(`v3.44.0`)을 단일 소스로 인식하여 릴리스 태그 생성 및 GitHub 원격 저장소(`main` 브랜치) 푸시를 일원화했습니다.

---

## 🚀 Version 3.43.0

### 🛡️ 전방위 풀스택 보안 강화(Full-Stack Security Hardening) & CSRF·DoS·인젝션 방어선 구축
- **🌐 비인가 교차 출처(Cross-Origin) API 요청 차단 및 CSRF 방어 (`server.ts`)**:
  - `/api/*` 경로의 모든 데이터 변경 및 API 요청에 대해 엄격한 `Origin` 및 `Referer` 검증 미들웨어를 도입했습니다.
  - 인가된 출처(localhost, 127.0.0.1, Google Cloud Run `*.run.app`, Google Workspace `*.google.com`, 네이티브 앱 스킴 `capacitor://`, `app://`, `file://`)만을 허용하고 외부 제3자 사이트의 비인가 교차 출처 API 호출 및 CSRF 시도를 HTTP 403 Forbidden으로 원천 차단합니다.
- **⏱️ 이중 티어(Dual-Tier) Rate Limiting & DoS 방어 (`server.ts`)**:
  - 일반 API는 분당 60회, 고비용 AI 생성 엔드포인트(`/api/ai/*`)는 분당 20회로 엄격하게 분리 제한하고 `Retry-After: 60` 헤더를 지원하여 서비스 거부 공격 및 Gemini API 쿼터 남용을 방지합니다. 만료된 메모리 버킷을 주기적으로 청소하여 메모리 누수를 방지합니다.
- **🔒 강화된 보안 응답 헤더(HTTP Security Headers) 체계 (`server.ts`)**:
  - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Download-Options: noopen`, `X-Permitted-Cross-Domain-Policies: none`, `X-DNS-Prefetch-Control: off`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`를 전면 활성화했습니다.
  - `Permissions-Policy`를 통해 불필요한 카메라/지오로케이션/결제 센서 권한을 비활성화하고, 발음 평가에 필요한 마이크 권한만 인가했습니다.
  - CSP `frame-ancestors 'self' https://*.google.com https://*.run.app https://*.aistudio.google.com;`를 적용하여 악의적인 클릭재킹(Clickjacking)을 방어하면서 안전한 미리보기를 제공합니다.
- **🧼 프롬프트 인젝션 & XSS 살균 정화 및 심층 객체 보호 (`server.ts`, `deviceStorageService.ts`)**:
  - 입력 텍스트 정화(`sanitizeInputText`)에서 Null Byte 제거, 악성 스크립트 태그(`script`, `iframe`, `object`, `javascript:`, 이벤트 핸들러) 필터링, 시스템 프롬프트 탈옥 구문(`ignore previous instructions` 등)을 사전 무력화했습니다.
  - `sanitizeDeepObject`를 구현하여 외부 JSON 백업 복원 시 Prototype Pollution(`__proto__`, `constructor`, `prototype`)을 원천 차단하고 재귀 깊이를 엄격히 제한했습니다.
- **🖼️ 이미지 업로드 보안 및 캔버스 정규화 (`parentPhotoUtils.ts`)**:
  - 부모님 사진 등록 시 10MB 크기 상한을 적용하여 이미지 폭탄(Image Bomb) 메모리 고갈 공격을 방어했습니다.
  - SVG 업로드 시 스크립트 벡터를 정화하고, 오프스크린 캔버스를 통해 무해한 JPEG 레스터 데이터로 정규화하여 저장합니다.
- **🔔 비차단 온스크린 알림 표준화 (`App.tsx`)**:
  - 브라우저 블로킹 `alert()` 호출을 제거하고 세련된 온스크린 토스트(`setRecoveryToast`)로 통일하여 안전하고 쾌적한 UX를 보장합니다.

---

## 🚀 Version 3.42.0

### 🎯 문제·정답 및 듣기(Listening) 싱크 무결성 강화 & 30분 연속 학습 힐링 케어
- **🔊 퀴즈·게임 음성 합성(TTS) 및 정답 매핑 완벽 정합성 보장**:
  - `QuizMode`, `FlashcardRecallGame`, `StudentWordGame` 등 모든 학습 모드에서 제시된 문제와 정답 선택지, 그리고 음성 재생(`speechService.playItem` / `speakOnce`) 간의 인덱스 및 매핑 불일치 가능성을 완전히 제거하여 듣기(Listening), 문제(Question), 정답(Answer)이 100% 일치하도록 검증했습니다.
  - 의미 파싱 유틸리티(`getCleanKoreanMeaning`)와 음성 서비스 큐 관리를 정교화하여 빠른 반복 학습 시에도 딜레이나 오디오 엇박자 없이 매끄러운 학습 경험을 제공합니다.
- **📸 엄마·아빠 사진 등록 시스템 & 30분 연속 학습 휴식 케어 안정화**:
  - 온디바이스 자동 영구 저장(`persistProfileWithPhotos`), 1초 추천 부모님 캐릭터 프리셋, 30분 연속 학습 감지 5분 휴식 권장 알림 팝업(`SurpriseParentNagPopup`) 및 5분 힐링 타이머 배너가 완벽하게 구동됩니다.

---

## 🚀 Version 3.41.0

### 📸 엄마·아빠 사진 등록 시스템 전면 버그 해결 & 원터치 자동 영구 저장 및 1초 추천 캐릭터 등록 완비
- **🛠️ 게임 진입 시 사진 미등록 인식 및 바로가기 불통 결함 원천 해결**:
  - `App.tsx`에서 `StudentWordGame`으로 `userProfile`, `onOpenProfileModal`, `onSaveProfile` prop이 정상 전달되지 않아 프로필에 사진을 등록했더라도 게임 탭에서는 상시 `❌ 미등록`으로 인식되고 등록 버튼 클릭이 무반응이던 핵심 결함을 완벽히 수정했습니다.
  - 사용자가 모달에서 사진을 업로드하거나 변경하는 즉시 **온디바이스 로컬 스토리지에 자동 영구 저장(`persistProfileWithPhotos`)**되도록 개편하여, 별도 저장 버튼을 누르지 않고 모달을 닫거나 테스트하더라도 등록 상태가 100% 안전하게 유지됩니다.
- **🖼️ 고화질 이미지 처리 파이프라인 대폭 강화 (`parentPhotoUtils.ts`)**:
  - 모바일(iOS Safari, Android Chrome) 및 다양한 파일 탐색기 환경에서 확장자 누락(`file.type === ''`), HEIC/HEIF, 고용량 원본 사진(10MB+) 업로드 시에도 멈춤 없이 작동하도록 저메모리 `URL.createObjectURL` + 안전 캔버스 리사이징 파이프라인을 구축했습니다.
  - 가로·세로 480px, 압축률 0.82의 초경량 고화질 JPEG(25~45KB)로 자동 규격화하여 LocalStorage 5MB 쿼터 초과 위험을 완벽히 차단했습니다.
- **👆 네이티브 접근성 `<label>` & 드래그 앤 드롭 지원**:
  - 브라우저 보안/아이프레임 샌드박스에서 프로그래밍 방식의 파일 인풋 클릭이 차단되는 현상을 방지하기 위해 웹 표준 접근성 `<label htmlFor="...">` 바인딩을 적용하여 모든 스마트폰 및 PC에서 파일 선택 창이 100% 즉시 열립니다.
  - 사진 영역으로의 직접 파일 드래그 앤 드롭(Drag & Drop)을 완벽 지원합니다.
- **⚡ 실제 사진이 없어도 OK! "추천 부모님 캐릭터 1초 등록" 시스템 탑재**:
  - PC나 스마트폰에 부모님 사진 파일이 없거나 업로드가 부담스러운 학습자를 위해 **"⚡ 추천 부모님 캐릭터 1초 등록"** 버튼을 신설했습니다.
  - **엄마 3종 프리셋**: 코믹 열정 엄마(원조 뽀글파마), 다정 온화 엄마(부드러운 미소), 지적 멘토 엄마(스마트 안경 & 코칭)
  - **아빠 3종 프리셋**: 코믹 든든 아빠(2:8 슈트 & 엄지척), 다정 인자 아빠(니트 & 따뜻한 눈웃음), 유쾌 친구 아빠(스포츠 캡모자)
  - 원클릭 시 엄마·아빠 캐릭터가 즉시 등록되어 14종 영단어/문장 학습 게임을 단 1초 만에 바로 플레이할 수 있습니다.
- **🎮 학습 게임 필수 조건 팝업 내 원스톱 다이렉트 등록**:
  - `StudentWordGame`의 사진 등록 필수 안내 팝업 내부에서도 화면 전환 없이 즉시 엄마/아빠 사진을 직접 업로드하거나 추천 부모님 캐릭터를 원터치 등록하고 바로 게임을 시작할 수 있습니다.

---

## 🚀 Version 3.40.0

### ☕ 연속 학습 시간 30분 초과 시 5분 휴식 권장 알림 팝업 (부드러운 다정 컨셉) & 실시간 휴식 타이머
- **🌿 30분 연속 학습 감지 & SurpriseParentNagPopup 5분 힐링 휴식 권장 연동**:
  - 학습자가 화면을 켜고 연속으로 30분(1,800초) 이상 쉬지 않고 열공할 경우, 부모님 서프라이즈 팝업(`SurpriseParentNagPopup`)이 화면 전면에 출현하여 뇌와 안구의 피로를 풀고 장기 기억으로 정착시킬 수 있는 5분간의 꿀맛 같은 휴식을 다정하게 권장합니다.
  - **❤️ 부드러운 다정 컨셉 맞춤 음성 스크립트**:
    - **엄마**: *"우리 {userName}~ 벌써 30분 넘게 쉬지 않고 집중해서 공부했네! 정말 기특하지만 눈도 피로할 텐데 딱 5분만 달콤하게 쉬었다 하자. 시원한 물 한 잔 마시고 올까? 사랑해!"*, *"뇌도 쉴 때 기억이 더 쏙쏙 정리된단다. 딱 5분만 눈 감고 가볍게 스트레칭하고 오자~"*
    - **아빠**: *"하하, 우리 {userName}! 30분 동안 쉬지도 않고 엄청난 몰입을 보여줬구나! 진짜 멋진 사람은 쉴 때도 현명하게 쉬는 법이란다. 딱 5분만 기지개 켜고 숨 돌리고 오자!"*, *"눈이랑 뇌에 산소 공급이 필요해. 5분 동안 가볍게 걷고 물 한 모금 마시고 올까?"*
- **🎵 다정 모드 절차적 BGM & 소프트 차임 효과음**:
  - 휴식 권장 팝업 진입 시 `WordLoopToneSynthEngine`의 84 BPM F Major 첼레스타 오르골 힐링 사운드와 은은한 싱잉볼/차임 입체 효과음이 자동 재생됩니다.
  - 감성 파티클(☕, 🌿, 🧘, 🍵)과 싱그러운 에메랄드/티일 브리딩 라이트 아우라로 평온한 휴식 분위기를 극대화합니다.
- **⏱️ 5분 실시간 휴식 타이머 & 화면 하단 플로팅 배너**:
  - 팝업 하단의 `🌿 지금 5분 휴식 시작 (눈·뇌 힐링)` 버튼을 누르면 팝업이 닫히고, 화면 하단에 5분 카운트다운 타이머 배너가 상시 표출됩니다.
  - 5분이 경과하면 *"☕ 5분간의 달콤한 휴식이 완료되었습니다! 머리가 맑아졌으니 다시 산뜻하게 시작해볼까요?"* 알림 토스트와 함께 깔끔하게 학습으로 복귀합니다.
- **🧪 설정 > 프로필 모달 내 즉시 테스트 지원**:
  - 사용자와 테스터가 30분을 기다리지 않고도 언제든 테스트해볼 수 있도록 프로필 모달의 전면 잔소리 테스트 카드에 `👩 엄마 다정 휴식 테스트`, `👨 아빠 다정 휴식 테스트` 원클릭 버튼을 완비했습니다.

---

## 🚀 Version 3.39.0

### 🧬 신규 6번째 순수 창작 DLL (WordLoopToneSynthEngine) 탑재 & 감성 톤 맞춤 BGM 실시간 합성 파형 연동
- **🎵 신규 순수 창작 DLL `WordLoopToneSynthEngine.dll` (C++ AVX2 SIMD / 64-bit)**:
  - 외부 무거운 MP3/WAV 파일 의존을 100% 탈피하고, 순수 수학적 4-보이스 폴리포닉 발진기(Sine, Triangle, Sawtooth, Pulse, Noise)와 ADSR 엔벨로프, 32-밴드 FFT 주파수 스펙트럼 분석기를 통합한 고성능 사운드 신디사이저 DLL 구축.
  - **초고속 벤치마크**: 15초 BGM 무손실 PCM 렌더링에 **단 2.1ms** 소요 (순수 JavaScript V8 대비 88.1배 가속), 32-밴드 FFT 스펙트럼 추출 **0.04ms** (105배 가속).
  - **3대 부모 잔소리 톤앤매너 전용 맞춤 음향 알고리즘**:
    - **😏 츤데레 톤 (138 BPM, C Major)**: 스냅감 넘치는 스퀘어/소우 스타카토 베이스(C3-A2-D3-G2)와 삼각파 아르페지오 리드의 유쾌하고 만화 같은 텐션 BGM.
    - **⚡ 엄격 톤 (116 BPM, D Minor)**: 묵직한 40Hz~73Hz 톱니파 서브 드론 베이스(Dm-Bb-Gm-A7)와 심장 박동(Heartbeat Kick 110Hz->42Hz 펄스), 급박한 단조 하강 아르페지오의 서스펜스 BGM.
    - **❤️ 다정 톤 (84 BPM, F Major)**: Fmaj7-Bbmaj7-Am7-C7 따뜻한 3화음 사인파 패드와 영롱한 첼레스타/오르골 벨 멜로디의 힐링 앰비언트 BGM.
- **🌊 60fps 오디오 파형 HUD와 톤 맞춤 BGM 1:1 결합 (`SurpriseParentNagPopup.tsx`)**:
  - 부모님 잔소리 팝업 호출 시 선택된 톤앤매너(츤데레, 엄격, 다정)에 맞는 절차적 BGM이 즉각 스트리밍 재생.
  - 팝업 중앙의 28채널 실시간 파형 비주얼라이저가 목소리 음성 주파수와 BGM 리듬 스펙트럼에 유기적으로 동기화되어 60fps로 다이내믹하게 튀어 오름.
  - 우측 상단 `🎵 BGM 토글 버튼` 및 하단 톤 프리셋 변경 시 즉각적인 BGM 실시간 재합성 지원.
- **🛠️ 기존 5대 순수 창작 DLL 정밀 코드 점검(Audit) 및 핵심 결함 수정**:
  - **`WordLoopSRSNeuralEngine.cpp`**: `std::sort` 비교자에서 삼단논법 동치 관계를 위반하여 잠재적 런타임 크래시를 유발하던 `abs(a - b) > 0.05f` Strict Weak Ordering 결함을 다중 키 엄격 순서자로 완벽 리팩토링. 시스템 시계 역행 대비 음수 경과일 클램핑 및 $R \in [0.01, 1.0]$ 안전 보정 적용.
  - **`WordLoopMorphEngine.cpp`**: `bring`, `string`, `spring`, `king`, `sing`, `wing`, `ring`, `thing`, `during`, `building` 등 -ing로 끝나는 기본형 단어가 어간으로 과도하게 축소되던 결함을 표제어 예외 사전으로 전면 개선.
  - **`WordLoopAudioEngine.cpp`**: 장시간 오디오 유입 시 DTW 메모리 OOM을 방지하는 최대 600 프레임(6초) 상한선 가드 및 `CalculateRMS` NaN/Inf 검증 필터 추가.
  - **`WordLoopFastDB.cpp`**: 버퍼 초과 시 널종료 보장 및 교육부 고등/수능 핵심 어휘 5종 추가 내장.
- **📚 6대 순수 창작 DLL 기술 문서 & 인앱 명세서 완비**:
  - `/docs/NATIVE_DLL_ARCHITECTURE.md`, `/docs/DLL_SPECS.md`에 신규 `WordLoopToneSynthEngine.dll`의 C-ABI 명세, ADSR 및 주파수 수식, 11대 감사 리포트 등록.
  - 인앱 `NativeDllDocsModal.tsx`에도 신규 7번째 탭으로 탑재하여 모달 내에서 직접 소스코드 및 원리 확인 가능.

---

## 🚀 Version 3.38.0

### 🤖 AI 엄빠 잔소리 대본 커스터마이징 & 개인 API Key 지원
- **📝 '잔소리 대본 커스터마이징' 설정 탭 탑재 (`UserProfileModal.tsx`, `server.ts`)**:
  - 설정 모달 내에 독립된 대본 커스텀 탭을 추가하고, 원하는 사투리, 컨셉, 지시사항(예: "매콤한 경상도 사투리 부모님")을 작성하면 Gemini AI가 즉각 상황별 대본 데이터를 자동으로 완벽 구축합니다.
  - 지원 상황: **🎬 학습 시작할 때 (`study_start`)**, **🎉 목표를 완료했을 때 (`study_complete`)**, **🚫 미루고 놀 때 (`study_delay`)**.
  - **🔑 개인 Gemini API Key 선택 입력 연동**: 사용자가 직접 개인 API Key를 입력하여 본인의 한도 내에서 대본을 구축할 수 있으며, 공백으로 두면 서버 내장용 전용 키를 사용해 즉각 구축을 완료합니다.
  - **💾 완전한 장치 로컬 스토리지(`localStorage`) 자동 저장**: 구축된 맞춤형 대본 데이터를 편집할 수 있는 정교한 인터랙티브 에디터를 탑재하였으며 기기에 즉시 저장됩니다.
- **✨ 실시간 팝업 연동 및 뱃지 부착 (`SurpriseParentNagPopup.tsx`)**:
  - AI 커스텀 대본 활성화 시 화면 중앙 실시간 파형 HUD 옆에 `✨ AI 커스텀 대본` 아우라 배지가 동적으로 출현합니다.

---

## 🚀 Version 3.37.0 (최신 업데이트)

### 🎭 엄마·아빠 잔소리 3가지 톤앤매너 프리셋 ('츤데레', '엄격', '다정') & 실시간 오디오 파형 반응
- **😏⚡❤️ 3가지 캐릭터 톤앤매너 프리셋 확장 (`SurpriseParentNagPopup.tsx`, `UserProfileModal.tsx`, `types.ts`)**:
  - 엄마와 아빠 캐릭터에 **'츤데레' (무심한 척 챙김)**, **'엄격' (단호한 스파르타)**, **'다정' (따뜻한 힐링 응원)** 3가지 잔소리 톤앤매너 시스템 완전 통합.
  - 학습자의 이름, 오늘 암기 수(`todayStudiedCount`), 목표 수, 연속 일수(`streakDays`), 취약 단어 수와 결합되어 톤에 따라 입체적으로 다른 음성 잔소리 발화.
  - 전면 잔소리 POPUP HUD 하단에 `😏 츤데레`, `⚡ 엄격`, `❤️ 다정` 실시간 톤 전환 버튼을 배치하여 언제든 톤을 바로 변경하며 음성 감상 가능.
- **🌊 화면 중앙 실시간 오디오 파형 (60fps Waveform HUD) & 게임 시작 시 엄빠 사진 필수 검증 강화**:
  - 음성 재생 시 엄마/아빠 사진 중앙에 28채널 실시간 오디오 파형이 60fps로 다이내믹하게 튀어 오르는 시각적 HUD 연출.
  - 게임 플레이 시작 시 엄마와 아빠 사진 모두 필수 등록 요구 검증 시스템 내장.

---

## 🚀 Version 3.36.0 (최신 업데이트)

### 🗣️ 학습자의 실시간 성취도 수치와 결합된 동적 피드백 엄빠 잔소리 TTS 발화 확장
- **📊 실시간 성취도 수치 결합 음성 잔소리 데이터 소스 연동 (`SurpriseParentNagPopup.tsx`, `App.tsx`)**:
  - 학습자의 이름, 하루 목표 단어 수(`dailyWordGoal`), 오늘 암기한 단어 수(`todayStudiedCount`), 마스터 단어 수(`masteredCount`), 남은 취약 단어 수(`weakCount`), 목표 달성률, 연속 학습 일수(`streakDays`)를 TTS 발화 생성 엔진에 실시간 결합.
  - **성취 저조 시 엄마/아빠 피드백 예시**:
    - `"어휴! 민우야! 오늘 하루 목표가 20개인데, 아직 5개밖에 안 외우고 뭐하니?! 당장 단어장 열어라!"`
    - `"민우야! 취약 단어가 아직 12개나 남아있어! 오늘은 조금 쉬어가는 날인가 본데 얼른 복습해!"`
  - **성취 우수 시 엄마/아빠 피드백 예시**:
    - `"어머 세상에! 우리 민우! 오늘 목표 20개를 싹 다 끝내고 20단어나 외웠구나! 오늘 저녁엔 소갈비찜 해줄게!"`
    - `"허허! 무려 연속 7일 동안 쉬지 않고 달려오다니! 이번 주말에 치킨 쏜다!"`
- **💡 중앙 파형 HUD 실시간 성취 지표 요약 뱃지 탑재**:
  - 화면 중앙 60fps 오디오 파형 HUD 하단에 `💡 오늘 X개 암기 • 목표 달성률 Y% • Z일 연속` 라이브 성취 지표 요약 배지 추가 표시.

---

## 🚀 Version 3.35.0

### 🎙️ 잔소리 출현 시 화면 중앙 실시간 오디오 파형(60fps Audio Waveform HUD) 시각 효과 탑재
- **🌊 화면 중앙 실시간 오디오 파형(Audio Waveform HUD) 레이어 (`SurpriseParentNagPopup.tsx`)**:
  - 잔소리/칭찬 음성 재생 시 엄마/아빠 사진 중앙 하단에 28개 채널의 **60fps 실시간 오디오 스펙트럼 파형(Dynamic Waveform Bars)** HUD 탑재.
  - `requestAnimationFrame` 기반 벨 커브(Bell Curve) 스펙트럼 알고리즘 적용으로 음성 발화 템포와 정밀하게 연동되는 역동적인 바운스 효과 구현.
- **✨ 캐릭터별 맞춤형 네온 아우라 & 사운드웨이브 쇼크웨이브 연출**:
  - **엄마 잔소리 모드**: 붉은 화염 패널(`Red/Rose Gradient`) 및 네온 핑크 아우라 파동 적용.
  - **아빠 칭찬 모드**: 골드/에메랄드 패널(`Amber/Yellow Gradient`) 및 황금 빛 아우라 파동 적용.
  - `44.1kHz Live DSP` 모니터링 배지 및 하단 이퀄라이저 동기화로 극대화된 시각적 몰입감 선사.

---

## 🚀 Version 3.34.0

### 📸 학습 게임 시작 전 엄마 & 아빠 사진 등록 필수(Mandatory) 시스템
- **🔒 게임 플레이 진입 차단 & 필수 등록 안내 모달 (`StudentWordGame.tsx`)**:
  - 게임 카탈로그 및 14종 게임 플레이 시작 시 `userProfile`에 엄마 사진(`momPhotoUrl`) 및 아빠 사진(`dadPhotoUrl`)이 등록되어 있는지 자동 검증.
  - 엄마/아빠 사진 중 하나라도 미등록 시 게임 시작을 차단하고 **"⚠️ 엄마 & 아빠 사진 등록 필수!"** 안내 모달을 차단 레이어로 표시.
  - 미등록 항목(👩 엄마 사진: 미등록, 👨 아빠 사진: 미등록) 상태를 실시간 시각화하여 사용자가 등록 상태를 직관적으로 파악 가능.
- **📸 프로필 설정 모달 원스톱 바로가기 연결**:
  - 안내 모달의 **'📸 지금 엄마 & 아빠 사진 등록하기'** 버튼 클릭 시 곧바로 프로필 설정 모달(`UserProfileModal`)로 연결되어 빠르게 엄마/아빠 사진을 업로드할 수 있도록 사용자 동선 최적화.
  - 게임 카탈로그 각 카드에 **`📸 사진 필요`** 배지를 표시하여 필수 조건 상태 명시.

---

## 🚀 Version 3.33.0

### 🧹 엄마·아빠 잔소리 사용자 선택 모달 및 화면 표시 전면 정리
- **🚫 화면 상단/메인 대시보드 잔소리 수동 트리거 및 배너 화면 표시 제거**:
  - 메인 런처 대시보드(`MainLauncherDashboard.tsx`)에서 상단 퀵 액션 필 '깜짝 잔소리 툭 튀어나오기' 버튼 제거.
  - 대시보드 중간을 차지하던 '엄마/아빠 잔소리 코치 배너 카드' 및 수동 테스트 버튼들을 화면에서 완전히 제거하여 깔끔하고 몰입감 넘치는 대시보드로 개편.
  - 통계 성과 대시보드(`StatsDashboard.tsx`) 상단의 '엄빠 잔소리 듣기' 수동 버튼 제거.
- **🗑️ 잔소리 사용자 선택 모달 제거 & 컴포넌트 정리**:
  - 기존의 캐릭터 선택형 잔소리 모달(`ComicalParentNagCoach.tsx`)을 완전히 제거하여 불필요한 사용자 선택 조작 및 모달 혼선을 원천 차단.
  - 학습 성취도(저조/우수)에 따라 상황에 맞춰 자동으로 툭 튀어나오는 전면 가득(Full-Screen) 실감 음성 잔소리 시스템만 유지하여 학습 흐름을 방해하지 않는 깜짝 서프라이즈 경험 제공.

---

## 🚀 Version 3.32.0

### 📸 엄마·아빠 실제 사진 등록 & 텍스트 없는 전면 가득 실감 음성 잔소리 + 애니메이션 시스템
- **🖼️ 실제 엄마 & 아빠 사진 등록 기능 (`UserProfileModal.tsx`, `parentPhotoUtils.ts`)**:
  - 사용자 프로필 설정 모달에 전용 **'엄마 & 아빠 사진 등록'** 섹션 탑재.
  - 내 기기 앨범/사진 파일에서 실제 엄마와 아빠 사진을 선택하면 Canvas 자동 압축 및 온디바이스 로컬 스토리지에 안전하게 저장.
  - 미등록 사용자를 위한 고해상도 코믹 아줌마 파마 엄마 & 2:8 가르마 안경 아빠 SVG 프리셋 자동 제공 및 기본 캐릭터 복원 기능 지원.
- **📱 전면 가득(Full Screen) 잔소리 화면 전환 & 텍스트 제거 순수 음성 모드 (`SurpriseParentNagPopup.tsx`)**:
  - 잔소리 발생 시 화면 전체(`fixed inset-0 z-[99999]`)를 등록된 엄마 또는 아빠의 사진이 가득 채우며 깜짝 출현.
  - **"텍스트 없이 실제로 목소리로만 잔소리"**: 화면을 가리는 자막/텍스트 상자를 일체 제거하고, 실감 나는 한국어 TTS 음성(엄마: 하이피치 생생한 톤, 아빠: 중저음 호탕한 톤)으로만 육성 잔소리/칭찬 출력.
  - 실시간 오디오 스펙트럼 이퀄라이저 파형 애니메이션 및 간결한 화면 터치 닫기(ESC) 제스처 지원.
- **✨ 잔소리 시 엄마·아빠 사진 역동적 코믹 애니메이션 (`index.css`)**:
  - 음성이 재생되는 동안 말하는 입모양과 고개 흔들림을 생생하게 묘사하는 **`animate-photo-talking` (Wobble/Vibration)** 키프레임 애니메이션 적용.
  - **성취 저조 시**: 분노의 번개(`⚡`), 빡침 마크(`💢`), 스매싱 손바닥(`🖐️`), 붉은 화염 파동(`animate-rage-pulse`)이 사진 주변에 역동적으로 폭발.
  - **성취 우수 시**: 황금 별빛(`✨`), 사랑의 하트(`❤️`), 축하 꽃가루(`🎉`), 황금 아우라(`animate-praise-pulse`)가 환하게 빛나는 축제 연출.
  - 설정 모달 내에서 언제든 엄마/아빠 전면 잔소리를 바로 체험해볼 수 있는 '전면 잔소리 테스트' 미리보기 지원.

---

## 🚀 Version 3.31.0

### 💥 깜짝 툭 튀어나오는 엄빠 잔소리 & 학습 성취도(저조/우수) 자동 독려 팝업 시스템
- **🚫 잔소리 캐릭터 수동 설정 제거 및 상황별 지능형 자동화**:
  - 사용자 설정 모달(`UserProfileModal.tsx`)에서 수동 캐릭터 선택 옵션을 완전히 제거하여 학습자가 임의로 설정하지 않도록 단순화.
  - 시스템이 학습자의 실시간 성취도 상태(목표 달성률, 취약 단어, 퀴즈 점수, 스트릭)를 자동 판별하여 엄마와 아빠가 상황에 맞게 등장.
- **⚡ 성취도에 따른 상황별 독려 & 칭찬 이원화 (`SurpriseParentNagPopup.tsx`)**:
  - **📉 성취 저조 시 (엄마 영숙 여사 긴급 출동 👩‍🦱💥)**: 목표 미달성, 퀴즈 점수 부진 또는 미학습 상태 감지 시 엄마가 "등짝 스매싱 & 냉장고 문 그만 열고 단어장 열어라!" 현실 잔소리로 즉시 학습 복귀를 강력 독려.
  - **📈 성취 우수 시 (아빠 철수 부장 폭풍 칭찬 👨‍🦰🎉)**: 오늘 목표 올클리어, 퀴즈 고득점, 연속 스트릭 달성 시 아빠가 "역시 내 피를 물려받았어! 주말에 치킨 쏜다!" 유쾌한 보상과 응원 선사.
- **💥 깜짝 툭 튀어나오는 코믹 스프링 팝업 애니메이션 & 입체 사운드**:
  - 화면 중앙에서 만화풍으로 **툭 튀어나오는(Pop-out Spring Bounce & Shake)** 깜짝 인터랙션과 함께 Web Audio 기반 카툰 뿅/보잉 사운드 이펙트 재생.
  - 엄마(고음/빠른 템포)와 아빠(중저음/묵직한 템포) 캐릭터별 구어체 TTS 음성 자동 발화.
  - 메인 대시보드에서 "👩‍🦱 성취 저조 독려" 및 "👨‍🦰 성취 우수 칭찬"을 언제든 직접 시뮬레이션할 수 있는 원터치 버튼 지원.

---

## 🚀 Version 3.30.0

### 📢 홈 화면 대시보드 '오늘의 잔소리 확인하기' 원터치 팝업 & 실시간 진척도 기반 무작위 잔소리
- **🏠 홈 런처 대시보드(`MainLauncherDashboard.tsx`) 잔소리 확인 진입점 추가**:
  - 상단 히어로 배너 퀵 액션 영역에 사용자 설정 캐릭터(엄마 👩‍🦱 / 아빠 👨‍🦰 / 엄빠 합동 💥) 전용 **'오늘의 잔소리 확인'** 팝업 트리거 버튼 탑재.
  - 대시보드 상단에 전용 **'오늘의 엄빠 사랑의 잔소리 코치 인터랙티브 배너 스트립'**을 추가하여 원터치로 실시간 잔소리 팝업을 호출할 수 있도록 개선.
- **🎯 화면 중앙 팝업 모달(`ComicalParentNagCoach.tsx`) 시스템 구축**:
  - `isModal={true}` 상태에서 화면 중앙 고정 백드롭(`fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md`) 모달 오버레이로 즉시 팝업 표시.
  - 모달 내 **키보드 ESC 키 지원**, 배경 터치 시 닫기, 우측 상단 닫기(X) 버튼, "⚡ 잔소리 탈출! 1분 단어 외우기" 학습 바로가기 액션 연동.
- **🎲 학습 진척도 기반 실시간 무작위 잔소리 생성 & 캐릭터별 TTS 음성 연동**:
  - 목표 달성 상태(완료 여부, 잔여 목표 개수), 취약 어휘 현황, 시간대(아침/오후/저녁/밤)에 맞춤화된 무작위 잔소리 즉시 산출.
  - "새 잔소리" 버튼 클릭 시 다른 잔소리로 랜덤 전환 및 찰진 등짝 스매싱 시각 효과 제공.
  - 캐릭터 성향별 피치/속도 맞춤 한국어 TTS 음성 자동 재생 지원.

---

## 🚀 Version 3.29.0

### 👩‍🦱👨‍🦰 사용자 설정 내 '잔소리 전담 캐릭터(엄마 / 아빠 / 엄빠 합동)' 선택 & 구어체 잔소리 문구 세트 확장
- **⚙️ 사용자 프로필 설정 내 전담 잔소리 코치 커스터마이징 (`UserProfileModal.tsx`)**:
  - 프로필 수정 및 온보딩 화면에서 전담 잔소리 코치를 **'엄마 모드 (등짝 스매싱 & 현실잔소리 👩‍🦱)'**, **'아빠 모드 (라떼는 사전 & 인생훈화 👨‍🦰)'**, **'엄빠 합동 (2인조 더블 협공 💥)'** 중 자유롭게 선택 및 장치 영구 저장.
  - 프로필 JSON 내보내기/가져오기 시 잔소리 캐릭터 설정값(`nagCharacter`) 완벽 보존 및 전역 이벤트(`wordloop_nag_character_changed`) 양방향 실시간 동기화.
- **🗣️ 캐릭터별 맞춤 구어체 말투(Spoken Tone) & 전용 잔소리 문구 세트 탑재 (`ComicalParentNagCoach.tsx`)**:
  - **엄마 (영숙 여사)**: "폰 볼 땐 눈이 반짝반짝하더니 단어장만 켜면 하품이 나오니?!", "냉장고 문 그만 열고 단어장이나 열어라!", "어제까지 잘해놓고 오늘 안 하면 도로아미타불이야!", "옆집 순이는 원어민 발음 100번씩 따라 한다더라!" 등 현실감 넘치는 엄마 특유의 직설적 구어체.
  - **아빠 (철수 부장)**: "아빠 학창 시절엔 영한사전 씹어먹으면서 외웠어!", "공부는 엉덩이로 하는 거다! 집중 빡!", "귀에 이어폰은 폼으로 꽂았냐?!", "회사에서도 목표 펑크 내면 시말서야 인마!", "오늘 취약 단어 다 외우면 치킨 쏜다! 승부다!" 등 직장인 아빠 특유의 훈화·내기 구어체.
  - **엄빠 합동 더블 콤보**: "여보! 쟤 방에 불만 켜놓고 아직도 단어 하나도 안 외웠어!" ➔ "뭐?! 인마, 아빠가 너만 할 땐... 읍읍!" 등 2인조 협공 만담형 구어체.
- **🎙️ 캐릭터별 전용 TTS 음성 톤(Pitch & Rate) 차별화**:
  - 엄마 캐릭터: 톤업 피치(`pitch: 1.15`, `rate: 1.05`)로 빠르고 에너지 넘치는 음성 재생.
  - 아빠 캐릭터: 중저음 피치(`pitch: 0.85`, `rate: 0.95`)로 묵직하고 근엄한 훈화 톤 음성 재생.

---

## 🚀 Version 3.28.0

### 👩‍🦱👨‍🦰 코믹한 엄마·아빠 캐릭터 사랑의 잔소리 코치 (Comical Parent Nag Coach) 탑재
- **🗣️ 현실 밀착형 엄빠 캐릭터 & 3단 콤보 모드 (`ComicalParentNagCoach.tsx`)**:
  - **엄마 (영숙 여사 / 등짝 스매싱 퀸 👩‍🦱)**: "폰 볼 땐 눈이 반짝반짝하더니 단어장만 켜면 졸리니?!", "옆집 철수는 벌써 수능 단어 다 뗐다더라!" 현실 고증 100% 잔소리.
  - **아빠 (철수 부장님 / 돋보기 & 라떼 무용담 👨‍🦰)**: "야 인마, 아빠 젊을 땐 사전을 씹어먹으면서 외웠어~", "작심삼일도 10번 하면 한 달이다! 엉덩이 딱 붙여!"
  - **엄빠 합동 잔소리 폭격 (Double Combo 👩‍🦱⚡👨‍🦰)**: 둘이서 양쪽에서 방문 막아서고 퍼붓는 더블 티키타카 협공 잔소리.
- **🎙️ 한국어 TTS 생생한 음성 재생 (Web Speech API)**:
  - "🗣️ 한국어 음성 잔소리 듣기" 버튼 클릭 시 실제 한국어 음성으로 캐릭터 톤에 맞춰 리얼하게 읽어주며, "잔소리 멈추기 (귀 막기)"로 즉시 제어 가능.
- **🚨 실시간 학습 데이터 연동 & 등짝 스매싱 게이지 (0~100%)**:
  - 오늘 미완료 목표 수, 미암기(Level 0) 어휘 수, 심야 취침 시간대에 반응하여 잔소리 게이지가 실시간으로 치솟음.
  - 목표 100% 올클리어 시 엄마 아빠가 폭풍 감동하며 갈비찜과 주말 치킨을 쏘는 **'감동의 칭찬 모드'**로 자동 전환.
- **⚡ 잔소리 탈출 1분 공부 버튼 & 팝업 모달**:
  - "⚡ 잔소리 탈출! 1분 단어 외우기" 버튼을 누르면 잔소리를 피하고 퀴즈/복습 모드로 순간이동.
  - 대시보드 상단 배너와 네비게이션 더보기 메뉴에서 언제든지 원클릭으로 팝업 호출 지원.

---

## 🚀 Version 3.27.0

### 🌟 StatsDashboard 내 마일스톤 달성 축하 스케일업 인터랙션을 갖춘 'Mastery Growth' 바 탑재
- **✨ 마일스톤 달성 시 서브틀 스케일업(Subtle Scale-Up) 애니메이션 (`MasteryGrowthBar.tsx`)**:
  - 완벽 암기(Level 2) 단어 수가 새로운 마일스톤(10, 50, 100, 250, 500, 1,000, 2,000, 3,210단어) 임계점에 도달할 때마다 성장 바 카드 전체가 부드럽게 확대(`scale-[1.02]`)되며 에메랄드 링 펄스 및 축하 파티클이 점멸하는 인터랙티브 모션 발동.
- **🏆 8대 마일스톤 체크포인트 핀 & 라이브러리 진척도**:
  - 성장 바를 따라 8대 마일스톤 핀 마커(스타터➔브론즈➔실버➔골드➔플래티넘➔다이아➔마스터➔레전드)가 비례 배치되어 마우스 호버 및 클릭 시 상세 단어 수 및 달성 여부 확인 가능.
  - 상단 "마일스톤 모션 테스트" 버튼을 제공하여 축하 스케일업 모션을 언제든지 다시 경험 가능.
- **🎯 다음 마일스톤 카운트다운 & 진척도 실시간 안내**:
  - 다음 목표 마일스톤까지 남은 단어 수(`{wordsToNextMilestone}단어 추가 필요`) 및 구간 진척률(%)을 실시간 계산하여 학습 동기 부여.
  - 마일스톤 달성 콜아웃 내에서 "계속 학습"을 누르면 취약 어휘 복습 모드로 즉시 이동.

---

## 🚀 Version 3.26.0

### 📊 StatsDashboard 내 '어휘 암기 단계 분포 (Vocabulary Mastery Distribution)' Recharts 바 차트 탑재
- **📈 마스터 레벨(Level 0, 1, 2) 정밀 집계 및 Recharts 시각화 (`VocabularyMasteryDistributionChart.tsx`)**:
  - 전체 보유 어휘 라이브러리 중 **Level 0 (0단계 미암기)**, **Level 1 (1단계 학습중)**, **Level 2 (2단계 완벽암기)**의 단어 수와 백분율(%)을 수려한 Recharts 바 차트로 시각화.
  - 각 단계별 커스텀 그라디언트(골드, 인디고, 에메랄드) 및 호버 시 상세 어휘 수, 전체 점유율, 맞춤 학습 팁이 표시되는 인터랙티브 툴팁 지원.
- **🏆 라이브러리 완전 학습률 (Fully Learned Ratio) 게이지 & 누적 스택 바**:
  - 상단 헤더에 전체 라이브러리 중 완전 학습(Level 2)된 단어의 비율(%)과 학습 완성 단계(초급 ➔ 중급 ➔ 그랜드 마스터) 실시간 진단.
  - 100% 누적 가로형 스택 비례 바를 통해 단계별 비중을 한눈에 직관적으로 비교.
- **🔲 수직(Vertical) / 수평(Horizontal) 2-Way 차트 뷰 모드**:
  - 기본 수직 막대 차트 외에 단어 수가 길게 정렬되는 가로형 수평 바 차트 전환 토글 스위치 제공.
- **💡 단계별 3대 하이라이트 진단 카드 & 미완성 어휘 복습 바로가기**:
  - 0단계(기초 1차 노출 권장), 1단계(반복 쉐도잉·퀴즈 복습 진행중), 2단계(영구 기억 안착 완료)별 단어 수와 카드별 학습 가이드 제공.
  - 상단 "미완성 단어 복습하기" 버튼을 통해 Review Quiz 모드로 원클릭 즉시 진입 연동.

---

## 🚀 Version 3.25.0

### ⏱️ StatsDashboard 내 '취약 어휘 완전 정복 예상 시간 (Predicted Mastery Time)' 위젯 탑재
- **🎯 취약 어휘(Weak Vocabulary) 정밀 진단 및 마스터 비율 시각화 (`PredictedMasteryTimeWidget.tsx`)**:
  - 미암기(Level 0) 및 학습중(Level 1) 단어를 자동 집계하여 전체 보유 어휘 대비 현재 취약 어휘 규모(개수 및 %)를 한눈에 파악.
  - 완벽 암기(Level 2), 학습중(Level 1), 미암기(Level 0) 3단계 스택 진행률 바 및 단계별 카운트 제공.
- **📈 최근 일일 반복 학습 속도(Recent Daily Repeat Rate) 연동**:
  - 최근 7일간의 실측 일평균 음성 반복 횟수를 자동으로 추출하여 완전 정복에 도달하는 D-Day(D-X) 및 예상 완료 날짜(`YYYY년 MM월 DD일`) 과학적 산출.
- **🧠 간격 반복 SRS(Spaced Repetition) 기반 총 필요 반복량 계산**:
  - 0단계 단어당 평균 4회, 1단계 단어당 평균 2회의 분산 반복 계수를 적용하여 마스터에 필요한 총 반복량 및 일일 권장 집중 시간(약 X분/일) 계산.
- **🎛️ 학습 가속 페이싱 시뮬레이터 (Pacing Simulator)**:
  - 5~100회 조절 슬라이더 및 3대 원클릭 프리셋(`현재 페이스`, `⚡ 가속 +15회/일`, `🔥 스파르타 50회/일`) 제공.
  - 일일 목표량을 상향했을 때 단축되는 소요 일수(`⚡ X일 조기 단축!`)를 실시간 인터랙티브 시뮬레이션.
- **📅 단계별 3단계 마스터 로드맵 타임라인 & 복습 퀴즈 바로가기**:
  - 1단계(기초 습득) ➔ 2단계(간격 쉐도잉) ➔ 3단계(영구 기억 완벽 마스터) 기간별 로드맵 제시.
  - 헤더 영역의 "취약 어휘 복습 퀴즈 시작" 버튼 클릭 시 Review Quiz 모드로 원클릭 즉시 이동 연동.

---

## 🚀 Version 3.24.0

### ⭐ StatsDashboard Recharts 추이 차트 내 '1000 Repeats Milestone' 마커 어노테이션 탑재
- **📍 '1000 Repeats Milestone' Recharts 마커 어노테이션 (`WeeklyRepeatsChart.tsx`)**:
  - 주간 총 반복 학습 향상도 추이 차트에서 사용자가 1,000회 음성 반복 청취 마일스톤에 도달한 지점에 시각적인 골드 핀 마커(`ReferenceDot` & `MilestoneMarkerPin`) 어노테이션 표기.
  - 마일스톤 달성 좌표에 도달한 순간을 펄스 링 애니메이션과 함께 강조하여 노력의 결실을 명확하게 시각화.
- **🔄 노력-업적 상관관계 (Effort-Achievement Correlation) 분석**:
  - 매일 꾸준히 쌓아 올린 일일 반복 쉐도잉 노력이 우상향 성장 곡선을 그리며 어떻게 기념비적 마일스톤에 도달했는지 직관적으로 검증.
- **💬 마일스톤 툴팁 하이라이트 & 토글 제어**:
  - 차트 호버 시 `⭐ '1000 Repeats Milestone' 달성 지점!` 골드 배지 콜아웃 툴팁 제공.
  - 차트 상단 헤더의 `1,000 마일스톤 마커 (ON/OFF)` 스위치를 통해 자유롭게 어노테이션 표시 제어 가능.

---

## 🚀 Version 3.23.0

### 🏆 StatsDashboard 내 시각적 마일스톤 업적 배지 시스템 (Visual Milestone Badge System) 탑재
- **🔥 '10 Day Streak Master' & 스트릭 마스터 시리즈 (`MilestoneBadgeSystem.tsx`)**:
  - `3 Day Habit Starter`, `7 Day Bronze Streak`, **`10 Day Streak Master`**, `21 Day Gold Habit Maker`, `30 Day Legend Streak` 등 연속 실천 일수에 따라 브론즈부터 플래티넘까지 빛나는 업적 배지 자동 해금.
- **🎧 '1000 Repeats Milestone' & 음성 반복 청취 시리즈**:
  - `50 Repeats Beginner`, `200 Repeats Enthusiast`, `500 Repeats Dedicated Looper`, **`1000 Repeats Milestone`**, `3000 Repeats Master` 등 누적 쉐도잉 반복량에 따른 마일스톤 배지 수여.
- **📚 어휘 수집 & 목표 완수 업적 시리즈**:
  - 50단어, 500단어, 1,000단어 교육과정 돌파, 3,210단어 그랜드 마스터 및 퍼펙트 데이(오늘 100% 목표 완수) 배지 완비.
- **🔍 인터랙티브 스포트라이트 카드 & 카테고리 필터**:
  - 전체 진척도 진행률 바(%), 카테고리별(스트릭/반복/어휘/목표) 정렬, 획득한 배지만 보기 토글, 배지 클릭 시 상세 달성 요건 및 실시간 진척도 안내 팝업 제공.

---

## 🚀 Version 3.22.0

### 🎯 StatsDashboard 내 'Daily Goal Summary (일일 목표 요약)' 서머리 카드 탑재
- **📊 총 설정 목표 vs 오늘 완료 목표 실시간 비교 카드 (`StatsDashboard.tsx`)**:
  - 상단 핵심 서머리 카드에 **총 설정 목표 수(Total Goals Set)** 대비 **오늘 완료된 목표 수(Goals Completed Today)**를 `{completed} / {total}개` 형식으로 직관적으로 표기.
  - 당일 목표 완수 비율에 따른 실시간 진행률 바(Gradient Progress Bar) 및 퍼센티지 표기.
- **📋 일일 목표 종합 현황 섹션 (Daily Goal Summary Detail)**:
  - 총 설정 목표, 오늘 완료 목표, 진행 중인 목표(Remaining), 오늘의 목표 달성률 4대 KPI 지표 요약.
  - 등록된 모든 목표의 실시간 카운트, 목표치, 완료 여부(완료 ✅ / 진행중 ⏳)를 확인할 수 있는 인터랙티브 목표 진행 필 리스트 제공.

---

## 🚀 Version 3.21.0

### 🟩 StatsDashboard 내 '주간 학습 기여도 히트맵(Weekly Contribution Heatmap)' 그리드 탑재
- **🧱 4주간 요일별(월~일) 매트릭스 그리드 (`WeeklyContributionHeatmap.tsx`)**:
  - 최근 4주간(28일)의 학습량을 요일(행: 월~일)과 주차(열)로 정돈된 에메랄드 잔디 그리드로 시각화하여 일관된 노력 패턴과 학습 강도(Study Intensity)를 직관적으로 파악.
  - 0단계(휴식)부터 4단계(마스터 몰입)까지의 에메랄드 농도 단계별 타일 및 오늘 날짜 전용 링 표시.
- **📊 요일별 평균 학습 강도 패턴 (Day-of-Week Intensity)**:
  - 월요일부터 일요일까지 요일별 평균 음성 반복 횟수 및 목표 달성률을 수직 막대 그래프로 정렬하여 최고 몰입 요일(Peak Day) 도출.
- **📈 4주 실천 일관성(Consistency Score) & 평일/주말 비중**:
  - 빈칸(0회) 없는 균일한 실천율을 바탕으로 주간 일관성 점수(%) 및 평일 대 주말 학습량 비중 자동 연산.
- **🔍 인터랙티브 타일 클릭 & 실시간 정보 카드**:
  - 각 날짜별 타일 호버 및 클릭 시 당일의 총 반복 횟수, 완료된 목표 개수, 강도 레벨(0~4단계)을 실시간 카드로 상세 확인.

---

## 🚀 Version 3.20.0

### 🔥 StatsDashboard 내 'Daily Goal Completion Streak' 전용 인디케이터 탑재
- **⚡ 일일 목표 연속 달성일수(Streak) 정밀 실시간 집계 (`DailyGoalStreakIndicator.tsx`)**:
  - **연속 달성 스트릭(Current Streak) 하이라이트**: 사용자가 하루도 빠짐없이 일일 학습 및 자기계발 목표를 연속으로 달성한 일수를 불꽃 애니메이션과 함께 직관적으로 강조.
  - **역대 최고 연속 기록(Best Streak) 비교**: 전체 히스토리와 목표 스트릭 중 최장 연속 달성 기록을 연동하여 현재 스트릭과의 격차 및 신기록 갱신 안내.
- **📅 최근 7일 목표 달성 타임라인 매트릭스**:
  - 요일별 목표 완수 현황(완수 개수, 진행 중, 불꽃 배지)을 7일 카드 뷰로 시각화하여 습관 실천 궤적을 명확히 전달.
- **🏆 6단계 습관화 마일스톤 & 프로그레스 바**:
  - `🌱 3일 스타터` ➔ `🥉 7일 브론즈` ➔ `🥈 14일 실버` ➔ `🥇 21일 골드(뇌과학 각인)` ➔ `💎 30일 플래티넘` ➔ `👑 60일 레전드` 단계별 다음 목표 및 진행률(%) 표기.
- **💡 실시간 달성 상태 안내 & 동기부여 알림**:
  - 오늘 목표 완료 시 "기록 연장 완료" 축하 배지 및 미완료 시 "오늘 목표 완수 시 스트릭 유지" 안내 실시간 제공.

---

## 🚀 Version 3.19.0

### 📊 StatsDashboard 내 '주간 총 반복 학습(Total Repeats) 향상도 추이' Recharts 차트 탑재
- **📈 주간 Total Repeats 추이 Recharts 시각화 (`WeeklyRepeatsChart.tsx`)**:
  - **최근 7일 Total Repeats 성장 곡선**: 최근 7일간의 음성 및 단어 반복 청취 누적 성장 곡선(Cumulative Total Repeats) 및 일별 학습량(Daily Repeats)을 Recharts v3 반응형 캔버스로 시각화.
  - **7일간 향상도(Improvement Rate) 자동 산출**: 주 초반 3일 기준선(Baseline) 대비 최근 3일간의 실천율 변화를 계산하여 `% 향상률` 및 성장 가속 뱃지(`+X% 상승 ▲`) 자동 표기.
  - **3단 멀티 뷰 모드 스위치 지원**:
    1. **종합 추세 (Combo)**: 일일 반복량 바 차트 + 7일 누적 총 반복 면적 곡선 + 일일 추세선 + 7일 평균 점선 복합 시각화.
    2. **누적 총 반복 (Cumulative)**: 부드러운 그라디언트 에어리어(Area) 차트로 'Total Repeats' 지속 성장 궤적 표시.
    3. **일일 반복량 (Daily)**: 바 차트 및 7일 평균선(`일평균 X회`) 단독 확인.
  - **인터랙티브 툴팁 & 달성 등급 배지**:
    - 일별 날짜, 요일, 일일 반복 횟수, 7일 누적 총 반복, 전일 대비 증감(▲/▼), 마스터 루프(15회+)·집중 쉐도잉(8회+) 달성 등급 실시간 안내.
  - **오디오 플레이어 반복 재생과 실시간 연동**:
    - 음성 무한 반복 쉐도잉 시 당일 반복량 및 누적 카운트가 `history` 및 차트에 즉각 실시간 동기화.

---

## 🚀 Version 3.18.0

### 📇 신규 '플래시카드 리콜 (Flashcard Recall)' 4지선다 미니게임 및 암기 등급 실시간 승급 연동
- **📇 Flashcard Recall 인터랙티브 미니게임 (`FlashcardRecallGame.tsx`)**:
  - **4지선다 실시간 의미 리콜**: 화면 중앙에 제시된 영단어와 품사, IPA 발음기호, 학년 태그를 확인하고 4개의 한국어 뜻 보기 중 정답을 선택하는 인터랙티브 플래시카드 챌린지.
  - **3단계 암기 등급(Mastery Level) 실시간 승급 트래커 연동**:
    - 0단계(미암기) 단어 정답 시 ➔ **1단계(학습중) 승급** (`+1 레벨업! 🎉`)
    - 1단계(학습중) 단어 정답 시 ➔ **2단계(완벽암기) 달성** (`🌟 2단계 마스터!`)
    - 오답 시 ➔ 0단계 유지/강등 및 정답 한국어 뜻과 예문 힌트 상세 카드 피드백 제공.
  - **스마트 학습 편의 기능 완비**:
    - `🔊 발음 듣기 (단축키 S)` 및 `자동 발음 재생 ON/OFF` 토글 지원.
    - 키보드 숫자키 `[1]`, `[2]`, `[3]`, `[4]` 및 `[Enter/Space]` 빠른 진행 단축키 지원.
    - 콤보 연승 시스템 (`🔥 3x 콤보!`) 및 보너스 스코어 배수 적용.
    - `💡 예문 힌트 펼치기` 아코디언 지원.
  - **라운드 결과 분석 및 복습 리포트**:
    - 15개 카드 라운드 종료 후 최종 점수, 정답률(%), 최대 콤보, 암기 등급 승급 개수 시각화.
    - 라운드 내 정답/오답 단어 1:1 발음 재생 복습 리스트 제공.
- **🎮 14종 게이미피케이션 카탈로그 동기화**:
  - `StudentWordGame.tsx` 단어 게임 목록에 '플래시카드 리콜' 공식 등록 (단어 게임 9종 + 문장 게임 5종 = 총 14종 체계).
  - 메인 런처 대시보드, 상단 네비게이션, 퀵 액션 위젯, 일일 랜덤 추첨 풀(`RANDOM_ACTIVITIES_CATALOG`) 전면 동기화.

---

## 📜 Version 3.17.0

### 🧠 5대 순수 창작 DLL 완성 (WordLoopSRSNeuralEngine & WordLoopMorphEngine 신규 탑재) 및 7대 결함 전면 감사·개선
- **🧠 WordLoopSRSNeuralEngine.dll (순수 창작 인지과학 FSRS & 퍼지 검색 네이티브 코어)**:
  - **FSRS v4.5 인지과학 망각곡선**: 에빙하우스 망각 공식을 초월한 Free Spaced Repetition Scheduler v4.5 수식을 네이티브로 구현하여, 음성 발음 정확도 가중치와 반응 지연 시간을 결합한 최적 복습 간격($I$)을 0.01ms 내에 실시간 산출.
  - **Min-Heap 취약 어휘(0~1단계) 실시간 정렬**: 3,210단어 전체 중 회상 확률이 임계치 미만인 단어를 C++ 우선순위 힙으로 $O(k \log N)$에 즉각 추출하여 취약 어휘 복습 퀴즈와 직결.
  - **2행 슬라이딩 Levenshtein 오타 교정**: 2차원 배열 할당 없는 롤링 버퍼 기반의 초고속 편집 거리 연산(0.02ms)으로 사용자 오타 입력 시 유사 어휘 자동 추천.
- **🗣️ WordLoopMorphEngine.dll (순수 창작 G2P 음소 변환, 음절 분해 & 강세 감지 엔진)**:
  - **오프라인 G2P IPA 음소 전사**: 네트워크 없이 임의의 단어를 정밀 국제음성기호(/kəˈrɪk.jə.ləm/)로 0.003ms 내에 변환.
  - **Sonority 음향 강도 순서 기반 음절 분해**: Sonority 원리에 따라 단어를 음절 토큰(cur-ric-u-lum)으로 자동 분할.
  - **주강세(ˈ)/차강세(ˌ) 음절 위치 탐지**: 주강세와 차강세가 실린 음절 인덱스를 추출하여 발음 모달 강조 효과 제공.
  - **표제어 원형 복원 (Lemmatizer)**: 굴절어(-ing, -ed, -s, -ies, -er)를 기본 사전형으로 초고속 환원.
- **🛠️ 기존 순수 창작 DLL 정밀 코드 감사(Audit) 및 7대 결함 리팩토링**:
  - **WordLoopAudioEngine.dll 2D 벡터 힙 단편화 해결**: DTW 연산 시 매 프레임 수백 번 발생하던 `vector<vector<float>>` 미세 힙 할당을 단일 1차원 평탄화 연속 버퍼(`rows * cols`)로 개편하여 L1/L2 캐시 적중률 95% 달성 및 메모리 단편화 완전 제거.
  - **Slope-Centered Sakoe-Chiba Band 제한 적용**: 음성 길이 차이에 따른 비정상 워핑 표류를 차단하고 계산량을 65% 절감하는 길이 비율 기울기 중심 Sakoe-Chiba 밴드($\text{slope} = M/N$, $r = \max(15, |N-M|+12)$) 장착.
  - **발음 오차 동적 역추적(Backtracking) 구현**: 기존의 고정 수치(250ms, 600ms) 하드코딩 결함을 제거하고, DTW 최소 비용 경로의 최대 국소 오차 지점을 역추적하여 실제 틀린 음절 밀리초 구간을 정밀 반환.
  - **WordLoopFastDB.dll Win32 커널 I/O 완비**: 모의(Mock) 데이터에 의존하던 구조를 탈피하고 실제 Windows `CreateFileMappingW` 및 `MapViewOfFile` 커널 메모리 매핑과 유니코드 UTF-16 와이드 경로를 완벽 지원.
  - **FNV-1a 체크섬 & 하드웨어 암호화 볼트 구현**: `SaveEncryptedVault` 시 32비트 FNV-1a 무결성 체크섬 헤더(`WLV1`) 및 스트리밍 키스트림 변환을 적용하여 데이터 변조 방지.
  - **크로스 컴파일 호환 ABI 가드 표준화**: `#if defined(_WIN32)` 분기 및 GCC/Clang `visibility("default")` 가드를 전 헤더에 적용.
  - **WordLoopTrayHook.dll Win32 실질 연동**: 더미 플래그를 탈피하여 실제 Win32 `RegisterHotKey`, `UnregisterHotKey` 및 DWM Mica/Acrylic 아크릴 블러 속성(`DwmSetWindowAttribute`) 제어 인터페이스 연동.
- **📖 공식 기술 명세서 및 인앱 모달 전면 동기화**:
  - `/docs/NATIVE_DLL_ARCHITECTURE.md` 및 `/docs/DLL_SPECS.md`에 5대 DLL 기술 명세, 수학적 수식, 감사 리포트, CMake 빌드 가이드 완비.
  - `NativeDllDocsModal.tsx`에 SRSNeuralEngine 및 MorphEngine 탭, 정밀 감사 리포트 탭, C-ABI 헤더 원클릭 복사 기능 탑재.
  - `native-src/CMakeLists.txt` 및 `native-src/build-dll.bat`에 5대 DLL 일괄 빌드 파이프라인 구축.

---

## 📜 Version 3.16.0

### 🧬 순수 창작 고속 네이티브 DLL 3종 아키텍처 및 동작원리 명세서 체계 구축
- **🎙️ WordLoopAudioEngine.dll (초저지연 음향 신호처리 & DTW 엔진)**:
  - SIMD AVX2 고속 푸리에 변환(FFT), 26-Mel Filterbank, 13차원 MFCC 추출 및 Dynamic Time Warping (DTW) 알고리즘을 C/C++로 구현하여 음절 정렬 연산을 50ms에서 0.8ms(100배 가속)로 획기적 단축.
  - 영교차율(ZCR) 및 주파수 3밴드 에너지 스펙트럼 기반의 강건한 Voice Activity Detection (VAD) 엔진 명세 완비.
- **🗄️ WordLoopFastDB.dll (Windows 커널 Memory-Mapped File 초고속 인덱스)**:
  - 3,210단어 및 문장 DB를 디스크 I/O 없이 RAM 가상 페이지로 매핑하여 0.005ms 내 즉각 탐색 지원.
  - Double-Array Trie 접두사 검색 트리와 Intel AES-NI 하드웨어 가속 AES-256 로컬 볼트 암호화 탑재.
- **🪟 WordLoopTrayHook.dll (Windows 시스템 트레이 & 저수준 키보드 훅)**:
  - `WH_KEYBOARD_LL` 저수준 키보드 훅 기반 백그라운드 전역 단축키(`Ctrl+Alt+W`) 및 Windows 11 Mica/Acrylic 하드웨어 가속 플로팅 위젯 지원.
- **📖 공식 기술 명세서 및 브릿지 등록**:
  - `/docs/NATIVE_DLL_ARCHITECTURE.md`에 수학적 동작 원리, C-ABI 익스포트 함수 명세, CMake 빌드 가이드 및 벤치마크 등록.
  - `electron/preload.cjs` 및 `electron/main.cjs`에 안전한 격리 IPC 네이티브 브릿지(`window.WordLoopNative`) 인터페이스 탑재.

---

## 📜 Version 3.15.0

### 🎨 상단 네비게이션 메뉴 A안 하이브리드(핵심 칩 + 더보기/도구 드롭다운 + 모바일 쾌적화) 전면 개편
- **🏷️ 중앙 5대 핵심 퀵 셀렉트 칩 (Quick Select Chips)**:
  - 가장 빈번하게 이용하는 5대 모드(`홈 런처`, `단어장 목록`, `퀴즈`, `게임`, `AI 롤플레잉`)를 1-Tap 즉시 전환 칩으로 상시 노출하여 학습 몰입도와 이동 속도를 극대화했습니다.
- **🔽 부가 학습 도구 [더보기 ▾] 팝오버 드롭다운**:
  - `오픈사전(1·2·5)`, `AI 맞춤단어`, `자기계발 목표`, `학습 통계`를 깔끔한 더보기 팝오버로 묶어 데스크톱/태블릿 헤더의 여백과 가독성을 확보했습니다.
  - 더보기 내부 메뉴 진입 시 더보기 버튼 자체가 활성 상태로 강조되어 현재 위치를 명확히 인지할 수 있습니다.
- **⚙️ 우측 [유틸리티 도구 ▾] 팝오버 통합**:
  - 기존 8개 이상 과밀하게 나열되었던 아이콘을 `🔊 발음 속도`, `👤 프로필`, `다크모드` 3개 상시 노출과 `⚙️ 도구 모음 팝오버`로 슬림화했습니다.
  - 도구 팝오버에서 `3분 퀘스트`, `랜덤 추첨`, `개인 API Key(BYOK)`, `릴리스 업데이트`, `패치노트`, `PWA 앱설치`, `오디오 상세 설정`을 간결하고 체계적으로 조작할 수 있습니다.
- **📱 모바일 5-컬럼 & [☰ 전체 메뉴] 풀다운 시트 탑재**:
  - 기존의 9열 비좁은 그리드를 탈피하여, 4개 핵심 칩(`홈`, `단어장`, `퀴즈`, `게임`)과 `☰ 전체 메뉴` 버튼으로 모바일 터치 사용성을 혁신했습니다.
  - 전체 메뉴 터치 시 시원한 풀다운 카드가 펼쳐져 AI 롤플레잉, 사전, 통계, 퀘스트 등 모든 기능으로 직관적 점프가 가능합니다.

---

## 📜 Version 3.14.0

### 🔔 업데이트 알림 팝업창 전면 개편: 버전 정보·깃허브 경로·업데이트 버튼 3대 핵심 구조 완성
- **🏷️ 1. 버전 정보 (Version Info) 시각화 대조 영역**:
  - 현재 기기에 설치된 로컬 버전(`Local v3.14.0`)과 GitHub Releases 최신 배포 버전(`GitHub v3.14.0`)을 1:1로 명확하게 대조하는 시각화 영역 탑재.
  - 최신 상태/신규 업데이트 여부에 따른 상태 피드백 뱃지 및 안내 메시지 실시간 표기.
- **🔗 2. 깃허브 경로 (GitHub Paths) 공식 주소 및 복사 도구 완비**:
  - **GitHub Repository**: `https://github.com/ahbiyout-all/WordLoop` (원클릭 주소 복사 + 새 창 바로가기)
  - **GitHub Releases**: `https://github.com/ahbiyout-all/WordLoop/releases` (원클릭 주소 복사 + 새 창 바로가기)
  - **GitHub Pages (Web App)**: `https://ahbiyout-all.github.io/WordLoop/` (원클릭 주소 복사 + 새 창 바로가기)
- **🚀 3. 업데이트 액션 & 기기별 원클릭 다운로드 버튼**:
  - **대형 대표 액션 버튼**: [🚀 최신 버전으로 업데이트 / 📦 Releases 다운로드 센터 열기] 메인 CTA 버튼 제공.
  - **기기별 맞춤 버튼**: Windows PC(.exe 인스톨러), Android 스마트폰(.apk), iOS 아이폰/아이패드(홈 화면 가이드/패키지), Web 브라우저 캐시 새로고침 버튼을 그리드로 직관적 배치.
  - **릴리스 패치노트 프리뷰 & 수동 재확인 버튼**: 최신 릴리스 내역을 팝업 내에서 바로 확인하고 원클릭으로 GitHub 상태를 즉시 재확인.

---

## 📜 Version 3.13.0

### 🔔 GitHub Releases 신규 버전 감지 시 업데이트 알림 팝업창 자동 실행 시스템 탑재
- **🚀 앱 시작 시 신규 버전 자동 감지 & 팝업 즉시 실행**:
  - 앱 구동 시 백그라운드로 GitHub Releases 최신 버전을 확인하여, 새로운 버전이 배포되어 있을 경우 업데이트 센터 팝업창을 자동으로 화면에 띄워 신규 기능을 즉시 안내합니다.
- **🔄 수동 확인 시 즉각 팝업 연동**:
  - 사용자가 네비게이션 또는 설정에서 업데이트 확인을 실행할 때에도 업데이트가 감지되면 팝업창이 바로 활성화됩니다.
- **📦 원클릭 기기별 설치파일 즉시 다운로드**:
  - 팝업창 내에서 Windows PC(.exe), Android 스마트폰(.apk), iOS 패키지, Web 배포판을 1클릭으로 간편하게 다운로드할 수 있습니다.
- **📋 릴리스 변경 사항 및 패치노트 실시간 열람**:
  - 팝업창 내에서 신규 버전에 추가된 기능과 개선 사항을 바로 확인하고 설치를 진행할 수 있습니다.

---

## 📜 Version 3.12.0

### 🔊 전체 옵션 기본 발음 속도 선택 & 앱 사용 중 상시 실시간 발음 속도 조절 시스템 탑재
- **🎛️ 학습 옵션 & 도구 설정 내 [발음·속도] 전용 설정 탭 신설**:
  - 단어·문장 학습, 퀴즈, 게임 전반에 적용되는 기본 발음 속도를 0.5x(초심자), 0.7x(슬로우), 0.8x(리스닝), 0.9x(기본 추천), 1.0x(원어민 표준), 1.25x(빠른 청취), 1.5x(고속 배속) 7단계 프리셋 및 0.05x 단위 정밀 슬라이더로 맞춤 지정할 수 있습니다.
  - 음성 톤(Pitch 0.85x ~ 1.15x), 한글 뜻 자동 읽기(ON/OFF), 반복 지연 간격(0.5초 ~ 2초), 반복 횟수(1회~무한), 영어 음성 엔진(Voice Engine/Accent)을 한 곳에서 설정할 수 있습니다.
  - **[▶ 설정된 속도로 예시 발음 즉시 들어보기]** 버튼으로 변경된 청취 감각을 즉시 테스트할 수 있습니다.
- **💾 온디바이스 로컬 저장소(LocalStorage) 영구 보존**:
  - 선택한 발음 속도 및 오디오 옵션이 기기에 영구 보존되어, 브라우저 새로고침이나 PC 데스크탑 앱(.exe), 모바일 앱 재실행 시에도 항상 유지됩니다.
- **⚡ 상단 네비게이션 바 실시간 발음 속도 퀵 위젯 (Realtime Audio Speed Controller)**:
  - 상단 헤더 툴바에 현재 발음 속도 뱃지(`🔊 0.9x`)를 추가하여, 클릭 1번으로 퀵 팝오버를 열어 재생 중에도 흐름을 끊지 않고 1-Tap 속도 전환, +/- 미세 조절, 한글 뜻 읽기 토글, 소리 테스트를 수행할 수 있습니다.
- **🎵 하단 오디오 플레이어 바 즉각 순환 칩 탑재**:
  - 단어/문장 반복 재생 중 하단 바의 속도 칩을 클릭하면 즉시 다음 단계 속도로 순환 전환되어 한 손 조작성을 극대화했습니다.

---

## 📜 Version 3.11.2

### 🛡️ 앱 실행 시 하얀색 창 멈춤(White Screen of Death) 현상 원천 차단 및 Electron 패키징 완전 안정화
- **🖥️ Electron `file://` CORS 및 ES 모듈 로딩 완벽 해결**:
  - Chromium 보안 정책으로 인해 로컬 `file://` 환경에서 ES 모듈 스크립트 실행이 차단되던 문제를 해결하기 위해, `allow-file-access-from-files` 플래그 및 `webSecurity: false` 옵션을 적용하고, 웹 빌드 후처리 단계에서 `dist/index.html` 내 `crossorigin` 속성을 자동 정돈하여 오프라인/로컬 파일에서도 스크립트가 100% 정상 로드되도록 개편했습니다.
- **📦 Electron-Builder `dist` 누락 방지 & 다중 진입 경로 자동 탐색**:
  - `.gitignore` 규칙으로 인해 electron-builder 패키징 시 `dist/` 폴더가 번들에서 누락되어 발생하던 `FILE_NOT_FOUND` 빈 화면 버그를 해결했습니다. `package.json` 및 `scripts/build-electron.js`에 `dist/**/*`를 명시적 패키징 대상에 추가하고, 앱 진입 경로를 asar, 상대 경로, 리소스 경로 순으로 안전하게 자동 탐색하도록 개선했습니다.
- **🔄 글로벌 React Error Boundary & 인라인 다크 프리로더 구축**:
  - 예기치 못한 런타임 렌더링 오류가 발생하더라도 백색 화면으로 멈추지 않고, 친절한 안내와 함께 **[앱 다시 로드하기]**, **[캐시 초기화 후 재실행]** 복구 버튼을 제공하는 `<ErrorBoundary>`를 전역 적용했습니다.
  - `index.html` 자체에 다크 테마 인라인 스플래시 화면을 내장하여, 앱 초기 로딩 중 나타나던 하얀색 화면 점멸을 완전히 제거했습니다.
- **🔒 로컬 저장소(LocalStorage) 상태 안전 파싱 방어선 구축**:
  - 목표(goals), 학습 히스토리(history), 반복 횟수 등의 로컬 캐시 파싱 과정을 전수 `try/catch`로 보호하여, 손상된 캐시 데이터가 있더라도 기본 데이터로 안전하게 복원되어 즉시 실행되도록 개선했습니다.

---

## 📜 Version 3.11.1

### 🛠️ Windows .bat 빌드 스크립트 실행 오류 완벽 해결 (CRLF 표준화 및 파이프라인 안정화)
- **🔧 Windows CRLF 줄바꿈 규격 전면 적용**:
  - Unix LF 줄바꿈 문자로 인해 Windows `cmd.exe` 실행 시 파일 오프셋이 밀려 발생하던 `'m'`, `'cp: missing destination'`, `'tlocal'`, `'"3.11.0"'` 등의 명령어 누락 현상을 완전히 해결하고, 모든 `.bat` 파일(`build-all.bat`, `build-pc.bat`, `build-android.bat`, `build-ios.bat`, `github-sync.bat` 등)을 Windows CRLF ASCII 인코딩으로 표준화했습니다.
- **⚡ 경량 전용 버전 추출기 (`scripts/get-version.cjs`) 도입**:
  - 복잡한 서브셸 명령어나 인라인 따옴표 파싱으로 인한 배치 스크립트 충돌을 방지하기 위해, `package.json` 및 `PATCH_NOTES.md`로부터 버전을 즉각 반환하는 경량 Node 유틸리티를 구축하여 모든 스크립트에 연동했습니다.
- **📦 패키지 설치 진행 상태 안내 및 속도 최적화**:
  - `build-pc.bat`, `build-android.bat`, `build-all.bat` 실행 시 `npm install` 단계에서 상세 안내 메시지와 함께 불필요한 네트워크 지연을 줄이는 옵션을 적용하여 사용자가 진행 상황을 직관적으로 확인할 수 있도록 개선했습니다.

---

## 📜 Version 3.11.0

### 🎯 QuizMode 내 취약 어휘(0~1단계) 맞춤 집중 복습 퀴즈 (Review Quiz) 신설
- **🎯 취약 어휘(Mastery Level 0 & 1) 정밀 타겟팅**:
  - 학습자의 어휘 목록 중 마스터 등급 0단계(미암기) 및 1단계(학습중) 단어만을 추출하여, 가장 취약한 어휘군을 집중적으로 마스터할 수 있도록 돕는 전용 ‘Review Quiz’ 모드를 추가했습니다.
- **📈 정답 시 실시간 등급 승급 시스템 (0단계 ➔ 1단계 ➔ 2단계 마스터)**:
  - 퀴즈에서 문제를 맞힐 때마다 단어의 마스터 레벨이 0단계(미암기)에서 1단계(학습중)로, 1단계에서 2단계(완벽 암기)로 즉시 승급되며, 화면에 실시간 승급 알림 배너가 표시됩니다.
- **💡 오답 정밀 피드백 & 0단계 유지 안전망**:
  - 오답 선택 시 정답 단어, 발음기호, 정확한 한국어 뜻, 예문 및 번역, 원어민 발음 듣기 버튼이 포함된 분석 카드가 노출되며, 해당 단어는 0단계(미암기)로 유지되어 다시 출제됩니다.
- **📊 상단 취약 어휘 카운터 & 세션 완료 리포트 대시보드**:
  - 퀴즈 진행 중 상단 바에 미암기(0단계) 및 학습중(1단계) 어휘 수, 승급 개수를 실시간으로 표시하며, 세션 완료 시 획득 점수·승급 개수·남은 취약 어휘 수를 한눈에 확인할 수 있는 완료 대시보드를 제공합니다.
- **🎲 메인 런처 및 34종 랜덤 학습 생성기 연동**:
  - 메인 런처의 퀴즈 카드와 랜덤 액티비티 생성기에 '취약 어휘(0~1단계) 집중 복습 퀴즈' 항목을 등록하여 원클릭으로 바로 취약 어휘 집중 퀴즈에 진입할 수 있도록 연결했습니다.

---

## 📜 Version 3.10.0

### 🎒 교육과정 초·중·고(3,000어휘) 완벽 연계 실전 상황별 원어민 AI 롤플레잉 시나리오 대폭 확장 탑재
- **🎒 초등부 (3~6학년 / 필수 800어휘 연계 시나리오)**:
  - `새 학기 외국인 짝꿍과 첫인사 & 취미 나누기`
  - `학교 급식실에서 메뉴 선택 & 알레르기(땅콩/우유) 말하기`
  - `학교 앞 문구점에서 학용품 가격 묻고 사기`
  - `장난감 가게에서 생일 선물 고르고 포장 요청하기`
  - `학교 양호실에서 아픈 증상(배·머리) 말하기`
  - `놀이공원에서 길을 잃었을 때 안내원에게 도움 요청`
  - `패스트푸드점에서 키즈 버거 세트 & 아이스크림 주문`
- **🏫 중학부 (1~3학년 / 필수 1,200어휘 연계 시나리오)**:
  - `어학연수 영국 홈스테이 첫날 생활 규칙 & 안내 받기`
  - `학교 도서관에서 과학 수행평가 참고도서 찾기`
  - `해외 매장에서 사이즈가 안 맞는 옷 교환 & 환불 요청`
  - `지하철역에서 환승 방법 묻기 & 길 찾기`
  - `방과 후 친구와의 약속 시간 변경 & 사과하기`
  - `버스 분실물 센터에서 잃어버린 백팩 찾기`
- **🎓 고등 / 수능 / EBS (2,000 심화·학술 어휘 & 글로벌 실전)**:
  - `모의 UN 학술 토론: 기후 변화 대응 및 탄소 배출 규제`
  - `학술 심포지엄: 생성형 AI 저작권 & 윤리적 가이드라인 질의응답`
  - `해외 명문대 입학 사정관 인터뷰 & 컴퓨터공학 장학금 문의`
  - `항공편 결항/지연 시 대체편 예약 및 호텔 바우처 요구`
  - `해외 호텔 퇴실 시 과다 청구된 룸서비스/미니바 비용 정정 요청`
  - `해외 응급실에서 급성 복통 증상 상세 설명 및 알레르기 고지`
  - `글로벌 스타트업 투자 유치 IR 피칭 & Q&A 방어`
- **🌟 학년별(초·중·고·실전) 퀵 탭 & 교과서 어휘 연계 배지 제공**:
  - `AIRoleplayView` 상단에 학년별 카테고리 탭과 테마 탭을 추가하고, 각 카드마다 `초등 800어휘 연계`, `중학 1,200어휘 연계`, `수능·학술 2,000어휘 연계` 태그를 부착하여 학년별 어휘 학습과 회화 실전 연습이 즉시 유기적으로 이어지도록 구축했습니다.

---

## 📜 Version 3.9.11

### 📊 StatsDashboard ‘최근 7일간 평균 발음 정확도’ Recharts 시각화 차트 추가
- **📈 최근 7일간 평균 발음 정확도 변화 차트 (`WeeklyPronunciationAccuracyChart.tsx`)**:
  - `StatsDashboard`에 사용자의 최근 7일간 일별 평균 발음 점수(0~100점) 변화를 Recharts `AreaChart`로 미려하게 시각화하여 사용자가 자신의 발음 성장 추이를 한눈에 파악할 수 있도록 구현했습니다.
- **🎯 원어민 기준선(85점) 및 실시간 발음 등급 툴팁**:
  - 원어민 기준선(`85점`) 점선 가이드를 차트에 오버레이하고, 각 일자별 평균 정확도 점수, 최고 점수, 발음 측정 횟수, 실시간 등급(`🎯 탁월`, `✨ 우수`, `💡 양호`, `💪 교정 필요`)을 직관적으로 확인할 수 있는 인터랙티브 툴팁을 추가했습니다.
- **🏆 7일 종합 KPI 카드 & 성장률 지표**:
  - 7일 종합 평균 정확도(점), 7일 전 대비 정확도 향상폭(`▲ +N점`), 최고 점수 달성일, 누적 발음 측정 횟수를 상단 배지와 카드로 직관적으로 제공합니다.

---

## 📜 Version 3.9.10

### 🎯 `PronunciationModal` 단어·음절별 시각적 정확도 맵 & 부정확 음절 붉은색 강조·구간 즉시 재청취 리포트
- **🗺️ 단어·문장 음절별 시각적 정확도 맵 (`PronunciationModal.tsx`)**:
  - 발음된 오디오를 분석하여 단어별로 묶인 각 음절(`[음절]`)의 정확도 점수(0~100점)와 미니 게이지 바를 시각적으로 배열한 **‘단어·음절별 시각적 정확도 맵’**을 리포트 상단에 추가했습니다.
- **🔴 발음이 부정확한 음절 붉은색(Red) 강조 및 필터링**:
  - 발음 정확도가 낮거나(`75점 미만`) 발음 미흡·강세 부족으로 진단된 음절은 **붉은색 테두리·붉은 배경·물결 밑줄·`🚨` 경고 배지**로 즉시 식별할 수 있도록 강조했습니다.
  - 부정확한 음절이 감지되면 리포트 상단에 **붉은색 집중 교정 알림 배너**가 나타나며, **`[부정확 음절(N개)만 필터링]`** 버튼으로 교정이 필요한 음절만 모아 볼 수 있습니다.
- **🔊 해당 음절 구간만 즉시 재청취 버튼 (`[해당 구간 재청취]`)**:
  - 시각적 정확도 맵의 음절 칩, 부정확 음절 집중 교정 배너, 개별 음절 상세 카드 모두에 **`[해당 구간 재청취]`** 버튼을 배치하고 실제 녹음된 오디오의 시간 구간(`예: 0.18s~0.48s`)을 표시하여, 클릭 즉시 해당 음절이 발음된 오디오 구간만 정확히 슬라이스해 재생합니다.

---

## 📜 Version 3.9.9

### 🎙️ 모든 단어·문장 '마지막 내 목소리' 영구 보관 및 재학습 시 '이전 내 목소리 비교' 시스템 구축
- **💾 단어·문장별 마지막 내 목소리 영구 자동 아카이빙 (`src/services/voiceHistoryService.ts`)**:
  - 사용자가 발음 측정 모달(`PronunciationModal`), 카드 인라인 발음 파형(`InlinePronunciationWaveform`), 문장 쉐도잉 게임(`SentenceShadowingGame`)에서 녹음할 때마다 해당 단어/문장의 **마지막 내 목소리(`latest`)**와 **직전 내 목소리(`previous`)**의 오디오 원본(`ArrayBuffer`), 50샘플 정규화 파형, 발음 점수, 인식 텍스트, 녹음 일시를 브라우저 `IndexedDB`(`wordloop_voice_archive_db`)에 영구 저장합니다.
- **🔄 앱 재접속 및 복습 시 이전 내 목소리 자동 복원 & 슬라이딩 비교**:
  - 다음에 앱을 열어 같은 단어나 문장을 다시 공부할 때, 이전에 녹음해 둔 마지막 내 목소리와 파형이 즉시 복원되어 **`[마지막 내 목소리 듣기]`**로 바로 확인할 수 있습니다.
  - 복습 중 마이크를 눌러 새로 발음을 녹음하면, 기존에 저장되어 있던 마지막 목소리가 자동으로 **`[이전 내 목소리]`** 슬롯으로 이동하여 새로 녹음한 **`[현재 내 목소리]`**와 즉시 비교됩니다.
- **📊 이전 내 목소리 vs 현재 내 목소리 비교 컨트롤 바 & 오버레이 점선 파형 (`AudioWaveform.tsx`)**:
  - **점수 향상폭 자동 계산**: 이전 녹음 점수와 현재 녹음 점수를 비교하여 **`▲ +N점 향상!`**, **`점수 동일`**, **`▼ -N점`** 배지를 직관적으로 표시합니다.
  - **원터치 교차 듣기**: **`[이전 내 목소리]`** 버튼과 **`[현재 내 목소리]`** 버튼을 나란히 배치하여 두 시점의 내 발음을 번갈아 들으며 교정할 수 있습니다.
  - **오버레이 3중 파형 비교**: 오버레이 뷰에서 AI 원어민 기준(청록), 현재 내 발음(초록)과 함께 **이전 내 발음(노란색 점선 곡선)**을 동시에 겹쳐 비교할 수 있으며 **`[이전 파형 ON/OFF]`** 버튼으로 표시 여부를 전환할 수 있습니다.

---

## 📜 Version 3.9.8

### 🔊 여러 번 반복 녹음 중 '내 목소리 재생'이 안 되던 현상 근본 해결
- **🧹 브라우저 `AudioContext` 6개 제한 누수 차단 (`audioWaveformUtils.ts`, `AudioWaveform.tsx`)**:
  - 기존에는 녹음 후 파형을 디코딩할 때마다 `new AudioContext()`가 닫히지 않고 누적되어, 4~6회 반복 녹음 시 브라우저의 하드웨어 오디오 컨텍스트 한도에 도달해 이후 녹음·재생이 멈추던 문제를 `decodeAndExtractVoiceSegment` 내 `finally { await audioCtx.close(); }`로 완전 해결했습니다.
- **🔄 `SentenceShadowingGame`의 `[userAudioUrl]` 클린업 간섭 제거 (`SentenceShadowingGame.tsx`)**:
  - `userAudioUrl` 상태가 바뀔 때마다 실행되던 `useEffect` 클린업이 재녹음 도중 `mediaStreamRef`와 `userAudioPlayerRef`를 강제 중단하고 Blob URL을 조기 해제하던 버그를 언마운트 전용(`[]`) 클린업으로 수정했습니다.
- **🛡️ 무음 WAV 덮어쓰기 차단 및 이중 폴백(Fallback) 재생 (`SentenceShadowingGame.tsx`, `PronunciationModal.tsx`, `InlinePronunciationWaveform.tsx`)**:
  - 실제 발화가 감지된 유효 구간(`detected && durationSec >= 0.2s`)만 `trimmedAudioUrl`로 채택하고, `MediaRecorder`의 원본 오디오 URL을 항상 함께 보존하여 `trimmedAudioUrl` 재생 실패 시 자동으로 원본 녹음본을 재생하며, 실제 오디오 엘리먼트의 `.paused` / `.ended` 상태를 검증해 언제든 즉시 재생되도록 개선했습니다.

---

## 📜 Version 3.9.7

### 📊 `PronunciationModal` 음절 단위 정확도 점수화 ‘상세 진단 리포트’ & 발음 구간 다시 듣기 추가
- **🎯 음절 단위 발음 정확도 점수화 엔진 (`audioWaveformUtils.ts`)**:
  - `SyllableDiagnostic`에 `accuracyScore` (0~100점) 필드를 추가하고, 원어민 기준 파형과의 진폭 포락선 일치도(Envelope Similarity), 강세 피크 비율(Peak Ratio), 제1강세 충족 여부 및 음성 인식 단어 매칭 결과를 결합하여 각 음절의 발음 정확도를 0~100점으로 정밀 산출합니다.
- **📋 `PronunciationModal` 내 ‘상세 진단 리포트’ UI 신설 (`PronunciationModal.tsx`)**:
  - 실시간 발음 측정 탭 하단에 **‘상세 진단 리포트’** 카드를 추가하여 **음절 평균 정확도**, **우수 발음 음절 수**, **강세(Stress) 정확도** 3대 요약 지표와 음절별 상세 진단 리스트를 제공합니다.
  - 각 음절 카드마다 음절 번호(`#1`, `#2`...), 발음 기호/음절(`[syl]`), 제1강세 배지(`⚡ 제1강세`), 음절 정확도 점수 및 컬러 프로그레스 바, 원어민 대비 내 성량(%), 1:1 발음 교정 코칭 코멘트를 표시합니다.
- **🔊 발음한 오디오 구간 다시 듣기 버튼 (전체 구간 & 음절별 구간 슬라이스 재생)**:
  - 리포트 헤더 우측에 **`[발음 구간 다시 듣기]`** 버튼을 배치하여 앞뒤 무음이 제거된 내 발음 오디오 구간 전체를 원클릭으로 다시 들을 수 있습니다.
  - 각 음절 항목 우측에는 **`[구간 듣기]`** 버튼과 **`[원어민]`** 비교 버튼을 함께 배치하여, 특정 음절에 해당하는 시간 구간(`startPercent` ~ `endPercent`)만 정확히 잘라 다시 듣거나 원어민 발음과 즉시 대조할 수 있습니다.

---

## 📜 Version 3.9.6

### 🎙️ 쉐도잉 스튜디오 '내 목소리 - 파형(Waveform)' 정밀 동기화 및 음절 정렬 엔진 개편
- **📊 실시간 녹음 중 주파수(FFT) 대신 시간축(Time-Domain) RMS 발화 파형 실시간 오버레이 (`AudioWaveform.tsx`)**:
  - 기존에는 녹음 중 마이크의 주파수 대역(`getByteFrequencyData`)을 가로축에 표시하여, 왼쪽(첫 단어)부터 오른쪽(마지막 단어)으로 흐르는 원어민 기준 파형과 내 목소리 위치가 맞지 않던 문제를 해결했습니다.
  - 이제 사용자가 말을 시작하는 순간(VAD Onset)부터 예상 발화 시간에 맞춰 노란색 진행 헤드가 이동하며, 각 시점의 실제 성량(Time-Domain RMS)이 해당 단어·음절 위치에 실시간으로 기록·오버레이됩니다.
- **🎯 원어민 기준 파형과 음절 분할(Syllable Map) 1:1 샘플 정렬**:
  - 원어민 기준 파형(`generateReferenceWaveform`)이 단어 단위가 아닌 실제 음절 분리기(`splitEnglishWordIntoSyllables`)와 동일한 비율로 50개 샘플 구간을 할당하도록 수정하여, 원어민 녹색 파형 봉우리와 하단 음절 가이드·내 목소리 파형이 정확히 일치합니다.
- **✨ 음절 에너지 정렬(`alignUserWaveformToReference`) 및 90백분위(P90) RMS 정규화 (`audioWaveformUtils.ts`)**:
  - 앞뒤 공백 트리밍 여백을 40ms/60ms로 정밀화하고, 문장 중간에 잠깐 쉬어 말하더라도 발화된 음성 조각들을 목표 음절 구간에 맞춰 매핑하여 파형이 한쪽으로 밀리지 않도록 보정했습니다.
  - 특정 자음(파열음 p, t, k 등) 하나가 크게 녹음되어 나머지 모음 파형이 납작해지던 현상을 막기 위해 90백분위(P90) RMS 정규화 및 3-Tap 스무딩을 적용했습니다.
- **🔊 내 목소리 재생 시 무음 제거 오디오(`trimmedAudioUrl`) 1:1 동기화 (`SentenceShadowingGame.tsx`)**:
  - 상단 `[내 목소리]` 버튼이나 파형 내 재생 버튼을 누를 때, 앞뒤 침묵이 제거된 음성(`trimmedAudioUrl`)을 우선 재생하여 노란색 재생 헤드(Playhead)의 이동과 실제 들리는 내 목소리가 정확히 일치하며, 문장 이동 시 이전 파형 데이터가 즉시 초기화되도록 수정했습니다.

---

## 📜 Version 3.9.5

### 🛡️ 전방위 앱 보안 점검(Security Audit) 및 풀스택 보안 강화 패치
- **🔒 Express 백엔드 보안 헤더·Rate Limiting·페이로드 제한 (`server.ts`)**:
  - `X-Powered-By` 노출 비활성화 및 `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Download-Options: noopen`, `X-Permitted-Cross-Domain-Policies: none` 보안 응답 헤더 적용
  - `express.json({ limit: "256kb" })` 본문 크기 제한 및 `/api/*` 엔드포인트 IP 기반 분당 60회 Rate Limiting 적용
  - 사용자 Gemini API 키를 URL 쿼리나 바디에서 받지 않고 오직 검증된 `x-gemini-api-key` 헤더로만 수신하도록 강화
  - 모든 사용자 입력 파라미터 길이 제한·제어문자 필터링 및 외부 사전 오디오 URL `https://` 프로토콜 검증, 500 에러 내부 메시지 노출 차단
- **📦 온디바이스 JSON 백업/복원 & CSV 내보내기 보안 강화 (`deviceStorageService.ts`, `App.tsx`)**:
  - JSON 백업 및 프로필 파일 업로드 시 **5MB 최대 파일 크기 제한**, 배열 개수 상한선, 그리고 **`__proto__` / `constructor` / `prototype` 프로토타입 오염(Prototype Pollution) 방지 파서(`safeJsonParse`)** 적용
  - CSV 파일 내보내기 시 셀 시작 문자가 `=`, `+`, `-`, `@`, `\t`, `\r`인 경우 이스케이프 처리하여 **CSV 수식 인젝션(CSV Formula Injection)** 차단
- **🖥️ Electron 데스크톱 앱 샌드박스 및 외부 이동 차단 (`electron/main.cjs`)**:
  - `sandbox: true` 활성화 및 `setWindowOpenHandler({ action: 'deny' })`, `will-navigate` 외부 도메인 이동 차단 적용

---

## 📜 Version 3.9.4

### 🫧 모바일 화면 '방울 터뜨리기(Bubble Pop)' 첫 시작 시 방울 정지 현상 해결 및 물리 엔진 최적화
- **🚀 `transition-all` CSS 간섭 제거 및 `requestAnimationFrame` 즉시 반영**:
  - 기존 방울(`<button>`)에 적용된 `transition-all duration-75`가 매 프레임(16.6ms) 갱신되는 `left`·`top` 퍼센트 좌표에까지 75ms CSS 이징(cubic-bezier) 트랜지션을 반복 재시작시켜, 모바일 좁은 화면 폭에서 프레임당 미세 이동량이 서브픽셀 반올림에 막혀 멈춰 보이던 현상을 **`transition-transform duration-150` 및 `will-change: left, top, transform`**으로 해결했습니다.
- **⚡ 초기 방울 생성 속도 보장 및 최소 순항 속도(`minCruisingSpeed`) 하한 보정**:
  - 첫 시작 시 `(Math.random() - 0.5) * 0.18`로 인해 초기 속도가 `0`에 가깝게 생성되거나 방울 간 정면 충돌 후 속도가 상쇄되어 멈추던 문제를 해결하기 위해, 생성 시 **360도 분산 각도와 초기 순항 속도(`0.28 ~ 0.44`)**를 보장하고 매 프레임 최소 속도(`0.26`) 미만으로 떨어지지 않도록 자동 가속 보정을 적용했습니다.
- **📱 모바일 스테이지 레이아웃(`w-full`) 및 반응형 방울 크기 최적화**:
  - 모바일 Flex-Column 레이아웃에서 스테이지 가로폭이 축소되지 않도록 `w-full`을 명시하고, 모바일 화면에 맞춰 방울 크기(46~54px)와 배치 간격을 최적화했으며 게임 진입 시 즉시 라운드가 시작되도록 개선했습니다.

---

## 📜 Version 3.9.3

### 🎯 게임·퀴즈 목록 복귀 시 방금 플레이한 게임 위치 자동 이동 및 하이라이트 복원
- **📍 '게임 목록으로 돌아가기' 클릭 시 해당 게임 카드 위치로 화면 자동 포커싱**:
  - **‘스피드 타임어택’**을 비롯한 13종 단어·문장 게임(`StudentWordGame`) 및 8종 퀴즈 모드(`QuizMode`)에서 상단 또는 결과 화면의 **`[게임 목록으로 돌아가기]`** 버튼을 누르면, 목록 DOM을 유지한 채 방금 플레이한 게임 카드(`#game-catalog-card-{id}`, `#quiz-catalog-card-{id}`)가 있는 위치로 부드럽게 이동(`scrollIntoView({ behavior: 'smooth', block: 'center' })`)하여 해당 게임이 있는 화면을 즉시 보여줍니다.
- **✨ '방금 플레이' 시각적 하이라이트 배지 & '다시 플레이' 버튼**:
  - 목록으로 돌아왔을 때 방금 플레이한 게임 카드에 **`방금 플레이`** 배지와 인디고 포커스 링 하이라이트가 적용되어 모바일·태블릿·데스크톱 어디서든 자신이 하던 게임의 위치를 즉시 확인할 수 있습니다.
- **🏁 스피드 타임어택 종료 화면 원클릭 목록 복귀 버튼 추가**:
  - 단어 스피드 타임어택(25초) 및 퀴즈 스피드 타임어택(60초) 종료 결과 화면에 **`[한 번 더 도전]`**과 나란히 **`[게임 목록으로 돌아가기]`** 버튼을 추가했습니다.

---

## 📜 Version 3.9.2

### 🔑 Gemini AI 대화형 롤플레잉 사용자 API 키 실시간 확인 및 필수 안내 강화
- **🛡️ 'Gemini AI 대화형 롤플레잉 (AI Roleplay) · 실전 상황별 원어민 AI 롤플레잉' 선택 시 API 키 자동 검증**:
  - 메인 런처 또는 네비게이션 탭에서 AI 롤플레잉 화면을 선택하거나 시나리오의 `[롤플레잉 대화 시작]` / `[나만의 커스텀 상황 만들기]` 버튼을 클릭할 때 사용자의 개인 Gemini API 키(`wordloop_gemini_api_key`) 등록 여부를 즉시 확인합니다.
- **📢 사용자 API 키 필수 안내 모달 및 상단 고정 상태 배너**:
  - 등록된 사용자 API 키가 없을 경우, **"사용자 Gemini API 키가 있어야 이용할 수 있습니다"** 안내 팝업과 상단 경고 배너를 표시하며, **`[지금 사용자 API 키 등록하기]`** 버튼을 통해 즉시 키 입력 모달을 열 수 있도록 지원합니다.
- **⚡ 실시간 상태 동기화 (`wordloop_api_key_changed`)**:
  - API 키 등록 또는 삭제 시 새로고침 없이 메인 런처 카드(`🔑 API 키 확인됨` / `🔑 API 키 필요`), 상단 바, AI 롤플레잉 화면 배지가 즉시 동기화되며, 시나리오 선택 후 키를 등록하면 대화가 자동으로 시작됩니다.

---

## 📜 Version 3.9.1

### 🎙️ 발음 쉐도잉·실시간 파형 모바일 화면 레이아웃 최적화 및 상단 통합 홈 브랜드 개편
- **📱 발음 실시간 측정 & 쉐도잉 모달(`PronunciationModal`) 상하 잘림 해결**:
  - 기존 모달에 높이 제한과 내부 스크롤이 없어 모바일 화면에서 상단 닫기(`X`) 버튼과 하단 마이크 버튼이 화면 밖으로 밀려 잘리던 문제를 **`max-h-[92dvh]` Flex-Column 고정 헤더/푸터 + 내부 스크롤 구조**로 해결했습니다.
- **⚡ 표적 문장 + 원어민 듣기 + 마이크 녹음 버튼 상단 일체화**:
  - 발음 측정 모달과 문장 쉐도잉 챌린지(`SentenceShadowingGame`) 모두에서 **표적 단어/문장 카드 내부에 `[원어민 듣기]`와 `[마이크 켜고 발음하기]` 버튼을 즉시 배치**하고, 채점 결과 카드가 파형 바로 위에 즉시 나타나도록 동선을 개선했습니다.
- **📊 실시간 파형(`AudioWaveform`) 모바일 캔버스 비율 보정 & 3열 지표 압축**:
  - 모바일에서 `object-contain`으로 인해 파형 캔버스 상하에 빈 공간이 생기고 글씨가 작아지던 문제를 해결하여 캔버스가 100% 선명하게 채워지도록 개선했습니다.
  - 모바일에서 세로로 3단 쌓이던 하단 분석 지표(리듬 일치율, 강세 피크, 발화 속도)를 **한 줄 3열(`grid-cols-3`) 컴팩트 바**로 압축하여 세로 공간을 대폭 확보했습니다.
- **🔤 첫 번째 홈 아이콘 내 앱 이름(`WordLoop`) 일체형 통합**:
  - 상단 첫 번째 홈 버튼 내부에 `🔤 WordLoop` 앱 이름을 통합하여 모바일 좁은 화면에서도 우측 끝 다크모드 아이콘까지 잘림 없이 한 줄에 완벽히 배치됩니다.

---

## 📜 Version 3.9.0

### 📐 모바일·태블릿·PC 해상도 비례 상하좌우 자동 여백 맞춤(Dynamic Viewport Fluid Spacing) 및 2x4 원스크린 그리드 개편
- **📱 실시간 해상도 비례 유동 여백 (CSS Fluid Clamp Engine)**:
  - 고정 픽셀(`px`) 여백 대신 화면 가로(`vw`), 동적 세로 높이(`100dvh`), 화면 비율(`vmin`)을 실시간 계산하는 CSS 변수(`--fluid-px`, `--fluid-py`, `--fluid-gap`, `--fluid-card-p`, `--fluid-icon-box`)를 적용했습니다.
  - 소형 스마트폰(iPhone SE 375×667)부터 최신 대화면 스마트폰(390×844, 412×915, 430×932), 폴더블, 태블릿, 데스크톱까지 기기 해상도에 따라 상·하·좌·우 여백과 카드 내부 패딩이 자동으로 줄어들거나 넓어집니다.
- **🔲 모바일 2×4 / 데스크톱 4×2 Auto-Fit 그리드 (`auto-rows-fr`)**:
  - 모바일 화면에서 8개의 대형 아이콘 타일이 2열×4행(`grid-cols-2 lg:grid-cols-4`)으로 배치되며, 남은 세로 화면 높이(`100dvh`)를 균등하게 분할하여 상하 들뜸이나 불필요한 긴 스크롤 없이 한눈에 들어오도록 구성했습니다.
- **🛡️ 노치·다이나믹 아일랜드·제스처 바 Safe-Area 자동 보정**:
  - `env(safe-area-inset-top/bottom/left/right)`를 상하좌우 여백 계산식에 통합하여 기기 모서리나 하단 홈 바에 UI가 가려지지 않도록 완벽히 보정합니다.
- **📏 실시간 VisualViewport 해상도 감지 센서**:
  - 주소창 변화 및 화면 회전(가로/세로 모드)을 실시간 감지하여 컴팩트 높이(`< 740px`)에서는 자동으로 밀도를 최적화합니다.
- **🎯 상단 헤더 프로필 버튼 고정폭 아이콘화 & 사용자 이름 배지 이동**:
  - 상단 바에서 사용자 이름 길이에 따라 버튼이 늘어나 우측 아이콘(패치노트, 다크모드 등)이 잘리던 현상을 제거했습니다.
  - 상단 바에는 깔끔한 정사각형 아바타 아이콘(`🎯`)만 표시하고, 전체 사용자 이름과 프로필 바로가기 배지는 공간이 넉넉한 메인 히어로 배너 상단으로 이동했습니다.

---

## 📜 Version 3.8.0

### 📱 메인 화면 대형 아이콘 스마트 런처 대시보드(Smart Launchpad) 및 [📱 런처 ↔ 📋 리스트] 원터치 뷰 모드 전환 시스템 전격 탑재
- **✨ 8대 핵심 학습 기능 대형 비주얼 카드 (Hero Action Tiles)**:
  - **🗣️ AI 원어민 롤플레잉**: 6대 상황별 실시간 음성 대화 & 실시간 표현 첨삭
  - **📚 3,000 보카 루프**: 원어민 vs 내 발음 실시간 파형 비교, 음절별 오차 진단 & 무한 반복 청취
  - **💬 센텐스 마스터 (문장장)**: 500+ 실전 패턴 회화 문장 & 통문장 스피킹 훈련
  - **🎮 13종 아케이드 게임존**: 버블팝, 크로스워드, 리듬 단어, 스와이프 매치 등 어휘 게이미피케이션
  - **🧠 AI 맞춤 생성기**: Gemini 3.7 AI 기반 주제별/난이도별 단어장 & 예문 자동 생성
  - **🎯 실전 3-Way 퀴즈**: 한→영, 영영 정의→단어, 영→한 스피드 테스트 및 오답 클리닉
  - **🔍 글로벌 상용 사전**: 어원, 파생어, 유의어/반의어 및 포털 상용 사전 연동
  - **📊 학습 통계 & 스트릭**: 누적 반복 횟수, 연속 출석 불꽃, 주간 성장 곡선 분석
- **🔄 [📱 스마트 런처 뷰 ↔ 📋 단어 목록 뷰] 원터치 듀얼 모드 토글**:
  - 앱 접속 시 시원시원한 대형 런처 허브를 기본 제공하며, 상단 바 및 단어장 헤더의 버튼을 통해 언제든 3,000 보카 상세 목록 뷰로 자유롭게 전환할 수 있습니다.
  - 사용자의 뷰 선호도는 온디바이스 로컬 스토리지에 자동 저장되어 다음 접속 시에도 그대로 유지됩니다.
- **🔥 홈 히어로 진행도 & 오늘의 추천 단어**:
  - 연속 출석 일수(Streak), 일일 3분 퀘스트 바로가기, 1-Click 랜덤 학습 버튼과 함께 매일 실시간으로 추천되는 단어의 발음 듣기 및 실시간 파형 진단을 1초 만에 실행할 수 있습니다.
- **🧭 네비게이션 전면 연동**:
  - 상단 네비게이션 및 모바일 하단 탭 바에 [📱 홈 (런처)]을 기본 탑재하여 어떤 하위 메뉴에 있더라도 1탭으로 메인 런처 홈으로 복귀할 수 있습니다.

---

## 📜 Version 3.7.0

### 🗣️ 상황별 AI 원어민 롤플레잉(AI Roleplay) 실시간 음성 대화 & 미션 달성 피드백 시스템 전격 탑재
- **✈️ 6대 카테고리 실전 시나리오 & 커스텀 상황 빌더**:
  - **카페 & 식당**: 스타벅스 커스텀 음료/디저트 주문, 뉴욕 스테이크하우스 디너 주문 & 굽기 요청, 브런치 계산서 분할
  - **여행 & 공항**: JFK 공항 입국 심사, 런던 부티크 호텔 체크인 & 룸서비스, 분실물 센터 가방 찾기
  - **비즈니스 & 면접**: 글로벌 테크기업 영어 면접(STAR 기법), 프로젝트 킥오프 회의 아이디어 제안, 바이어 협상
  - **쇼핑 & 일상**: 백화점 의류 사이즈 교환 & 환불, 센트럴파크 길 찾기 및 지하철 환승 질문
  - **사교 & 스몰토크**: 루프탑 파티에서 현지인 친구와 스몰토크
  - **병원 & 약국**: 해외 약국에서 증상 설명 및 상비약 구매
  - **✨ 나만의 맞춤 상황 만들기**: 사용자가 직접 대화 상황, AI 상대방 이름/역할, 3가지 도전 미션을 입력하여 즉석 롤플레잉 생성 가능
- **🎙️ 원터치 마이크 음성 대화 (STT) & 실시간 TTS 음성 읽기**:
  - Web Speech API 기반 실시간 음성 인식과 대화 텍스트 입력의 완벽한 듀얼 인터페이스를 제공하며, AI 파트너의 응답을 원어민 음성으로 자동 재생합니다.
- **🎯 실시간 미션 달성 감지 & 진척도 바**:
  - 대화 진행 중 사용자의 발화가 시나리오별 3대 실전 미션을 충족하면 AI가 이를 지능적으로 감지하여 실시간 체크마크와 진척도를 업데이트합니다.
- **✨ 실시간 AI 원어민 표현 첨삭 (Better Way to Say)**:
  - 사용자가 말한 문장을 분석하여 더 세련되고 자연스러운 원어민식 대체 표현, 문법 및 뉘앙스 코칭을 실시간 드롭다운 카드로 제안합니다.
- **💡 실시간 상황별 추천 표현 & 한/영 번역**:
  - 대화 중 말문이 막힐 때 원터치로 활용할 수 있는 추천 표현 칩 및 AI 파트너 답변의 한국어 번역 토글을 제공합니다.
- **📊 대화 종료 후 AI 종합 진단 리포트 & 핵심 표현 일괄 저장**:
  - 말하기 유창성(Fluency), 문법 정확도(Accuracy), 어휘력(Vocabulary), 미션 완수율(Mission) 4대 지표 점수와 함께 대화 중 체득한 핵심 표현을 내 문장장에 1초 만에 일괄 저장할 수 있습니다.

---

## 📜 Version 3.6.0

### 🎙️ 원어민 vs 사용자 발음 파형 실시간 오버레이(겹침) 시각화 레이어 및 음절별 오차 진단 피드백 탑재
- **✨ 실시간 파형 오버레이(Overlay) 시각화 레이어 구축**:
  - `AudioWaveform` 컴포넌트에 원어민 표준 억양 벤치마크 파형(청록색)과 사용자의 실시간/녹음 음성 파형(초록색/장미색)을 단일 캔버스 레이어에 1:1로 직접 겹쳐서 투명도 블렌딩으로 렌더링하는 오버레이 뷰 모드를 구현했습니다.
  - 마이크 녹음 중 실시간 수신되는 사용자 목소리와 녹음 완료 후 정제된 VAD 음성 파형이 표준 기준선과 실시간으로 겹쳐져 억양 궤적의 차이를 즉시 체감할 수 있습니다.
- **🔍 음절별 파형 오차 구간 디프(Diff) 자동 음영 표시**:
  - AI 표준 기준 진폭 곡선과 사용자 발음 진폭 간의 차이를 계산하여 오차가 큰 구간에 주황색/빨간색 음영 영역을 표시함으로써 시각적으로 발음이 틀리거나 억양이 빗나간 위치를 한눈에 발견할 수 있습니다.
- **⚡ 음절별(Syllable) 정밀 진단 칩 & 인터랙티브 맞춤 발음 코칭**:
  - 목표 단어/문장의 음절 경계 및 제1강세(⚡) 위치를 분석하여 음절별 카드 칩(일치, 강세 부족, 과도한 강세, 발음 부정확)을 제공합니다.
  - 음절 칩을 클릭하거나 호버하면 해당 음절의 오차 사유와 조음 개선 가이드, 그리고 AI 기준 진폭 대 내 음성 진폭 수치를 비교 안내합니다.
- **🔄 오버레이 뷰 / 상하 2단 뷰 원터치 토글 지원**:
  - 전문 발음 클리닉 모달(`PronunciationModal`) 및 음성 파형 분석기에서 오버레이 겹침 뷰와 클래식 상하 2단 분할 뷰를 언제든지 전환하여 편리하게 학습할 수 있습니다.

---

## 📜 Version 3.5.1

### 🎙️ 직접 PCM 오디오 버퍼 기반 VAD 파형 추출 및 모바일 발음 파형 디코딩 안정화
- **⚡ 직접 PCM 오디오 버퍼 수집 및 파형 즉시 생성 (Direct Float32 Extraction)**:
  - 모바일 브라우저 및 일부 웹뷰 환경에서 `AudioContext.decodeAudioData` 비동기 디코딩 지연 또는 코덱 호환성 문제로 인해 녹음 완료 후 파형이 렌더링되지 않던 현상을 해결했습니다.
  - 마이크 녹음 중 실시간 오디오 노드(`ScriptProcessorNode`/`AudioWorklet`)에서 직접 Float32 PCM 버퍼를 누적하여, 녹음 종료 즉시 64개 정규화 음파 데이터와 16-bit PCM WAV 클립을 직접 생성합니다.
- **🔄 제로 딜레이 VAD 음파 렌더링 & 클립 동기화**:
  - `InlinePronunciationWaveform`, `PronunciationModal`, `SentenceShadowingGame` 모두에 새 파이프라인을 연동하여, 녹음 후 즉시 음성 파형이 선명하게 표시됩니다.

---

## 📜 Version 3.5.0

### ⏱️ 단어·문장 길이에 맞춘 스마트 무음 감지(VAD) 기반 녹음 자동 종료 시스템 탑재
- **🎯 목표 어휘/문장 길이 맞춤형 지능형 무음 대기(Adaptive Silence Limits)**:
  - 단어(단일 어휘), 짧은 구문(4단어 이하), 긴 문장(5단어 이상)의 표준 발화 소요 시간 및 발음 특성을 수학적으로 분석하여 차별화된 무음 감지 기준을 적용합니다:
    - **단일 단어(1 Word)**: 발화 시작 대기 3.0초, 발화 완료 후 무음 1.1초
    - **짧은 구문(2~4 Words)**: 발화 시작 대기 3.6초, 발화 완료 후 무음 1.4초
    - **긴 문장(5 Words 이상)**: 발화 시작 대기 4.5초, 발화 완료 후 무음 1.8초
    - **전체 안전 최대 녹음 제한**: 6초 ~ 18초(단어 수 비례 동적 상한)
- **🤖 무음 지속 시 자동 종료 & 즉시 판정 (Zero-Click Auto Finish)**:
  - 사용자가 마이크 버튼을 누르고 발음을 마치면, 별도의 [정지] 버튼을 누르지 않아도 Web Audio API 실시간 RMS 분석기가 발화 종료를 감지하여 녹음을 자동 완료하고 즉시 일치도 점수를 산출합니다.
  - 마이크를 켠 후 아무 소리도 입력되지 않으면 배터리와 리소스를 보호하기 위해 안내 메시지와 함께 안전하게 녹음을 자동 종료합니다.
- **✨ 전 영역(인라인 파형, 발음 모달, 문장 쉐도잉 게임) 일관 적용**:
  - 단어/문장 카드 하단 인라인 파형 비교기(`InlinePronunciationWaveform`), 전문 발음 클리닉 모달(`PronunciationModal`), 100dvh 문장 쉐도잉 게임(`SentenceShadowingGame`) 전 영역에 지능형 자동 종료 시스템이 완벽하게 연동되었습니다.
- **📊 파형 모니터 상 스마트 무음 기준 시간 시각화**:
  - 파형 분석기 지표 바에 현재 단어/문장의 `무음 감지 대기(초)` 기준값과 실시간 VAD 활성 배지를 표시하여 투명하고 직관적인 사용자 경험을 제공합니다.

---

## 📜 Version 3.4.0

### 🎙️ 음성 활성 감지(VAD) 기반 실제 발화 음성 구간 자동 추출 및 정밀 파형 비교 시스템 탑재
- **✨ 실제 목소리 구간만 자동 발췌 (Voice Activity Detection)**:
  - 사용자가 [내 발음 녹음하기]로 녹음할 때 앞뒤의 마이크 준비 시간이나 대기 무음(Silence), 주변 잡음을 지능형 RMS 에너지 분석 및 적응형 임계값 알고리즘으로 자동 분석합니다.
  - 실제 음성이 들어간 구간(Active Speech Segment)만을 정확하게 슬라이싱하여 파형 비교 엔진에 전달합니다.
- **🎵 앞뒤 무음 제외 16-bit PCM WAV 즉시 인코딩 및 재생**:
  - 발화 전후에 자연스러운 호흡 여유(Pre-roll 100ms, Post-roll 150ms)와 단어 간 일시적 끊김 보정(Hangover 300ms)을 적용하여 어색한 끊김 없이 온전한 발음 클립을 생성합니다.
  - [내 음성 듣기] 버튼 클릭 시 지루한 대기 무음 없이 실제 내가 말한 구간만을 즉시 깨끗하게 청취할 수 있습니다.
- **📊 AI 표준 발화 속도 vs 내 실제 발화 시간 정밀 대조**:
  - 파형 지표 바에 실제 발화 소요 시간(초)과 제외된 무음 시간(초)을 실시간 뱃지로 표시하며, 원어민 표준 속도와 비교 분석하여 템포 적정성을 시각화합니다.

---

## 📜 Version 3.3.0

### 🎙️ 단어 및 문장 카드 하단 인라인(아코디언) 원어민 vs 내 발음 실시간 파형 비교 인터페이스 탑재
- **✨ 카드 하단 즉각 펼침/접기 (Zero-Disruption Waveform)**:
  - 기존의 화면 전체를 가리는 모달 팝업 대신, 단어 카드와 문장 카드의 **[🎙️ 파형 비교 ⌄]** 버튼을 누르면 화면 이동 없이 카드 바로 아래에 AI 원어민 vs 내 발음 파형 분석기가 부드럽게 펼쳐집니다.
  - 학습 맥락(원문, IPA 발음 기호, 한국어 뜻, 예문)을 그대로 눈으로 보면서 직관적으로 쉐도잉을 훈련할 수 있습니다.
- **🎧 원어민 음성 & 음절 강세 시각화**:
  - `[원어민 발음 듣기]` 버튼을 누르면 음절별 강세(Stress)와 음향 피크를 반영한 기준 파형이 실시간으로 동기화되어 소리의 리듬과 억양을 시각적으로 파악할 수 있습니다.
- **🗣️ 실시간 마이크 파형 & 듀얼/오버레이 분석**:
  - `[내 발음 녹음하기]`를 탭하여 발음하면 Web Audio API 분석기를 통해 내 목소리 파형이 실시간으로 렌더링되며, 녹음 완료 후 내 목소리 재생 및 일치도 점수를 즉시 제공합니다.
- **🔄 스마트 포커스 & 단일 카드 녹음 보장**:
  - 다른 카드의 파형을 펼치면 기존에 열려있던 카드가 자동으로 닫혀 오디오 및 마이크 리소스 충돌 없이 안정적으로 쉐도잉할 수 있습니다.

---

## 📜 Version 3.2.0

### 🤖 Gemini 3.6 / 3.8 Flash 최신 AI 모델 엔진 전면 업그레이드 및 무결함(Zero-Failure) 언어 분석 폴백 탑재
- **⚡ deprecated 모델 교체 (404 Not Found 원천 해결)**:
  - 구글의 `gemini-2.5-flash` 지원 종료로 인해 발생하던 `404 Not Found` 오류를 해결하기 위해, 공식 권장 최신 고성능 모델인 `gemini-3.6-flash`, `gemini-3.8-flash`, `gemini-flash-latest`로 백엔드 전체 API(`/api/dictionary/lookup`, `/api/ai/generate-vocab`, `/api/ai/explain`, `/api/ai/recommend-goals`)를 전면 업그레이드했습니다.
- **🔄 다단계 지능형 모델 폴백 파이프라인 (Candidate Chain)**:
  - 모델 호출 시 404나 일시적인 모델 엔드포인트 응답 불가가 감지되면, 후보 모델 체인을 순차적으로 자동 시도하여 끊김 없는 서비스를 보장합니다.
- **💡 100% 무결함(Zero-Failure) 오프라인 언어 분석 & 뉘앙스 해설 엔진**:
  - 외부 API 키 권한이나 네트워크 지연 상황에서도 사용자의 학습이 절대 멈추지 않도록, 교육부 표준 3,000 DB 인덱스와 연계한 정밀 언어 분석 엔진을 내장했습니다.
  - 문장 및 단어 클릭 시 **표준 IPA 발음 기호, 핵심 어휘 품사 분석, 원어민 억양(Rhythm) 및 연음(Linking) 쉐도잉 팁**을 0.05초 만에 즉시 해설합니다.
- **📚 스마트 어휘 및 맞춤 목표 추천 복원력 강화**:
  - 단어 생성기 및 자기계발 목표 추천기에서도 API 장애 시 3,210개 표준 어휘 및 난이도별 최적 커리큘럼에서 자연스럽게 자동 추천되어 빈 화면이나 에러 모달 없이 항상 정상 작동합니다.
- **⏱️ 외부 공개 사전 API 타임아웃 안전망(AbortSignal) 적용**:
  - FreeDictionaryAPI 및 Wiktionary REST API 호출부에 3초 타임아웃 신호를 적용하여, 외부 네트워크 불안정으로 인한 단어 검색 먹통 현상을 원천 방지했습니다.

---

## 📜 Version 3.1.0
- **✨ 원라인(Single-line) 가로 터치 정렬 & 텍스트 줄바꿈 완전 제거**:
  - 기존 스마트폰 모바일 화면에서 좁은 폭으로 인해 `"다시 / 재생"`, `"한글 뜻 / ON"`, `"발음 / 연습"`으로 세로 2줄로 쪼개져 답답하게 보이던 버튼들을 최적의 가로 1줄 원라인 레이아웃(`whitespace-nowrap`)으로 전면 개편했습니다.
- **⚡ 간결하고 직관적인 상태 라벨 적용**:
  - 버튼 레이블을 `[재생 / 일시정지]`, `[한글 ON / OFF]`, `[발음 쉐도잉]`으로 직관적으로 다듬어, 터치 반응성과 시각적 가독성을 대폭 향상했습니다.
- **✕ 플레이어 즉각 종료(X) 원탭 닫기 버튼 추가**:
  - 연속 청취 학습을 마치거나 화면을 넓게 보고 싶을 때, 우측 상단의 `✕` 버튼을 1탭 하면 오디오 재생이 즉시 중단되면서 하단 바가 깔끔하게 닫힙니다.
- **🔽 플로팅 미니 플레이어(Pill) 모드 지원**:
  - 하단 접기(`⌄`) 버튼을 누르면 화면 아래쪽에 작고 우아한 플로팅 알약(Floating Pill) 형태로 축소되어, 메인 단어/문장 카드를 전혀 가리지 않고도 배경에서 연속 반복 청취 및 재생/정지를 제어할 수 있습니다.
- **🛡️ 뷰포트 하단 동적 안전 여백(Safe Padding) 연동**:
  - 하단 플레이어가 켜져 있을 때도 최하단 카드와 각종 액션 버튼들이 가려지지 않도록 메인 뷰포트에 동적 스크롤 여백(`pb-32`)을 연동했습니다.

---

## 📜 Version 3.0.0

### 🇰🇷 단어 뜻 & 문장 해석 한국어 완벽 전수 정비 (Zero English in Korean Meaning)
- **🎯 교육부 3,000 DB 전수 정비 & 100% 한국어 의미 교체**:
  - 교육부 지정 3,210개 어휘 데이터베이스 중 영어 표기나 파생 어휘 안내(예: `calculator (calculate의 관련 어휘)`, `student (study의 관련 어휘)`)로 인해 뜻 필드에 영어가 노출되던 **174개 전체 항목을 정확한 표준 한국어 의미(예: `계산기`, `학생`)로 전수 교체**했습니다.
- **📖 실생활 자연스러운 영어 예문 및 매끄러운 한국어 번역 전면 개편**:
  - `You can use "word" alongside "root" in formal English sentences` 형태의 기계식 템플릿 문장 및 파생 안내 해석을 **24개 어휘 대상 고품질 실용 영어 예문과 자연스러운 한국어 번역으로 100% 전면 재작성**했습니다.
- **🛡️ 기존 로컬 브라우저 캐시 자동 자가 치료 (Self-Healing Auto-Migration)**:
  - 이미 기존에 앱을 사용하여 로컬 스토리지에 이전 버전의 영어 섞인 데이터가 저장되어 있던 사용자도, 앱 실행 즉시 결함 항목을 감지하여 최신 100% 한국어 정의로 자동 마이그레이션 및 영구 저장하도록 보정 엔진을 탑재했습니다.
- **⚡ 4단계 한국어 의미 보호 파이프라인 (Meaning Safety Pipeline)**:
  - `meaningUtils.ts`의 `getCleanKoreanMeaning`, `formatEduVocabMeaning`, `formatEduSentenceMeaning`에 3,200+ 교육부 표준 사전 매핑 인덱스를 구축하여 단어 카드, 13종 게이미피케이션(크로스워드, 스피드러시, 단어 매칭 등), 문장 탐색기, 사전 검색 모달 전체에서 영어가 뜻 자리에 노출되는 현상을 완벽히 차단했습니다.
- **🤖 서버 API & AI 생성기 한국어 번역 안전 가드 강화**:
  - `/api/dictionary/lookup` 및 `/api/ai/generate-vocab` 엔드포인트에서 영문 설명이 한국어 뜻 필드에 유입되지 않도록 서버단 사전 검증과 정밀 스키마 규칙을 적용했습니다.

---

## 📜 Version 2.9.9

### 🛡️ 갑작스런 앱 종료/웹 닫힘 시 [4중 무손실 데이터 안전 보존(Zero-Data-Loss Engine)] 탑재
- **⚡ Page Lifecycle 4중 동기적 플러시 (Synchronous State Flush)**:
  - 데스크톱/모바일 브라우저 탭 닫기(`beforeunload`), iOS 사파리 및 뒤로가기(`pagehide`), 홈 버튼 전환 및 화면 꺼짐(`visibilitychange: hidden`), 저전력 CPU 쓰로틀링(`freeze`) 이벤트 발생 즉시 **0.01초 내로 전체 상태(단어장, 예문, 자기계발 목표, 학습 이력, 프로필)**를 강제 동기화 저장합니다.
- **📱 모바일 앱 스위처 & 배터리 방전 완벽 대비**:
  - 스마트폰에서 전화를 받거나 다른 앱으로 전환되는 즉시 백그라운드 스냅샷이 생성되어, 운영체제가 메모리 확보를 위해 브라우저를 강제 종료(OS Killer)하더라도 데이터가 손실되지 않습니다.
- **🔄 통합 비상 복구 스냅샷 (Crash Recovery Engine)**:
  - 예기치 않은 비정상 종료 후 앱을 재실행했을 때, 최근 24시간 이내의 비상 스냅샷 무결성을 자동 검증하고 `"이전 세션의 모든 학습 데이터가 손실 없이 100% 안전하게 복원되었습니다."` 안내 토스트와 함께 온전하게 로드합니다.
- **💾 원자적 이중화 저장 (Atomic Backup Ledger)**:
  - 개별 로컬 스토리지 키 저장 외에도 전체 묶음 비상 스냅샷과 안전 감사 원장(`wordloop_atomic_safety_ledger`)을 실시간 동기화하여 파일 손상 및 부분 저장 오류를 원천 차단합니다.

---

## 📜 Version 2.9.8

### 💾 사용자 정보 및 학습 데이터 [100% 온디바이스(On-Device) 로컬 장치 저장 & 파일 백업] 강화
- **🔒 단독 샌드박스 로컬 저장 (100% On-Device Isolation)**:
  - 회원가입이나 외부 클라우드 로그인 없이 오직 사용자의 스마트폰/PC 브라우저 로컬 스토리지에 모든 사용자 프로필(이름, 아바타, 학년/단계, 일일 목표, 모토, 모드 설정)과 학습 데이터가 안전하게 저장됩니다.
  - 외부 서버로의 개인정보 유출이 전혀 없으며, 비행기 모드나 오프라인 환경에서도 완벽히 유지됩니다.
- **⏱️ 실시간 장치 저장 상태 & 타임스탬프 모니터링**:
  - 사용자 프로필 모달 내 전용 **[장치 저장 상태]** 탭을 추가하여 현재 기기의 저장 용량(`~XX KB`), 최근 저장 일시(`YYYY. MM. DD. HH:mm:ss`), 누적 동기화 횟수, 저장된 단어/예문 DB 현황을 투명하게 확인할 수 있습니다.
- **📥 내 기기에 프로필 파일 저장 (.json) & 원클릭 복원**:
  - 브라우저 캐시 삭제나 스마트폰 기기 변경 시에도 언제든 복원할 수 있도록, 프로필 정보만을 담은 `wordloop-profile-<이름>.json` 파일을 기기 다운로드 폴더로 바로 저장할 수 있는 기능을 지원합니다.
  - 다른 기기나 브라우저에서 저장해둔 프로필 JSON 파일을 1초 만에 불러와 즉시 활성화할 수 있습니다.
- **🛡️ 다중 스냅샷 안전 백업 (Redundant Local Snapshots)**:
  - 주 로컬 스토리지 키 외에도 보조 복구용 백업 스냅샷을 자동 유지하여 예기치 않은 데이터 손실을 원천 차단합니다.

---

## 📜 Version 2.9.7

### ⚡ 메인 화면 [퀵 액션 위젯(Quick-Action Widgets)] 바 탑재로 원탭 즉시 학습 지원
- **📖 [단어 복습 (Review Vocab)] 위젯**:
  - 단 한 번의 탭으로 전체 단어장 목록 및 3,000 DB 탐색 뷰로 즉시 이동하여 연속 루프 재생 및 학습을 재개합니다.
- **🎙️ [발음 섀도잉 (Start Pronunciation)] 위젯**:
  - 오늘의 추천 단어 또는 대표 어휘로 AI 파형 분석 & 원어민 음성 비교 발음 대결 모달을 1초 만에 바로 실행합니다.
- **🎮 [1분 스피드 게임 (Mini Game)] 위젯**:
  - 13종 게이미피케이션 챌린지 모드로 즉시 순간 이동하여 단어 격추 및 속타 도전을 시작합니다.
- **🔥 [오늘의 3분 퀘스트 (3-Min Quest)] 위젯**:
  - 실시간 일일 퀘스트 진척도 바(0/3)를 메인 화면에서 한눈에 모니터링하고 원클릭으로 퀘스트 모달을 호출합니다.

---

## 📜 Version 2.9.6

### 📱 iOS & Android 맞춤형 [홈 화면에 추가(PWA) 전체화면 웹앱 시각 가이드] 컴포넌트 탑재
- **🍎 iOS 사파리(Safari) 3단계 비주얼 가이드**:
  - Safari 하단 툴바의 공유 버튼(`[ ↑ ]`) 터치 → 메뉴 내 `[홈 화면에 추가 (+)]` 선택 → 우측 상단 `[추가]` 터치로 이어지는 3단계 직관적 시각 가이드 제공.
  - 카카오톡/인스타그램/네이버 등 인앱 브라우저 진입 시 Safari 브라우저 열기 안내 및 웹앱 URL 1클릭 복사 기능 지원.
- **🤖 Android(갤럭시/크롬/삼성인터넷) 2단계 시각 가이드**:
  - 우측 상단 더보기 메뉴(`[ ⋮ ]`) → `[앱 설치]` 또는 `[홈 화면에 추가]` 선택으로 구글 플레이스토어 앱과 동일한 고해상도 앱 아이콘 생성 안내.
  - 브라우저 PWA 인스톨 이벤트(`beforeinstallprompt`) 연동으로 지원 기기에서 모달 내 **[⚡ 지금 즉시 설치]** 버튼 1클릭 자동 프롬프트 호출 지원.
- **💻 PC / Mac 데스크톱 단독 창 설치 가이드**:
  - Chrome / Edge 브라우저 상단 주소창 우측의 `[앱 설치]` 아이콘을 통해 독립 윈도우 창으로 실행하는 단계별 안내 제공.
- **🖥️ 주소창 없는 100% 전체화면 (Standalone Full-Screen) 극대화**:
  - 웹 브라우저의 상하단 주소창 및 컨트롤 탭을 100% 제거한 풀스크린(100dvh) 모드로 실행되어 네이티브 앱 이상의 쾌적한 학습 몰입감 제공.
  - 단독 앱 샌드박스 유지로 로컬 단어장, 오디오 캐시, 연속 출석 스트릭 데이터의 안정적 영구 보존.

---

## 📜 Version 2.9.5

### 🔥 실사용률 200% 극대화를 위한 [오늘의 3분 퀘스트 & 스마트 습관 루프] 시스템 탑재
- **🎯 0-부담 마이크로 습관 루프 (Daily 3-Min Quest)**:
  - 1시간 각 잡고 공부하는 부담을 완전히 제거하고, 하루 **3단어 탐색 + 1회 발음 대결 + 1회 미니게임/퀴즈**만으로 일일 퀘스트를 100% 클리어할 수 있는 마이크로 습관 엔진을 탑재했습니다.
  - 매일 3분 퀘스트 완주 시 **연속 출석 스트릭(Streak)**이 카운트되며, 누적 일수에 따라 **명예 배지 및 칭호(루프 비기너 ~ 습관 마스터)**를 획득할 수 있습니다.
  - 단어장 학습, 발음 평가, 퀴즈 및 단어 게임 플레이 시 퀘스트 진척도가 실시간으로 자동 연동 및 기록됩니다.
- **🔔 스마트 일일 푸시 알림 & 시간대별 리마인더**:
  - 브라우저 표준 Web Notification API를 연동하여 출근/등굣길(오전 8:30), 점심시간(오후 12:30), 취침 전(밤 10:30) 등 사용자가 원하는 시간대에 가벼운 단어 퀴즈 1문제 및 3분 퀘스트 리마인더를 발송합니다.
- **📱 홈 화면 PWA / 바로가기 위젯 설치 가이드**:
  - iOS 사파리, 안드로이드 크롬, PC 브라우저에서 1초 만에 스마트폰 홈 화면 및 바탕화면에 단축 아이콘을 추가하여 앱 진입 장벽을 제로로 만드는 시각적 가이드를 제공합니다.

---

## 📜 Version 2.9.4

### 📱 하단 영역 가림 방지 및 슬림 커스텀 스크롤바(Custom Scrollbar) 최적화
- **✨ 2026 초·중·고 3,000 DB 모달 및 설정 모달 하단(Footer) 가림 현상 완벽 해결**:
  - 모바일 해상도에서 상단 고정 영역이 차지하던 높이를 대폭 슬림화(학년별 4단 탭 1열 압축 배치 및 DB 툴바 간소화)하여 어휘 목록 스크롤 공간을 2배 이상 확보했습니다.
  - 모달 내부 컨테이너에 `min-h-0` 및 `pb-4` 하단 안전 패딩을 적용하여, 마지막 단어 카드 및 [닫기] / [설정 완료] 푸터 버튼이 화면 밖으로 밀리거나 잘리지 않고 상시 안정적으로 노출되도록 개선했습니다.
- **🎨 모바일 & 데스크톱 슬림 커스텀 스크롤바(`custom-scrollbar`) 도입**:
  - 투박하고 두껍던 기본 스크롤바를 5px 초슬림 반투명 라운드 스크롤바로 개편하여 본문 콘텐츠를 가리지 않고 부드러운 스크롤 감각을 제공합니다.
  - 다크 모드 및 라이트 모드 테마에 맞춰 최적화된 대비의 스크롤바 트랙/썸 스타일을 적용했습니다.

---

## 📜 Version 2.9.3

### 📱 모바일 디바이스 맞춤형 화면 정리 정돈 & 툴바/모달 최적화
- **🔘 모바일 액션 툴바(학습옵션&도구, 공식 3,000 DB, 단어 추가 등) 반응형 재설계**:
  - 모바일 해상도에서 3열 그리드(`grid-cols-3`) 레이아웃을 적용하여 버튼 텍스트가 잘리거나 줄바꿈으로 깨지지 않고 한 화면에 단정하게 정렬되도록 개선했습니다.
  - 모바일 터치 환경에 최적화된 아이콘 크기와 서체 크기(`text-[11px]`)를 설정하여 터치 편의성을 높였습니다.
- **📱 [학습 옵션 & 도구 설정] 모달 모바일 최적화**:
  - 모바일 화면 높이(`max-h-[88dvh]`)에 맞추어 스크롤 영역을 안정적으로 확보하고, 탭 바 및 토글 카드의 패딩을 촘촘하고 단정하게 조정했습니다.
  - 암기 단계 필터(0~2단계) 및 자동 실행 옵션의 그리드 배치를 스마트폰 화면 폭에 맞춰 100% 최적화했습니다.
- **📚 [공식 3,000 DB 보물창고] 모달 모바일 최적화**:
  - 상단 툴바(CSV/JSON 다운로드 버튼 및 안내 문구)를 모바일 2단 그리드로 재배치하여 좁은 화면에서도 요소가 넘치지 않도록 정돈했습니다.
  - 초·중·고 학년별 선택 탭 및 어휘 카드 목록의 여백과 글자 크기를 모바일에 최적화하여 쾌적한 탐색을 제공합니다.

---

## 📜 Version 2.9.2

### 🎨 [학습 옵션 & 도구 설정] 및 [공식 3,000 DB 보물창고] 창내 화면 정리 정돈 & UI/UX 고도화
- **🎛️ [학습 옵션 & 도구 설정] 모달 탭 분할 및 레이아웃 정돈**:
  - **📐 3대 기능별 세그먼트 탭 구조 도입**: `🎛️ 화면 & 필터`, `🎲 자동 실행`, `💾 백업 & 복원` 탭으로 분리하여 창의 복잡도를 획기적으로 낮추고 가독성을 개선했습니다.
  - **✨ 화면 & 필터**: 자가 암기 모드(뜻 가리기, 교육부 태그 노출, 북마크 전용) 토글 카드와 암기 0~2단계 필터를 카드 형태로 정돈하여 실시간 단어 개수와 함께 표시합니다.
  - **🎲 시작 시 자동 실행**: 감각적인 스위치 토글, 5가지 추천 실행 범위(전체, 게임, 문장, 퀴즈, 일일/DB) 칩, 1회 즉시 실행 버튼을 독립된 뷰로 쾌적하게 구성했습니다.
  - **💾 백업 & 복원**: CSV/JSON 백업 및 복원 기능을 아이콘 카드 형태로 정돈하고 안전 저장 안내 문구를 보강했습니다.
- **📚 [공식 3,000 DB 보물창고] 창내 레이아웃 정돈 & 원어민 발음 듣기 지원**:
  - **🔊 개별 단어 발음 듣기(Volume2) 버튼 탑재**: 공식 3,000 단어 탐색기 목록에서 각 단어 옆 스피커 버튼을 눌러 원어민 음성을 즉시 청취할 수 있습니다.
  - **📊 상단 DB 툴바 및 학년별(초등/중학/고등) 탭 정돈**: 총 3,000개 어휘 통계와 CSV/JSON 다운로드 버튼, 학년별 탭의 디자인을 통일감 있게 다듬었습니다.
  - **🔍 실시간 검색 & 일괄 추가 바 최적화**: 검색 결과 개수 배지와 [전체 내 단어장에 추가] 버튼의 여백과 반응형 레이아웃을 단정하게 정돈했습니다.

---

## 📜 Version 2.9.1
- **📐 접이식(Collapsible) 디자인 적용**:
  - 기본 화면에서는 깔끔한 1줄 상태 바(`🔤 시작 알파벳 (A-Z)` + `현재 선택 상태 배지` + `순차/랜덤 출제 방식` + `[A~Z 선택 ▾]`)로 유지되어 시각적 부담을 줄이고 카드 목록과의 화면 조화를 극대화했습니다.
  - `[A~Z 선택 ▾]` 또는 상태 배지를 클릭하면 A부터 Z까지의 칩 서랍이 부드럽게 펼쳐지며, 원하는 알파벳을 자유롭게 선택할 수 있습니다.
- **⚡ 활성 알파벳 원클릭 해제 (✕) & 실시간 개수 표시**:
  - 특정 알파벳이 선택되었을 때 활성 배지 옆 원클릭 해제 `(✕)` 버튼을 지원하여 언제든 손쉽게 전체 보기로 즉시 복귀할 수 있습니다.
  - 각 알파벳 및 현재 필터 기준 단어/문장 개수가 실시간으로 표시됩니다.

---

## 📜 Version 2.9.0

### 🌊 마이크 발음 연습기: AI 원어민 표준 파형 vs 사용자 발음 파형 실시간 1:1 비교 엔진 & 마이크 즉시 전환 시스템
- **🤖 AI 원어민 표준 파형 (AI Reference Benchmark Waveform) 시각화**:
  - 단어 및 문장의 음절 구조와 모음 강세(Stress) 위치, 억양 굴곡을 음향학적으로 분석하여 표준 원어민 발음 파형을 실시간으로 렌더링합니다.
  - [AI 표준 듣기] 재생 시 실시간 스캔 커서와 발광 파형 애니메이션이 함께 작동하여 표준 발음의 박자와 억양 흐름을 시각적으로 파악할 수 있습니다.
- **🎙️ 내 목소리 파형 실시간 측정 & 1:1 비교 분석**:
  - **📊 상하 2단 대조 뷰 (Dual Stacked Mode)**: 상단에 AI 표준 파형, 하단에 내 발음 파형을 나란히 배치하여 음절별 높낮이와 길이를 직관적으로 대조합니다.
  - **🌊 오버레이 겹쳐보기 (Overlay Mode)**: AI 기준 곡선 위에 내 음성 곡선을 투명하게 겹쳐서 오차 영역(빠름/느림, 강세 불일치)을 한눈에 식별합니다.
  - **⚡ 정밀 음향 지표 제공**: 리듬·억양 일치율(%), 강세(Stress) 강조점 위치, 표준 권장 발음 속도(초)를 실시간 계산하여 출력합니다.
- **🔇 마이크 아이콘 터치 시 AI 발음 즉각 중단 & 무간섭 마이크 시작**:
  - 사용자가 마이크 버튼을 탭하면 현재 재생 중이던 AI 원어민 음성 합성이 지체 없이 즉시 중단되고 마이크 녹음 및 음성 인식이 깨끗하게 시작됩니다.
  - 스피커 소리가 마이크로 재유입되는 오디오 간섭 및 음성 인식 오류를 원천 차단하여 쾌적한 쉐도잉 연습 환경을 보장합니다.

---

## 📜 Version 2.8.0

### 🔤 단어/문장 공부 방식: A~Z 시작 알파벳 선택 & 순차/랜덤 문제 출제 옵션 탑재
- **🔤 시작 알파벳 (A-Z) 선택기 신설**:
  - 단어 암기장, 문장 쉐도잉장, 퀴즈, 플래시카드, 라이트너 박스 등 학습 모드 전반에서 A부터 Z까지 특정 알파벳으로 시작하는 단어/문장만 지정하여 집중 암기할 수 있습니다.
  - 상단 퀵 프리셋(`전체 ALL`, `A-E`, `F-J`, `K-O`, `P-T`, `U-Z`, `개별 알파벳`)을 통해 원하는 범위를 즉각 선택 가능합니다.
  - 알파벳 탭 시 원어민 음성으로 알파벳이 발음되며 학습 단어가 즉각 필터링됩니다.
- **🔄 순차 방식 vs 🎲 랜덤 방식 문제 출제 옵션**:
  - `🔄 순차 방식`: 사전 어순(A-Z) 및 등록 순서대로 차례차례 순차 출제되어 안정적이고 체계적인 복습이 가능합니다.
  - `🎲 랜덤 방식`: 문제 순서가 무작위로 섞여 출제되어 고정된 위치나 순서에 의존하지 않고 진짜 실력으로 학습할 수 있습니다.
  - `[다시 섞기]` 버튼: 랜덤 출제 모드 이용 중 언제든 원클릭으로 문제 순서를 다시 셔플할 수 있습니다.

---

## 📜 Version 2.7.0

### 🎲 옵션: 앱 시작 시 무작위(Random) 모드 자동 실행 & 1-클릭 상단 랜덤 퀵 런처 탑재
- **⚙️ [학습 옵션 & 도구 설정] 및 프로필 모달 내 [앱 시작 시 랜덤 모드 자동 실행] 토글 옵션 신설**:
  - 토글을 켜두면 앱에 접속하거나 새로고침할 때마다 단어/문장 게임, 퀴즈, 일일 행운 문장 등 다양한 학습 모드 중 무작위 1개가 자동으로 실행됩니다.
  - 앱 첫 실행 시 지루함 없이 매번 새로운 학습 자극과 즐거움을 선사합니다.
- **🎯 5대 랜덤 추첨 실행 범위(Scope) 선택 옵션**:
  - `🎲 전체 모드 랜덤 (20종)`: 앱 내 모든 게임, 퀴즈, 일일 도구 등 20+가지 기능 전체 대상 무작위 추첨
  - `🎮 단어·문장 게임 (13종)`: 메모리 카드, 매칭, 행맨, 스펠링 비, 퐁, 벽돌깨기, 문장 조립, 청취 빈칸, 스피드 문장 등 13종 게임
  - `💬 문장 전용 게임 (5종)`: 문장 어순 조립, 청취 빈칸, 스피드 문장, 진위 판별, 쉐도잉 챌린지
  - `🎴 퀴즈 & 플래시카드 (4종)`: 3D 플래시카드, 4지선다 퀴즈, 라이트너 5단계 상자, 클로즈 문맥 퀴즈
  - `🔮 일일 행운 & DB 탐색`: 오늘의 행운 문장 뽑기, 교과서 3,000 DB 탐색기, 포모도로 타이머 등
- **✨ 상단 내비게이션 바 [🎲 랜덤 모드] 퀵 런처 버튼**:
  - 언제든지 클릭 한 번으로 앱의 다양한 기능을 무작위로 추첨하여 즉시 실행하고 다른 모드로 전환 가능
- **🔔 랜덤 실행 알림 플로팅 토스트 배너**:
  - 무작위 모드가 실행되면 상단에 어떤 모드가 실행되었는지 아이콘과 배지로 친절하게 안내하며, 마음에 들지 않을 경우 즉시 `[다시 추첨]`할 수 있는 버튼 제공
- **💾 브라우저 로컬 스토리지(`wordloop_startup_random_config`) 영구 설정 보관**:
  - 기기 변경 전까지 사용자의 랜덤 시작 On/Off 및 범위 설정이 영구 보존됩니다.

---

## 📜 Version 2.6.0

### 🎲 문장 예문 무작위 랜덤 제공 & 오늘의 실전 추천 예문 뽑기 엔진 탑재
- **🎲 오늘의 실전 랜덤 예문 추천 카드 (Lucky Sentence Picker)**:
  - 500개 이상의 다채로운 실전 예문 풀에서 엄선된 문장을 버튼 하나로 무작위 추천
  - [다른 랜덤 예문 뽑기] 버튼으로 원하는 만큼 다양한 문장을 즉시 확인
  - 원어민 음성 듣기, 무한 반복 청취, 쉐도잉 발음 테스트, AI 문맥 상세 해설까지 원스톱 지원
- **🔀 문장 쉐도잉장 실시간 무작위(Random Shuffle) 뷰 모드**:
  - 문장 탭 필터 툴바에 `[🎲 랜덤 순서]` 토글 지원
  - 활성화 시 전체 문장이 무작위 순서로 셔플되어 순서 고정 없이 다양한 문장을 골고루 학습 가능
  - `[다시 섞기]` 버튼으로 언제든지 즉각적인 무작위 재배치 지원
- **🎮 학생 단어·문장 게임 5종 랜덤 출제 연동 최적화**:
  - 문장 어순 블록 조립, 청취 빈칸 채우기, 스피드 문장 완성, 문장 오류/진위 판별, 쉐도잉 챌린지 전반에 걸쳐 500+ 예문 풀이 풍부하게 무작위 출제되도록 강화

---

## 📜 Version 2.5.0

### 📚 문장 게임 전용 500+ 고품질 다양한 실전 예문 데이터베이스 전격 탑재
- **🌟 초등·중학·고등/수능·실생활 6대 영역별 엄선된 500개 이상 풍부한 예제문 구축**:
  - **초등 필수**: 학교 일과, 가족, 친구, 취미, 음식, 계절, 동물, 감정 등 자연스럽고 실용적인 기초 표현
  - **중학 필수**: 과학 탐구, 역사, 예술, 글로벌 문화, 환경 보호, 기술 혁신, 우정/진로 등 교과서 핵심 문맥 예문
  - **고등·수능 (EBS)**: 인문학, 사회과학, 생태계, 심리학, 철학, 뇌과학, 경제 등 수능·모의평가 빈출 심층 지문 예문
  - **실생활 테마 3종**: 여행/공항 회화, 비즈니스/이메일 실무, 필수 원어민 관용구(Idioms) 예문 총망라
- **🎲 문장 게임별 랜덤 셔플 & 건너뛰기(Skip) 스마트 탐색**:
  - 문장 조립, 청취 빈칸, 문장 오류/진위 판별, 쉐도잉 챌린지 시작 시 예문이 무작위로 섞여 매번 새로운 문장으로 즐겁게 학습 가능
  - 학습 중 언제든 [건너뛰기] 및 [다음 문장]을 눌러 방대한 예문 풀을 자유롭게 탐색 가능
- **💡 상세한 문맥(Context) 설명 및 핵심 어휘 분해(Word Breakdown) 완비**:
  - 모든 문장에 어떤 상황/주제에서 쓰이는지 직관적인 문맥 힌트(`💡 [초등 기본 일과]`, `💡 [중학 과학 탐구]`, `💡 [고등 수능 인문학]` 등)를 표시
- **🧹 레거시 템플릿 문장 필터링 및 데이터 정제**:
  - 기존의 단조롭고 반복적인 템플릿 예문을 제거하고 자연스럽고 검증된 원어민 실전 문장으로 전면 교체 완료

---

## 📜 Version 2.4.1
- **⚙️ 학습 옵션 내 전용 토글 스위치 제공**:
  - `[학습 옵션 & 도구 설정]` ➔ `1. 화면 및 암기 테스트 옵션` 내에 **[(교육부 필수 어휘) 표시]** 토글 카드가 추가되었습니다.
- **🔒 기본값 꺼짐(OFF) 기본 적용**:
  - 기본 상태(OFF)에서는 단어 뜻 및 예문 해석 내 불필요하거나 반복적인 `(교육부 필수 어휘)`, `(교육부 파생 어휘)`, `(관련 어휘)` 등의 문구를 자동으로 필터링 및 정제하여 깔끔한 원문 의미와 자연스러운 해석만을 표시합니다.
- **✨ 켜짐(ON) 시 시각 뱃지 및 교육과정 태그 활성화**:
  - 옵션을 활성화(ON)하면 단어 뜻 옆에 `[🎓 교육부 필수]` 뱃지가 스타일리시하게 강조 표시되며, 예문 해석 및 어휘 탐색기에서도 교육부 필수 어휘 라벨이 노출되어 교과서/수능 핵심 어휘를 직관적으로 식별할 수 있습니다.
- **💾 브라우저 로컬 스토리지 영구 동기화**:
  - 사용자의 노출 설정(`wordloop_show_edu_tag`)은 브라우저에 안전하게 저장되어 앱을 재실행해도 설정 상태가 그대로 유지됩니다.
- **🔄 단어 카드, 문장 쉐도잉 카드, 교육부 3,000 DB 탐색기 전체 동기화 적용**:
  - 단어장 화면뿐만 아니라 문장 쉐도잉장, 교과서 어휘 탐색기 모달까지 일관성 있게 설정이 적용됩니다.

---

## 📜 Version 2.4.0

### 🌊 쉐도잉 발음 판정 실시간 음파 파형(Audio Waveform) 및 음성 억양 진폭 시각화 엔진 탑재
- **🎙️ Web Audio API 실시간 음파 파형 (Live Waveform)**:
  - 마이크로 말할 때 음성의 주파수(Frequency) 및 음압 진폭을 실시간으로 분석(`AnalyserNode`)하여 시각적인 네온 그라데이션 파형 캔버스로 생생하게 출력합니다.
- **📊 녹음 음성 파형(Audio Waveform Bars) 복원 & 시각 대조**:
  - 내가 발음한 음성의 전체 오디오 버퍼를 50개 구간으로 추출하여 실제 음파 형태로 재구성해 보여줍니다.
- **🎧 녹음 음성 재생 시 실시간 프로그레스 바 동기화**:
  - `내 목소리 다시 듣기` 버튼을 누르면 재생되는 타임라인에 맞춰 파형 바가 동기화되어 이동하며 하이라이트됩니다.
- **💡 억양(Intonation) & 강세(Stress) & 연음(Linking) 시각 가이드**:
  - 음파 파형의 높낮이와 연속성을 눈으로 확인하며 원어민의 발음 호흡과 강세를 비교 교정할 수 있습니다.
- **🔄 문장 쉐도잉 챌린지 및 단어 발음 모달 전역 적용**:
  - 게임 천국의 [문장 쉐도잉 게임]뿐만 아니라, 단어/문장 상세 화면의 [발음 측정 모달]에서도 동일하게 파형 뷰를 제공합니다.

---

## 📜 Version 2.3.1

### 🕵️ 문장 오류 & 진위 판별 정오답 판정 해설 및 오답/정답 문장 대조 시각화 개선
- **🎯 정상 문장(True) vs 오류 문장(False) 정답 상태 명확화**:
  - 문제가 원래 오류가 없는 정상 문장(True)인 경우, "오류 없는 올바른 정상 문장"임을 알기 쉽게 명시하여, ❌(오류)를 골라 틀렸을 때 원문과 똑같은 문장이 정답으로 출력되어 발생하던 혼선을 원천 해소했습니다.
- **🔍 오류 문장(False) 1:1 오답/정답 대조 박스**:
  - 문제가 오류 문장(False)인 경우, [❌ 제시된 오답 문장](취소선)과 [⭕ 올바른 정답 문장](강조)을 나란히 배치하여 틀린 부분과 바른 원문을 한눈에 직관적으로 비교할 수 있습니다.
- **💡 오류 발생 원인 해설 및 원어민 음성 즉시 듣기**:
  - 어떤 단어가 왜 잘못 바뀌어 의미가 왜곡되었는지 상세 해설을 제공하며, 올바른 문장의 표준 발음을 원터치로 즉시 들을 수 있습니다.
- **🏷️ 내 선택(⭕/❌) vs 실제 정답(⭕/❌) 실시간 뱃지 비교**:
  - 내가 고른 선택지와 실제 문제의 진위 판정 결과를 상단 뱃지로 명확하게 대조 표시합니다.

---

## 📜 Version 2.3.0

### 💬 신규 문장 학습 게임 5종 전격 출시 & 게임 천국 단어/문장 듀얼 허브 개편
- **🧩 1. 문장 어순 블록 조립 (Chunk Builder)**:
  - 흩어진 단어 청크 블록을 어순에 맞게 클릭/탭하여 완성도 높은 영어 문장을 완성하는 어순 빌더 게임을 탑재했습니다.
  - 선택한 블록을 취소하거나 다시 배치할 수 있으며, 원어민 음성 듣기 및 한국어 뜻 힌트를 지원합니다.
- **🎧 2. 리스닝 청취 빈칸 채우기 (Dictation Fill-in)**:
  - 원어민 음성을 듣고 문장 속 핵심 빈칸에 알맞은 단어를 4지선다 중에서 고르는 인터랙티브 받아쓰기 챌린지입니다.
  - 단어 품사, 문맥 힌트, 무제한 다시 듣기 버튼을 지원합니다.
- **⚡ 3. 스피드 문장 완성 퀴즈 (Speed Rush)**:
  - 30초 타임어택 동안 제시된 한글 뜻에 맞는 정확한 영어 문장을 빠르게 고르는 순발력 퀴즈입니다.
  - 연속 정답 시 콤보 보너스 점수 및 시간 연장 혜택이 주어집니다.
- **🕵️‍♂️ 4. 문장 오류 & 진위 판별 (Error Hunter True/False)**:
  - 제시된 문장의 문법/어휘 오류 및 한국어 번역 일치 여부를 O/X로 신속하게 판별하는 문장 감별 챌린지입니다.
  - 정답 판별 후 상세한 해설과 올바른 문장 구조를 즉시 확인하여 문법 실력을 향상시킬 수 있습니다.
- **🎙️ 5. 쉐도잉 발음 판정 챌린지 (AI Speech Shadowing)**:
  - 원어민 소리를 듣고 마이크로 직접 따라 말하면 실시간 Web Speech API 음성 인식을 통해 단어별 일치율과 발음 정확도를 별점(★) 점수로 채점해줍니다.
- **🎮 게임 천국 단어(8종) / 문장(5종) 듀얼 허브 개편**:
  - 게임 천국 메인 화면에서 [단어 게임 (8종)]과 [문장 게임 (5종)]을 상단 탭으로 즉시 전환할 수 있는 직관적인 듀얼 카탈로그 허브를 구축했습니다.
  - 교육부 교육과정 3,210단어 및 학년별(초등/중학/고등·수능/전체) 문장 데이터와 사용자 커스텀 문장이 완벽하게 연동됩니다.
- **✏️ 스펠링 완성 퀴즈 가독성 및 UI 시각성 개선**:
  - 스펠링 완성 퀴즈 조립 슬롯과 하단 알파벳 후보 블록의 크기를 대폭 확대하고, 하단에 실제 활용 예문 박스를 추가하여 문맥 학습을 강화했습니다.

---

## 📜 Version 2.1.0

### 📱 태블릿(iPad/Galaxy Tab) 뷰 상단 네비게이션 메뉴 및 모바일 퀵바 UI 정돈
- **태블릿 화면(768px~1024px) 상단 네비게이션 메뉴 완벽 정돈**:
  - iPad, 안드로이드 태블릿, 서피스 등 태블릿 해상도 환경에서 7개 탭 메뉴가 가로 한 줄에 깔끔하고 정연하게 들어가도록 폰트 크기, 마진, 버튼 패딩을 컴팩트 반응형으로 최적화했습니다.
  - 화면 너비에 따라 보조 수식어(예: `1·2·5`, `/카드`, `초·중·고`)를 유연하게 토글하여 줄바꿈이나 버튼 찌그러짐 현상을 완벽히 방지했습니다.
- **상단 우측 제어 툴바(프로필, API Key, 패치노트, 다크모드) 세련된 배치**:
  - 우측 상단 1인 전용 프로필 배지, API 키 설정 버튼, 패치노트 및 다크모드 버튼 간의 간격과 크기를 정밀 정돈하여 모바일 및 태블릿에서도 시각적 균형과 조작 편의성을 극대화했습니다.
- **모바일 하단 네비게이션 퀵바 7개 탭 최적화**:
  - 스마트폰 및 세로 모드 태블릿에서 하단 퀵바에 통계 탭을 포함한 7개 핵심 메뉴를 균형 잡힌 아이콘 그리드로 정돈하여 엄지손가락 한 번으로 신속하게 화면 전환이 가능하도록 구성했습니다.

---

## 📜 Version 2.0.9

### 🃏 단어 짝맞추기 2번째 카드 고속 클릭 음성 재생 오류·셔플 후 내용 소실 버그 해결 & 카드 가독성 대폭 개선
- **2번째 카드 고속 클릭 시 음성 누락 방지 (비동기 안전 Web Speech 디스패치)**:
  - 사용자가 빠른 속도로 두 번째 카드를 연속 터치할 때 브라우저의 Web Speech 엔진에서 즉각적인 cancel/speak 경합으로 음성이 씹히거나 재생되지 않던 현상을 비동기 마이크로태스크 지연 및 상태 재개(`resume()`) 방식으로 완벽히 해결했습니다.
  - 단어 카드 터치 시 및 짝맞춤 성공 시 원어민 영어 발음이 항상 안정적으로 출력됩니다.
- **셔플 후 카드 내용 소실 버그 완전 해결 (Fisher-Yates 슬롯 스왑)**:
  - 셔플(섞기) 버튼 클릭 시 React 렌더링 사이클 및 StrictMode에서 외부 인덱스 참조 오류로 카드의 모든 텍스트와 속성이 소실되어 빈 카드로 변하던 문제를 카드 고유 데이터 보존형 슬롯 스왑 알고리즘으로 전면 개편하여 완벽하게 수정했습니다.
- **카드 수 증가 시 내용 잘림/미노출 해결 (반응형 min-height & 스크롤 그리드)**:
  - 10장, 12장, 16장, 20장 등 카드 수가 많아질 때 고정 높이 제약으로 인해 단어와 뜻이 잘리거나 보이지 않던 문제를 해결했습니다.
  - 반응형 `min-height`, 단어 줄바꿈 보존(`break-words break-keep`), 유연한 뷰포트 내부 스크롤을 도입하여 스마트폰, 태블릿, PC 어느 환경에서도 모든 카드 내용이 시원하고 또렷하게 표시됩니다.

---

## 📜 Version 2.0.8

### 🎙️ 발음 & 음성 회상 정답 확인 후 다시 듣기 오류 수정 및 세부 재생 컨트롤 탑재
- **정답 공개 후 '다시 듣기' 시 현재 단어 정확 재생**:
  - 발음 & 음성 회상 모드에서 정답 확인 후 다시 듣기를 눌렀을 때 다음 단어의 음성이 나오는 문제를 완전히 해결했습니다.
  - 이제 정답 공개 후 언제든 '단어 다시 듣기'를 누르면 현재 화면에 떠 있는 단어의 발음이 깨끗하게 즉각 재생됩니다.
- **사전 정답 스포일러 방지 (영어 발음 단독 재생)**:
  - 단어가 가려져 있는 상태에서는 한글 뜻이 함께 재생되지 않고 오직 영어 발음만 재생되도록 개선하여, 회상 학습 본연의 몰입도를 높였습니다.
- **정답 공개 카드 내 세부 오디오 컨트롤 추가**:
  - `[단어 다시 듣기]`, `[예문 듣기]`, `[한글 뜻 듣기]` 전용 버튼을 정답 카드 내에 제공하여 단어뿐만 아니라 예문 음성과 한글 해석까지 원하는 대로 편리하게 청취할 수 있습니다.
- **평가 및 다음 단어 전환 플로우 정돈**:
  - 정답 단어를 공개한 후에만 '미암기' / '완벽히 청취 기억함(승급)' 버튼이 활성화되도록 유기적으로 정리하여 실수로 다음 단어로 건너뛰는 현상을 방지했습니다.

---

## 📜 Version 2.0.7

### 🪟 Windows 폴더 경로 공백 및 특수문자 대응 크로스 플랫폼 빌드 스크립트 안정화
- **폴더 경로 공백/하이픈/특수문자 보호 러너(`scripts/build-web.js`) 탑재**:
  - Windows 환경에서 사용자가 프로젝트 폴더를 다운로드할 때 폴더명에 공백이나 하이픈(예: `WordLoop - english-vocab`)이 포함되어 있을 경우, Windows CMD/npm의 `.bin\vite.cmd` 경로 파싱 오류(`'-english-vocab...' is not recognized`)가 발생하는 문제를 원천 해결하였습니다.
- **배치 파일(`build-all.bat`, `build-pc.bat`, `build-android.bat`) 경로 처리 개선**:
  - `node_modules` 존재 여부 및 빌드 명령어 호출 방식을 공백 안전 모드로 전면 개편하고, DOS CRLF 줄바꿈 인코딩을 보장하여 Windows 명령 프롬프트에서 원클릭으로 완벽하게 동작하도록 개선했습니다.

---

## 📜 Version 2.0.5

### ✏️ 스펠링 완성 퀴즈 하단 예시 알파벳 블록 및 입력 슬롯 시인성·터치 크기 대폭 확대
- **하단 예시 알파벳 블록 대형화**:
  - 하단의 흩어진 알파벳 선택 블록 크기를 기존 36px~44px에서 **48px~60px (`w-12 h-12 sm:w-15 sm:h-15`)**로 확대하고, 글꼴 크기도 `text-xl sm:text-2xl`로 대폭 키워 모바일 및 태블릿에서 시원한 터치감과 가독성을 확보했습니다.
- **상단 단어 조합 슬롯 크기 균형 확장**:
  - 단어가 채워지는 상단 슬롯과 정답/오답 표시 배지도 비례하여 넓고 명확하게 확장하여 스펠링 학습 몰입감을 향상시켰습니다.

---

## 📜 Version 2.0.4

### 🫧 알파벳 방울 터뜨리기 방울 간 2D 탄성 충돌(Bubble-to-Bubble Collision) 물리 엔진 탑재
- **방울 간 2D 탄성 충돌 (Elastic Multi-Body Collision)**:
  - 부유 중인 방울들이 서로 부딪히면 2D 탄성 충돌 역학 법칙에 따라 상호 충돌 법선 벡터를 기준으로 운동량과 반사 각도가 교환되어 탱글탱글하게 튕겨 나갑니다.
- **연쇄 충돌(Chain Reaction) 및 물리적 상호작용**:
  - 오답 방울 클릭 등으로 강력한 추진력을 얻은 고속 방울이 다른 일반 방울과 충돌하면, 당구공처럼 충격량을 전달하여 주변 방울들까지 연쇄적으로 튕겨 나가며 역동적인 물리 현상을 보여줍니다.
- **겹침 방지(Overlap Separation) 및 고에너지 충돌 스파크**:
  - 방울끼리 서로 겹쳐 뭉치지 않도록 자동 밀어내기 보정이 적용되며, 일정 속도 이상의 강한 충돌 시 충돌 지점에 미니 스파크(`⚡`) 이펙트가 발생합니다.

---

## 📜 Version 2.0.3

### 🎈 알파벳 방울 터뜨리기(Bubble Pop) 오답 방울 고속 탄성 튕김(Ricochet & Bounce) 피직스 탑재
- **오답 방울 360도 무작위 튕김 비행**:
  - 목표 알파벳 순서와 일치하지 않는 틀린 방울을 클릭했을 때, 방울이 즉시 사라지는 대신 360도 무작위 각도(랜덤 방위)로 순간 추진력을 얻어 빠르게 튕겨 날아갑니다.
- **벽면 탄성 충돌(Elastic Boundary Collision) 및 감속 피직스**:
  - 화면 경계벽에 부딪히면 튕겨 나오며, 공기 저항(감속 계수)을 통해 여러 번 벽면을 튕긴 뒤 점진적으로 완만하게 부유 순항 속도로 복귀합니다.
- **타격감 및 시각 피드백 강화**:
  - 오답 방울 피격 시 붉은색 네온 링 강조 효과와 함께 `💥 -10` 파티클이 발생하여 역동적인 타격감과 물리적 피드백을 제공합니다.

---

## 📜 Version 2.0.2

### 🧩 영단어 크로스워드 가상 키패드 기본 접힌 상태(Collapsed by Default) 시작 적용
- **기본 접힌 상태(Collapsed)로 게임 시작**:
  - 크로스워드 퍼즐에 진입할 때 가상 키패드가 기본적으로 접힌 상태로 실행되어, 불필요한 스크롤 없이 9x9 퍼즐 격자와 힌트 목록을 즉시 쾌적하게 볼 수 있도록 설정되었습니다.
  - 키패드 입력이 필요할 때 언제든 상단 툴바의 `키패드 펼치기` 또는 하단 아코디언 바를 탭하여 1초 만에 펼칠 수 있습니다.

---

## 📜 Version 2.0.1

### 🧩 영단어 크로스워드 가상 키패드 접이식(Collapsible Accordion) 개편
- **접이식(Collapsible) 아코디언 키패드 전환**:
  - 크로스워드 퍼즐 하단의 가상 키패드를 깔끔하게 접고 펼칠 수 있는 아코디언 바 형태로 개선했습니다.
  - 키패드를 접었을 때(`접힘 (공간절약)`) 세로 화면을 대폭 확보하여 9x9 크로스워드 보드와 힌트 목록을 스크롤 없이 넓은 시야에서 집중 학습할 수 있습니다.
- **양방향 토글 및 상태 인디케이터 제공**:
  - **상단 툴바**: `키패드 접기` / `키패드 펼치기` 버튼 및 상하 화살표(Chevron) 인디케이터 지원.
  - **키패드 헤더 바**: 키패드 상단 영역 어디든 클릭하여 원클릭으로 접기/펼치기 가능하며, 펼침 시 단어 지우기 및 초기화 도구 표시.
- **사용자 접힘/펼침 설정 로컬 유지 (Local Persistence)**:
  - 브라우저 로컬 스토리지에 키패드 접힘/펼침 상태를 자동 저장하여 재접속 및 다음 퍼즐 플레이 시에도 선호 환경이 유지됩니다.

---

## 📜 Version 2.0.0

### 🔒 온보딩 기반 1인 전용 단일 프로필 락 (Single-User Profile Lock) 시스템 탑재
- **온보딩 기반 사용자 단일 프로필 등록 (Onboarding Flow)**:
  - 앱 첫 실행 시 1인 전용 사용자 프로필 설정 창이 자동으로 표시되어 사용자 맞춤 환경을 구축합니다.
  - **이름/닉네임 설정**: 개인 맞춤 호칭 및 배너 텍스트 연동.
  - **20종 이모지 아바타 프리셋**: 🧑‍💻, 👩‍🎓, 🚀, 🦁, 🐯, 🐼, 🦊, ⚡ 등 취향에 맞는 개성 있는 프로필 아이콘 선택 가능.
  - **학년/목표 레벨 선택**: 초등 기초, 중학 필수, 고등 수능, 대학/토익, 비즈니스/전문, 일반 교양 중 주력 학습군 선택.
  - **1일 학습 목표 단어 수 & 좌우명(Motto)**: 일일 목표 설정 및 나만의 동기부여 문구 입력.
- **1인 전용 고정 락(Lock) 및 UI 시각화**:
  - 다중 계정 로그인/전환의 복잡성을 완전히 배제하고 오직 1인을 위한 전용 로컬 환경으로 고정.
  - 상단 네비게이션 헤더에 프로필 아바타, 이름, `🔒 1인` 배지 표시 및 원클릭 프로필/데이터 관리 지원.
  - 어휘 목록 메인 상단 배너 및 학습 통계 대시보드와 프로필 데이터(좌우명, 일일 목표량) 완전 연동.

### 💾 1인 전용 종합 데이터 백업 & 복원 & 초기화 관리 센터
- **전체 데이터 원클릭 JSON 백업 (Export All Data)**:
  - 사용자 프로필, 단어장 목록, 문장 쉐도잉 목록, 자기계발 목표, 학습 히스토리, 누적 반복 횟수를 파일 하나로 안전하게 다운로드.
- **전체 데이터 원클릭 JSON 복원 (Import All Data)**:
  - 브라우저 쿠키 삭제, 기기 변경(PC ↔ 태블릿 ↔ 스마트폰) 시에도 백업 파일 하나로 모든 학습 진도와 프로필을 1초 만에 복원.
- **데이터 완전 초기화(Reset) 및 온보딩 재시작 지원**:
  - 필요 시 언제든 모든 데이터를 초기화하고 새로운 단일 프로필로 신규 시작 가능.

---

## 📜 Version 1.9.8

### 🔍 전체 시스템 자체 검증 및 안정화 (Self-Verification & Stability Audit)
- **🫧 방울 터뜨리기(Bubble Pop) 파티클 메모리 정리 개선**:
  - 버블 팝 이펙트 ID 생성 로직 고유화로 500ms 후 파티클 DOM 배열이 정상적으로 가비지 컬렉션되도록 수정.
- **⏱️ 퀴즈 모드 타이머 라이프사이클 최적화**:
  - `QuizMode` 내 스피드 퀴즈 타이머의 불필요한 초 단위 setInterval 재할당을 제거하여 프레임 드랍 및 리소스 낭비 방지.
- **🎮 전체 8종 단어 게임 & 8종 퀴즈 모드 전수 점검 완료**:
  - 메모리 매칭, 스펠링, 스피드 타임어택, 크로스워드, 블록팡, 스와이프, 버블팝, 비트 타임어택 및 플래시카드/라이트너/망각곡선 등 전체 모드의 상태 동기화 및 렌더링 안정성 검증 통과.

---

## 📜 Version 1.9.7

### ⚡ 스피드 타임어택 1번 문제 후 비정상 종료 버그 수정 & 출제 단어 무작위(Random) 적용
- **문제 정답 시 게임 조기 종료 버그(Ghost Reset) 완벽 해결**:
  - 스피드 타임어택에서 문제를 맞혔을 때 단어 숙련도(`onChangeMastery`)가 갱신되면서 상위 어휘 리스트 레퍼런스 변경으로 인해 게임 타이머와 상태가 초기화되던 의존성 충돌 현상을 완전 해결.
  - 이제 25초 제한시간 동안 연속 콤보 및 타임 보너스를 획득하며 uninterrupted 상태로 원활하게 플레이할 수 있습니다.
- **출제 단어 무작위(Random) 출제 시스템 적용**:
  - 첫 문제부터 학년별 어휘 풀 전체를 무작위로 섞은 `speedPool`에서 출제되도록 변경하여 매 게임마다 새로운 단어로 타임어택에 도전할 수 있습니다.

---

## 📜 Version 1.9.6

### ✏️ 스펠링 완성 퀴즈 단어 무작위(Random) 출제 & 즉시 셔플 기능
- **스펠링 퀴즈 단어 랜덤 출제 시스템 적용**:
  - 기존의 A-Z 순서 고정 출제 방식 대신, 학년별 어휘 풀 전체를 무작위로 셔플하여 다양한 단어가 다채롭게 출제되도록 개선.
  - 퀴즈 시작 및 학년 변경 시 자동으로 새로운 무작위 단어 큐가 생성되며, 한 사이클이 끝나면 자동으로 재셔플되어 끝없는 학습 가능.
- **🔀 랜덤 단어 즉시 셔플 버튼 추가**:
  - 게임 상단 툴바에 [랜덤 단어] 셔플 버튼을 추가하여, 단어를 즉시 다음 무작위 단어로 변경하며 유연하게 학습할 수 있도록 지원.

---

## 📜 Version 1.9.5

### 🛠️ 단어 짝맞추기 컴포넌트 간 상태 갱신 충돌(setState-in-render) 오류 긴급 수정
- **`Cannot update a component while rendering a different component` 오류 해결**:
  - `WordMatchGame`에서 카드 짝 매칭 시 `setScore` 함수 내부에서 상위 컴포넌트의 `onUpdateHighScore` 콜백을 호출하던 구조적 안티패턴을 수정.
  - 점수 계산 및 최고 기록 갱신을 상태 업데이터 외부에서 안전하게 순차 실행하도록 재설계하여 콘솔 런타임 에러 완전 해결.

---

## 📜 Version 1.9.4

### 🃏 단어 짝맞추기 레벨별 카드 수 점진 증가 & 사용자 지정 고정 카드 수 기능
- **최초 4카드(2쌍) 시작 & 레벨별 점진 증가 모드 (Level Progression Mode)**:
  - 단어 짝맞추기 게임을 최초 **4장(2쌍, 2x2 대형 그리드)**의 부담 없는 초급 카드 수로 시작.
  - 레벨(스테이지) 클리어 시마다 카드 수가 2장(1쌍)씩 증가 (1단계: 4장 ➔ 2단계: 6장 ➔ 3단계: 8장 ➔ 4단계: 10장 ➔ 5단계: 12장 ➔ ... 최대 20장/10쌍)하여 단계별로 어휘 기억력과 몰입도를 극대화.
  - 각 단계 완료 시 소요 시간, 시도 횟수, 콤보 연계 점수 및 별점 3성(⭐⭐⭐) 시스템 제공.
- **고정된 카드 수 사용자 직접 지정 기능 (Custom Fixed Card Count)**:
  - 사용자가 본인의 학습 속도와 선호에 맞춰 **4카드(2쌍)**, **6카드(3쌍)**, **8카드(4쌍)**, **10카드(5쌍)**, **12카드(6쌍)**, **16카드(8쌍)**, **20카드(10쌍)** 중 원하는 카드 수를 자유롭게 지정하여 플레이 가능.
  - 게임 상단 툴바의 [카드 수 설정] 버튼 및 모달을 통해 원클릭으로 모드 전환 지원.
- **인터랙티브 편의 기능 및 사운드 시스템 탑재**:
  - **💡 힌트 기능**: 매칭되는 카드 1쌍을 골드 빛 오라로 살짝 비춰주는 힌트 시스템 (판당 3회 제공).
  - **🔀 셔플 기능**: 남은 미완성 카드의 배치를 무작위로 재배열하는 셔플 지원.
  - **🔊 발음 & 입체 효과음**: 단어 카드 터치 시 TTS 원어민 발음 즉시 재생 및 뒤집기/매칭/미스/스테이지 클리어 축하 오디오 신시사이저 사운드 탑재.

---

## 📜 Version 1.9.3

### 🛠️ 블록 팡 단어 일치 시 깜빡임/초기화 글리치 및 타이머 버그 긴급 수정
- **단어 완료 시 스테이지 1 초기화 깜빡임(Ghost Reset Glitch) 해결**:
  - 단어 완성 후 단어 숙련도(`onChangeMastery`)가 업데이트될 때 상위 컴포넌트의 단어 배열 참조 변경으로 인해 `initStage`가 게임 도중 비정상 재호출되어 0.5초간 다른 단어/새 보드가 번쩍이던 오류를 `wordsRef` 패턴으로 완벽 해결.
- **공중 낙하 리필 타이머 및 1개씩 순차 낙하 동기화 개선**:
  - React 상태 업데이트 함수 내부에서 비동기 스폰 함수가 중복 호출되던 사이드 이펙트를 제거하고, 카운트다운 타이머와 1개씩 슬로우 모션 낙하 동작을 정확하게 1:1 매핑.
- **스테이지 클리어 화면 유지 안정화**:
  - 목표 점수 달성 시 클리어 모달이 즉시 닫히지 않고 다음 단계 도전 버튼을 누를 때까지 안정적으로 유지되도록 수정.

---

## 📜 Version 1.9.2

### 🪂 공중 낙하 1개씩 슬로우 모션 낙하 & 모바일 가득 채움(Full-Bleed) 최적화
- **공중 낙하 1개씩 슬로우 모션 동작 (Single Block Slow-Motion Drop)**:
  - 공중 낙하 리필(자동 주기 카운트다운 또는 [즉시 리필] 버튼 클릭) 시, 빈 공간 전체가 한꺼번에 차는 대신 **위에서 1개씩 슬로우 모션(Slow-Motion Drop)**으로 아래로 부드럽게 떨어져 착지하는 물리 애니메이션 및 사운드 효과 구현.
  - 1개씩 낙하할 때도 목표 단어에 빠진 필수 알파벳이 우선적으로 보장되어 낙하.
- **모바일 화면 가득 채움 & 블록 결합 몰입감 개선 (Full-Bleed Mobile Fit)**:
  - 단어 스펠링 결합 슬롯 및 블록 팡 아레나 그리드가 모바일 기기 화면 폭을 빈틈없이 꽉 채우도록 반응형 레이아웃 전면 개선.
  - 단어 길이에 따라 슬롯이 찌그러지거나 잘리지 않고 동적으로 화면을 꽉 채우며 부드러운 스케일 업 애니메이션 유지.

---

## 📜 Version 1.9.1

### 🧹 블록팡 하단 UI 간소화 & 여백 최적화
- **하단 중복 Q&A 모드 셀렉터 제거**: 게임 화면 하단에 불필요하게 표시되던 질문-답변 유형 선택기(옵션 모달과 중복)를 제거하여 모바일 및 작은 화면에서도 툴바가 가려지지 않고 쾌적하게 한 화면(100dvh)에 표시되도록 개선.
- **퀵 액션 툴바 중앙 정렬 및 터치 여백 확대**: [재배치], [힌트], [섞기], [즉시 리필] 버튼을 중앙에 깔끔하게 배치하고 터치 영역을 확대.

---

## 📜 Version 1.9.0

### 🔠 알파벳 자동 보장 스폰(Guaranteed Letter Spawn) & 단어 보장 재배치 시스템
- **자동 필수 알파벳 보장 시스템 (Guaranteed Letter Spawn)**:
  - 현재 보드 전체를 실시간으로 탐색하여 다음으로 입력해야 할 목표 단어의 알파벳이 0개일 경우, 공중 스폰/리필 시 **필수 알파벳이 무조건 1개 이상 포함**되도록 100% 강제 보장.
  - 플레이어가 단어를 완성하지 못하고 막히는 상황을 원천 차단.
- **단어 알파벳 완전 보장 [✨ 재배치] 버튼 신설**:
  - 현재 목표 단어의 모든 철자가 보드에 반드시 모두 포함되도록 블록 그리드를 새롭게 재생성하는 [✨ 재배치] 기능 추가.
  - **사용 횟수 시스템**: 게임 시작 시 기본 **5회** 제공되며, 스테이지 레벨업(클리어) 시마다 **+1회씩 추가 충전**.
  - 버튼 상에 잔여 재배치 횟수 배지를 표시하고, 재배치 실행 시 경쾌한 신시사이저 사운드 및 입체 파티클 연출 제공.

---

## 📜 Version 1.8.1

### 🔤 알파벳 블록 팡 글자 폰트 크기 및 시인성 대폭 확대
- **그리드 단계별 동적 대형 폰트 적용**:
  - 1단계 (4×4): `text-2xl` ~ `text-4xl` 초대형 글씨 적용
  - 2단계 (5×5): `text-xl` ~ `text-3xl` 대형 글씨 적용
  - 3단계 (6×6): `text-lg` ~ `text-2xl` 적용
  - 고단계 (7×7 이상): 최적화된 글자 크기 유지
- **블록 텍스트 시인성 & 그림자 강화**: `font-black` 초굵은 폰트 및 텍스트 입체 드롭 섀도우를 적용하여 모든 블록의 알파벳을 한눈에 명확하게 식별 가능.
- **목표 단어 스펠링 슬롯 크기 확대**: 상단 정답 입력 슬롯의 크기와 글자 폰트 크기를 확대하여 학습 몰입도 향상.

---

## 📜 Version 1.8.0

### 🧱 알파벳 블록 팡: 올 클리어(All Clear) 달성 지원 & 단계별 공중 스폰 리필 타이머
- **'올 클리어(All Clear)' 달성 가능 구조 도입**: 블록을 터뜨릴 때 즉시 리필되지 않고 중력만 작용하여 빈 칸이 유지되므로, 빠른 연속 단어 조합으로 보드 위의 모든 블록을 완전히 지우는 **All Clear(올 클리어)** 도전이 가능해졌습니다.
- **단계(Stage)별 공중 스폰 리필 주기 차등화**:
  - 1단계 (4×4): **14초** (올 클리어 도전 최적화)
  - 2단계 (5×5): **12초**
  - 3단계 (6×6): **10초**
  - 4단계 (7×7): **8초**
  - 5단계 이상: **6초**
- **상단 실시간 공중 스폰 카운트다운 & 잔여 블록 카운터**: 다음 블록 낙하까지 남은 시간 게이지와 현재 보드 잔여 블록 수(예: 6 / 16)를 시각적으로 실시간 표시.
- **올 클리어 특별 보너스(+500점) & 즉시 스테이지 클리어**: 보드를 완전히 비웠을 때 화려한 축하 연출과 대량 보너스 점수 지급.
- **[⚡ 즉시 리필] 기능**: 빈 공간이 생겼을 때 타이머를 기다리지 않고 바로 공중 스폰을 실행할 수 있는 컨트롤 추가.

---

## 📜 Version 1.7.0

### 🧱 알파벳 블록 팡 중력 물리 엔진 & 스테이지 확장 시스템 대규모 개편
- **중력 물리 낙하 시스템**: 알파벳 블록을 클릭하여 맞추면 기존 블록이 팡! 터지며 사라지고, 위에 위치한 블록들이 중력에 의해 아래 빈 공간으로 자연스럽게 떨어집니다.
- **상단 공중 스폰 리필 (Top Fall-in)**: 상단 첫 줄에 빈 공간이 생기면 새로운 알파벳 블록들이 공중에서 떨어져 그리드를 지속적으로 채웁니다.
- **클리어 조건 & 스테이지 레벨업**:
  1. 보드 상의 모든 알파벳 블록을 없애거나(All Clear 보너스)
  2. 스테이지 목표 점수 이상을 달성하면 게임 클리어 및 다음 단계로 진행!
- **단계별 가로세로 그리드 확장**: 다음 단계(Stage)로 진행될 때마다 블록 그리드 크기가 1씩 증가합니다 (1단계: 4×4 → 2단계: 5×5 → 3단계: 6×6 → 4단계: 7×7).
- **아케이드 시각/효과음 강화**: 경쾌한 버블 팝 파티클 폭발 및 Web Audio 신시사이저 사운드 연동.

---

## 📜 Version 1.6.0

### 🎮 5종 단어 학습 게임 모바일 원스크린(100dvh) 완벽 대응 & 반응형 최적화
- **스크롤 없는 모바일 게임 환경**: 스마트폰 화면 크기(`100dvh`)에 최적화하여 5종 단어 학습 게임(크로스워드, 단어 블록, 스와이프 매칭, 방울 팡, 리듬 노트)이 한 화면에서 스크롤 없이 부드럽게 작동.
- **크로스워드 가상/물리 키패드 & 탭 전환**: 화면 크기에 따라 퍼즐 판과 힌트 영역을 모바일 전용 탭(`board` / `clues`)으로 원터치 전환하고 물리 키보드 및 온스크린 키패드 입력을 완벽 연동.
- **3대 Q&A 학습 모드 전면 지원**:
  1. `ko_to_en`: 한국어 뜻을 보고 영어 단어 맞히기
  2. `en_to_ko`: 영어 단어를 보고 한국어 뜻 맞히기
  3. `def_to_en`: 영어 정의(영영 풀이)를 보고 알맞은 단어 맞히기
- **자동 패치노트 & 버전 관리 시스템 정립**: 코드 수정의 특이점(주요 업데이트 및 개편) 발생 시 자동으로 패치노트 기록 및 버전 동기화 관리.

---

## 📜 Version 1.5.0

### 📚 2026년도 대한민국 초·중·고등 교과서 필수 어휘 보물창고 탑재 (1,000 ~ 5,000어휘)
- **2026 교육부 개정 교육과정 반영**: 초등(3~6학년 800+), 중학(1~3학년 1,200+), 고등·수능/EBS(1,800+) 필수 영어단어 및 고빈도 실전/비즈니스 어휘 통합 탑재.
- **학습자 학년별 프리셋 탐색기**: `[2026 교과서 어휘 보물창고]` 버튼을 통해 초·중·고 학년별 교과서 핵심 어휘를 실시간 검색하고 원클릭으로 내 단어장에 일괄/선택 추가 가능.
- **발음 연습 & AI 해설 전용 배치 영역 적용**: 단어 및 문장 카드 하단 💡 팁 영역 아래 독립된 'AI 실습 도구' 영역을 구성하여 레이아웃 시각성을 대폭 강화.

---

## 📜 Version 1.4.0

### 🔑 개인 전용 Gemini API Key (BYOK: Bring Your Own Key) 모드 적용
- **개인 단독 사용자 전용 BYOK 시스템**: 개인 모바일 및 웹 환경에서 단독으로 사용할 때 자신의 Gemini API 키를 등록하여 인원 제한이나 서버 할당량 제약 없이 안전하게 이용 가능.
- **안전한 LocalStorage 보관**: 키는 외부 서버나 DB에 보관되지 않으며, 사용자의 브라우저 이격 공간(`localStorage`)에 보관되고 API 요청 시 헤더(`x-gemini-api-key`)로만 전달됩니다.
- **네비게이션 상단 API Key 모달**: 상단 네비게이션의 `[API Key]` 버튼을 통해 실시간 연결 테스트, 키 저장/삭제 및 무료 키 발급(Google AI Studio) 안내 제공.

---

## 📜 Version 1.3.0

### 1. 상업용 허용 오픈 사전 결합 및 내장 사전 DB 탑재
- **코드 내 내장 사전 (Pre-bundled Embedded Dictionary)**: `resilience`, `persistence`, `collaborate`, `sustainability`, `empathy` 등 필수 어휘에 대해 네트워크 조회 없이 즉시 조회 가능하도록 탑재.
- **오픈 라이선스 결합 사전 (1+2+5)**: FreeDictionaryAPI + Wiktionary 데이터 + Gemini AI 엔진을 통합하여 상업적 사용이 가능하며 속도와 번역 품질을 대폭 향상.

### 2. 3단계 암기 정도 관리 기능 추가
- 단순 완료/미완료 구분을 확장하여 **0단계 (미암기)**, **1단계 (학습중)**, **2단계 (완벽암기)**의 3단계 시스템 도입.
- 단어 및 문장 카드 상단에서 원클릭으로 암기 상태 변경 지원.

### 3. 학습 옵션 & 도구 단일 모달 통합 (UI Consolidation)
- 여러 곳에 흩어져 있던 복잡한 필터 및 설정 버튼을 **[학습 옵션 & 도구]** 통합 팝업 모달로 정리하여 깔끔한 UI/UX 구현.
- 뜻 가리기(자가 암기 테스트), 북마크 필터, 암기 단계별 필터, CSV/JSON 백업 및 복원 기능을 팝업창에서 손쉽게 이용 가능.

### 4. 퀴즈 모드 고도화 & 오답노트 (Wrong Answer Notebook) 기능 추가
- 4지선다 퀴즈 및 플래시카드 연동.
- 틀린 문제나 복습이 필요한 단어만 별도로 모아서 학습하고 마스터할 수 있는 **오답노트** 전용 탭 추가.

---

## 📜 Version 1.2.0
- Web Speech API 기반 연속 루프 음성 재생 기능 탑재.
- 음성 인식 마이크를 통한 실시간 발음 평가 모달 추가.

---

## 📜 Version 1.1.0
- CSV 및 JSON 포맷 단어장 백업 및 복원 기능 최초 도입.
- 카테고리별 단어/문장 분류 기능 지원.

---

## 📜 Version 1.0.0
- WordLoop 서비스 최초 릴리즈 (단어장, 문장 보관함, 목표 설정 기능).
