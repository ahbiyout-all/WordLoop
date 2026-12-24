# WordLoop - 1인 전용 온디바이스 영어 학습 & 발음 교정 플랫폼 (v4.28.1)

- **🌐 웹 애플리케이션 바로가기 (GitHub Pages):** [https://ahbiyout-all.github.io/WordLoop/](https://ahbiyout-all.github.io/WordLoop/)
- **📁 GitHub Repository:** [https://github.com/ahbiyout-all/WordLoop](https://github.com/ahbiyout-all/WordLoop)
- **📦 GitHub Releases:** [https://github.com/ahbiyout-all/WordLoop/releases](https://github.com/ahbiyout-all/WordLoop/releases)

## 📌 프로젝트 개요
**WordLoop**는 **8차 자아성찰 심층 감사 기반 안정성·보안 강화(비편향 Fisher-Yates 셔플, 라이트너 안전 파서, 최고점 `NaN` 방어, RFC-4180 CSV 파싱·`.json.gz` 직접 업로드, 오디오/타이머 누수 정리, 전체 필터 초기화·`9종 실전 퀴즈` 라벨 정합)**, **단어장(`VocabList`)·퀴즈 허브(`QuizMode`) UI 대정리 & TodayHub·단어장 양방향 연동 슬라이드오버 학습 설정 드로어(`StudyOptionsDrawerModal`)**, **96kbps 뉴럴 TTS 영어 듣기 받아쓰기 드릴(단어·문장·취약 단어 트랙, 단어/음절 근접 오타 피드백, 2단계 점진 힌트, 다음 문제 오디오 프리페치 & SM-2·루미 자동 연동)**, **간소화된 TodayHub/상단 내비게이션 진입 동선**, **루미의 살아 숨 쉬는 학습 방(오프라인 환경음 4종[빗소리·모닥불·밤하늘 풀벌레·산들바람] & 0~100% 볼륨 조절·간식 던지기/포만감 보상 연출·투명 컷아웃 디오라마·시간대별 조명·책상/창문/간식 핫스팟·방 즉시 전환)**, **새 종이 수첩·에메랄드 루프 리본 브랜드 아이콘**, **96kbps 스튜디오 뉴럴 TTS(실제 WordBoundary 지시봉 정밀 동기화·영어 발음 정제기·장문 자동 청킹·웜 연결 풀)**, **전체 화면 3D 단어 수첩 넘기기(스프링 탄성 물리·다층 그림자 깊이감·종이 넘김 효과음)**, **취약 단어 집중 복습 덱**, **3,210단어/문장 반응형 윈도우 가상 스크롤(`@tanstack/react-virtual`)**, **OpenCode Zen 직접 엔진·$0 무료 모델 자동 동기화**, **21개 스위트(77건) 단위테스트 검증**, **TodayHub 3분 집중 루틴**, **90점↑ 발음 콤보**, **SM-2 간격 반복(SRS) 알고리즘**, **학습과학 기반 16종 인지게임 엔진**, **AI 음소(Phoneme) 단위 발음 교정 리포트**, **3계층 로컬 파일 시스템·IndexedDB 자동 동기화 엔진**, 그리고 **오프라인 오디오 루프**를 결합한 100% 로컬 퍼스트(로그인 없음) 온디바이스 영단어·문장 학습 웹앱입니다.

---

## 🔥 핵심 기능 (v4.28.1 기준)
1. **모바일 화면 자동 인식 스케일링 & 상단 핀홀·하단 바 안전 영역 (`deviceViewportService.ts`, `index.css`, `Navbar.tsx`, `AudioPlayerBar.tsx`)**
   - `visualViewport`·`env(safe-area-inset-*)` 프로브와 방향별 기준 높이 추적으로 스마트폰·태블릿·PC 해상도와 소프트 키보드(`resizes-content`/`Keyboard.resize="body"` 포함)·Android APK WebView까지 자동 인식해 전체 화면·모달·글자 크기(`--wl-font-scale`)를 안정적으로 조정합니다.
   - 상단 카메라 핀홀(노치)과 모바일 하단 4탭 바·오디오 플레이어 바 위로 모든 모달·시트·전체화면 퀴즈/게임이 겹치지 않도록 안전 여백을 자동 보장합니다.

2. **첫 사용자 4단계 인터랙티브 가이드 & TodayHub 3분 집중 루틴 (`FirstUserGuideModal.tsx`, `TodayHub.tsx`, `FocusRoutinePlayer.tsx`)**
   - 첫 실행 시 이름·아바타·일일 목표 빠른 설정, 실시간 속도 연동 지시봉 체험, 핵심 4개 모드 탐색, 펫·온디바이스 저장 안내를 단계별로 제공하며 상단 `?` 버튼으로 언제든 다시 열 수 있습니다.
   - 초심자도 고민 없이 시작할 수 있는 단일 CTA(`오늘의 3분 루틴 시작`)와 오늘 복습 우선순위 5단어 제공
   - `듣고 뜻 확인 → 4지선다 회상 → 발음/SM-2 난이도 평가` 집중 학습 파이프라인 및 세션 큐 스냅샷 보호

2. **SM-2 간격 반복 · 취약 단어 집중 복습 덱 & 3단계 숙련도 관리 (`srsEngineService.ts`, `FocusRoutinePlayer.tsx`)**
   - 🔴 `0단계 (미암기)` / 🟡 `1단계 (학습중)` / 🟢 `2단계 (완벽암기)` 호환
   - `Again / Hard / Good / Easy` 응답에 따른 복습 간격·난이도 지수(Ease Factor) 자동 계산 및 취약 우선순위 점수·사유 배지·오답 1회 자동 재큐잉 지원

3. **전 학년 맞춤형 3,210개 어휘 · 실전 예문 & 가상 스크롤 (`officialCurriculum3000Data.json`, `VocabList.tsx`, `virtualGridUtils.ts`)**
   - 초등·중학·고등/수능 등급별 실생활·독해형 고유 예문 및 한국어 번역 탑재
   - `@tanstack/react-virtual` 반응형 윈도우 가상 스크롤(모바일 1열 / 태블릿·데스크톱 2열, 동적 높이 재측정, `맨 위로` 버튼) 및 상용구 템플릿의 무손실 자동 마이그레이션 지원

4. **발음 3단계 시각 피드백 · 90점↑ 콤보 미터 & AI 음소 교정 리포트 (`PronunciationModal.tsx`, `PronunciationCorrectionReport.tsx`)**
   - `80점↑ 통과 / 50~79점 보완 / 50점↓ 재도전` 상태별 애니메이션·3스텝 가이드 아이콘·80점 합격선 마커·클릭 가능한 단어 칩을 제공합니다.
   - 90점 이상 연속 달성 시 단계별 콤보 미터(`1연속 점화 → 2연속 펫 연동 → 3연속↑ FEVER`)가 학생 EXP와 펫 코인·경험치·간식·기분 로그를 실시간 지급하며 3계층 저장소에 자동 보존됩니다.
   - 자소-음소 매핑, IPA 변화 시각화, 구강 단면도 SVG 조음 가이드, 내 발음 구간 슬라이스 재청취, 최소대립쌍 비교 드릴 및 Gemini 멀티모달 오디오 정밀 진단을 지원합니다.

5. **3계층 로컬 파일 시스템 & IndexedDB 자동 백업 엔진 (`persistentStorageEngine.ts`, `deviceStorageService.ts`)**
   - 부모님 사진 등 대용량 이미지를 IndexedDB `media` 스토어로 분리해 `localStorage` 5MB 한계를 근본 해소하고 `< 100KB` 빠른 캐시만 유지
   - 웹 File System Access API · Electron 네이티브 IPC 기반 로컬 폴더 자동 저장(`wordloop-sync-latest.json.gz` + 7일 회전 스냅샷) 및 브라우저 캐시 초기화 시 IndexedDB/동기화 폴더에서 자동 복구 지원(펫 상태·발음 콤보·보너스 EXP 포함)
   - 무결성 체크섬 내장 Schema v3 `.json.gz` / v2 `.json` 내보내기, Diff 미리보기, 자동 롤백 기반 스마트 병합 지원

6. **학습과학 기반 16종 단어·문장 인지 게임 (`cognitiveGameEngine.ts`, `StudentWordGame.tsx`)**
   - SM-2 복습 우선순위 인터리빙 출제 및 게임 성적·반응속도 기반 SM-2 자동 스케줄링 연동
   - **메타인지 확신도 결투**(`확실함/헷갈림` JOL 4사분면 교정) · **문맥·어근 3단계 추론** 신규 게임 및 3단계 점진적 비계 힌트·라운드 후 지연 재인출 지원
   - 반응속도(`ms`)·정답률 윈도우에 따른 ZPD 5단계 자동 난이도 조절 및 의미·형태 혼동 보기 생성

7. **상업용 오픈 사전 & 소프트 가중치 자동 로테이션 12종 무료 AI (`freeAiRegistryCore.ts`, `freeAiService.ts`)**
   - 내장 사전 + FreeDictionaryAPI + Wiktionary + API 키 없는 12종 무료 AI(활성 6대 + 예비 6대) 결합 검색
   - `healthy → degraded → cooldown` 3티어 우선순위 분리 기반 잔여 한도(48%)·응답 속도(27%)·신뢰도(25%) + **0% 실패율 근접 엔진 소프트 우대 보정(최대 +16점)** 로테이션, 24시간 일일 생존 점검 · 실패 시 즉시 재검증 · **3회 연속 실패 또는 24시간 불통 시 예비 풀 자동 승격 교체**
   - AI 설정 모달 내 실시간 엔진 상태판, Recharts 가중치·사용량·한도·속도 차트 및 시스템 로그 30건 탭 제공

8. **학습 연동 5단계 진화 펫 생츄어리 & 스트릭 보호막 (`petCompanionService.ts`, `PetSanctuaryModal.tsx`)**
   - 실시간 Hunger 바·`Earn Food` 단어 퀴즈, 5분 `Study Boost` 2배 코인, `Pet Evolution Pokedex`·진화 세레머니, 감정 말풍선·7일 `Mood Trend` 차트, 상태별 효과음·학습 단어 말하기 지원
   - 4종 테마 방 배경 & 5종 SVG 코스튬 장착, 연속 학습 스트릭 보호막(최대 3칸) 지원

9. **전 영역 레트로 아케이드 Web Audio 효과음 엔진 (`sfxEngine.ts`, `AudioSettingsModal.tsx`)**
   - 싱글톤 `AudioContext` 기반 100% 오프라인 레트로 아케이드 28종 SFX 합성 (퀴즈·카드·음성·게임·UI 5개 영역)
   - 통합 ON/OFF, 마스터 볼륨(0%~100%), 영역별 개별 음소거·테스트 미리듣기 및 기존 레벨업·펫·인지게임 사운드 통합

10. **전 영역 말하기 속도 연동 단어 지시봉 & 자동 음성 동기화 (`BatonTrackedText.tsx`, `speechBatonUtils.ts`, `speechService.ts`, `AIRoleplayView.tsx`)**
    - AI 롤플레잉·단어/문장 카드·미니/전체 오디오 바·3분 루틴·오픈 사전·커리큘럼·일일 퀘스트·통계 약점·잔소리 팝업·발음 교정/녹음 비교·전 퀴즈·16종 인지/퍼즐 게임 전반에 100% 적용
    - 영어 음절·문장부호 프로소디 모델, **음성 엔진별 실측 기반 자동 속도 학습 캘리브레이션(EMA)**, `performance.now()` 무드리프트 스케줄러, 40ms 음향 가중치 폴백 추적, 재생 중 무중단 지시봉 미세 보정(`0.7x~1.3x`) 및 단어 클릭 이어 듣기 지원

11. **확인 후 자동 셀프 교체 업데이트 (`githubUpdateService.ts`, `UpdateNotificationBanner.tsx`, `electron/main.cjs`)**
    - 라이브 서버(`/api/health`, `no-store`)·GitHub Releases·Service Worker 다중 감지 후 상단 배너로 사전 알림 (`[나중에]` 미루기 지원)
    - 사용자 **`[확인]`** 시에만 학습 데이터 안전 백업 후 웹/PWA 무캐시 재부팅·Electron 인스톨러/캐시 자동 교체·실시간 스트리밍 APK 검증을 자동 실행

12. **96kbps 스튜디오 뉴럴 남/여 영어 음성 10종 · OpenCode Zen 직접 연동 & 단위테스트 검증 (`neuralVoices.ts`, `englishSpeechUtils.ts`, `serverHelpers.ts`, `tests/*.test.ts`)**
    - 미국·영국·호주 억양 여성 5·남성 5 총 10종 `96kbps` 뉴럴 음성과 한국어 성별 연동(`SunHi`/`InJoon`), 웜 연결 풀·실제 `WordBoundary` 정밀 동기화·영어 발음 정제·장문 청킹·프리페치·`24MB` LRU 캐시를 제공합니다.
    - `OpenCode Zen` 직접 모드($0 무료 모델 자동 동기화, 비유효 개인 키 `400` 거절 및 조건부 저장)와 `npm test` 기반 21개 스위트(77건) 자동 검증을 지원합니다.

---

## 🛠 기술 스택
- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4 (`@custom-variant dark`), Lucide Icons, Recharts (지연 로딩)
- **Backend / Proxy Server:** Node.js, Express 4, `tsx`, `esbuild`, `msedge-tts`
- **Testing:** Node.js 내장 `node:test` + `node:assert/strict` (`npm test`, `TS-01 ~ TS-21` 77/77 통과)
- **AI Integration:** Weighted Keyless Free AI Pool (6 Active + 6 Standby Auto-Replacement) + OpenCode Zen 직접 모드 + 선택적 BYOK `@google/genai`
- **Audio & Speech:** Studio Neural TTS (`/api/tts/neural`) + Web Speech API (TTS & SpeechRecognition), 싱글톤 `AudioContext` 기반 레트로 아케이드 SFX(`sfxEngine.ts`), `MediaRecorder` 오디오 분석
- **Persistence:** 3-Tier Local Persistence (`localStorage` Bootstrap Cache · IndexedDB `wordloop_state_db` Blobs/Gzip Snapshots · Local File System / Electron FS IPC · Schema v3 `.json.gz`)
