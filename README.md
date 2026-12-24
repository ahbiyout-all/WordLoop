# 🔤 WordLoop (v4.28.1)

**WordLoop**는 **8차 자아성찰 심층 감사 기반 안정성·보안 강화(비편향 Fisher-Yates 셔플, 라이트너 안전 파서, 최고점 `NaN` 방어, RFC-4180 CSV 파싱·`.json.gz` 직접 업로드, 오디오/타이머 누수 정리, 전체 필터 초기화·`9종 실전 퀴즈` 라벨 정합)**, **단어장·퀴즈 탭 UI 대정리 & TodayHub·단어장 양방향 연동 슬라이드오버 학습 설정 드로어**, **96kbps 뉴럴 TTS 영어 듣기 받아쓰기 드릴(단어·문장·취약 단어 트랙, 단어별 철자/오타 정밀 피드백, 2단계 점진 힌트 & SM-2·루미 자동 연동)**, **간소화된 TodayHub/상단 내비게이션 진입 동선**, **루미의 살아 숨 쉬는 학습 방(오프라인 환경음 4종[빗소리·모닥불·밤하늘 풀벌레·산들바람] & 0~100% 볼륨 조절·간식 던지기/포만감 보상 연출·투명 컷아웃 디오라마·시간대별 조명·핫스팟·방 즉시 전환)**과 **새 종이 수첩·에메랄드 루프 리본 브랜드 아이콘**, 초·중·고·수능 3,210개 필수 어휘(**전체 화면 3D 단어 수첩 넘기기(스프링 물리·다층 그림자)**·반응형 윈도우 가상 스크롤·시작 시 랜덤 정렬·학년별 맞춤형 실전 예문 포함), **취약 단어 집중 복습 덱**, **96kbps 스튜디오 뉴럴 원어민 남/여 영어 음성 10종(실제 WordBoundary 지시봉 정밀 동기화·영어 발음 정제·장문 청킹·프리페치)**, **OpenCode Zen 직접 엔진·$0 무료 모델 자동 동기화**, **21개 스위트(77건) 단위테스트 검증**, **90점↑ 연속 발음 콤보 미터**, **모바일 화면 비율 자동 인식·안전 영역**, **레트로 아케이드 28종 SFX**, **API 키 없는 12종 무료 AI 자동 로테이션**, **3계층 로컬 파일 시스템·IndexedDB 자동 저장**, **SM-2 간격 반복(SRS)**, **AI 음소(Phoneme) 단위 발음 교정 리포트**, **학습과학 16종 인지게임**, 그리고 **원어민 AI 대화형 롤플레잉**을 하나로 통합한 100% 로컬 퍼스트(로그인 없음) 온디바이스 영어 학습 플랫폼입니다.

- **🌐 웹 애플리케이션 바로가기 (GitHub Pages):** [https://ahbiyout-all.github.io/WordLoop/](https://ahbiyout-all.github.io/WordLoop/)
- **📁 GitHub Repository:** [https://github.com/ahbiyout-all/WordLoop](https://github.com/ahbiyout-all/WordLoop)
- **📦 GitHub Releases (기기별 설치파일 다운로드):** [https://github.com/ahbiyout-all/WordLoop/releases](https://github.com/ahbiyout-all/WordLoop/releases)

---

## ✨ 핵심 기능 (Core Features)

- **🧭 미니멀 `TodayHub` & `FocusRoutinePlayer` 3분 루틴 (v4.1.0+)**:
  - 복잡한 다중 위젯 대신 **'오늘의 3분 루틴 시작'** CTA와 5개 우선순위 단어 스트립 중심으로 진입 동선을 단순화했습니다.
  - `듣고 뜻 확인 → 4지선다 회상 → 발음/자가 평가(SM-2)` 3단계 루틴을 방해 없이 완주하며, 루틴 시작 시점의 큐 스냅샷을 유지해 진행 도중 카드가 건너뛰지 않습니다.
- **🧠 클라이언트 SM-2 간격 반복 & 취약 단어 집중 복습 덱 (`srsEngineService.ts`, v4.23.0)**:
  - 기존 `masteryLevel (0/1/2)`과 무손실 호환되는 SM-2 알고리즘(`Again / Hard / Good / Easy`)으로 오늘 복습이 필요한 단어를 스케줄링하고, 오답 횟수·`again`/`hard` 평가·낮은 기억 지수 기준의 **취약 단어 집중 복습 덱**(사유 배지 및 오답 1회 자동 재큐잉)을 제공합니다.
- **📚 전 학년 맞춤형 3,210개 커리큘럼 어휘 · 실전 예문 & 가상 스크롤 (`VocabList.tsx`, v4.23.0)**:
  - `@tanstack/react-virtual` 반응형 윈도우 가상 스크롤로 3,210개 단어와 문장을 DOM 부하 없이 탐색하며, 초등·중학·고등/수능 눈높이에 맞춘 3,210개 고유 영어 예문 및 한국어 번역을 탑재했습니다.
- **🎙️ 발음 3단계 시각 피드백 · 90점↑ 콤보 미터 & AI 음소 교정 리포트 (v4.3.0 ~ v4.21.1)**:
  - `80점↑ 통과 / 50~79점 보완 / 50점↓ 재도전` 상태별 애니메이션·3스텝 가이드 아이콘·80점 합격선 마커·단어별 즉시 듣기 칩을 제공하며, **90점↑ 연속 발음 콤보** 달성 시 학생 EXP와 펫 코인·경험치·간식이 즉시 적립되고 3계층 백업에 안전 보관됩니다.
  - 단순 0~100점 숫자 대신 각 음소의 IPA 변화(`/θ/→/s/`, `/r/→/l/`, 어말 자음 탈락 등), 구강 단면도 SVG 조음 위치(혀/치아/입술), 내 녹음 구간 슬라이스 재생, 최소대립쌍(`think ↔ sink`) 비교 드릴 및 멀티모달 오디오 정밀 진단(`/api/ai/pronunciation-report`)을 지원합니다.
- **📱 모바일 화면 비율 자동 인식 & 상단 핀홀·하단 바 겹침 방지 (v4.19.0 ~ v4.19.1)**:
  - `deviceViewportService.ts`가 `visualViewport`·`env(safe-area-inset-*)` 프로브·방향별 기준 높이를 결합해 모바일 웹과 Android WebView/Standalone APK의 상단 카메라 핀홀(노치)·하단 제스처/내비게이션 바·가상 키보드를 자동 감지하고 `--wl-font-scale` 및 25종 모달·시트·전체화면 안전 여백을 보장합니다.
- **🧭 첫 사용자 4단계 인터랙티브 가이드 & 라이브 지시봉 체험 (v4.18.0+)**:
  - 첫 방문 시 이름·아바타·일일 목표 빠른 설정, 속도 연동 지시봉 실시간 체험, 핵심 모드 바로가기, 펫·온디바이스 저장 안내를 단계별로 제공하며 상단 `?` 도움말 버튼으로 언제든 다시 열 수 있습니다.
- **🌐 API 키 없는 12종 무료 AI 소프트 가중치 자동 로테이션 · 장애 자동 교체 & 시스템 로그 30건 (v4.4.0 ~ v4.12.1)**:
  - 회원가입·API 키 없이 **활성 6대 풀**(OVHcloud Gemma 4/Mistral/DeepSeek · Kilo Auto Free · Pollinations · Cloudflare Workers AI · LLM7 · MLVoca DeepSeek R1)과 **예비 6대 풀**(OVH Qwen 3.6 · Kilo Nemotron 550B · OVH GPT-OSS 120B · MLVoca TinyLlama · OpenCode Zen · Chrome Gemini Nano)을 운영합니다.
  - `healthy → degraded → cooldown` 3티어 분리 후 잔여 한도(48%)·응답 속도(27%)·신뢰도(25%)에 더해 **호출 실패율이 0%에 가까운 엔진에 소프트 가산점(최대 +16점)**을 부여하는 확률적 가중치 로테이션(`weight^1.4`)으로 트래픽을 분산하고, **3회 연속 실패 또는 24시간 불통** 시 예비 엔진을 자동 승격 교체하며, **`[시스템 로그 (30건)]`** 탭에서 이력을 즉시 확인할 수 있습니다.
  - AI 설정 모달에서 실시간 엔진 상태판(백그라운드 탭 일시 정지 6초 동기화), Recharts 로테이션 가중치·사용량·잔여 한도·응답 속도 차트, 무장애 우대 배지, 전체/개별 즉시 점검·수동 복구를 제공합니다.
- **💾 3계층 로컬 파일 시스템 자동 저장 & 기기 간 Gzip 동기화 (`persistentStorageEngine.ts`, v4.6.0)**:
  - **5MB 한계 해소 및 이미지 Blob 분리:** 부모님 사진 등 대용량 이미지를 IndexedDB `media` Blob 스토어로 분리하고 `localStorage`는 `< 100KB` 빠른 부트스트랩/종료 캐시로 유지하며 부팅 시 기존 데이터를 무손실 자동 이전합니다.
  - **로컬 폴더 자동 동기화 & 7일 회전 스냅샷:** 웹 File System Access API 및 Electron 네이티브 FS IPC로 지정 폴더에 `wordloop-sync-latest.json.gz`, 7일 회전 `snapshots/`, `media/`를 자동 저장하고 브라우저 캐시 초기화 시 IndexedDB/동기화 폴더에서 자동 복원합니다.
  - **Schema v3 `.json.gz` 내보내기 & 스마트 병합:** 네이티브 `CompressionStream('gzip')` 압축 내보내기, FNV-1a 체크섬 무결성 검증, 충돌 Diff 미리보기 기반 스마트 병합(Smart Merge)을 지원합니다.
- **🐾 학습 연동 5단계 진화 펫 생츄어리 & 인지게임 16종 (v4.7.0 ~ v4.9.0)**:
  - 실시간 Hunger 바·`Earn Food` 단어 퀴즈, 5분 `Study Boost`(2배 코인), 5단계 `Pet Evolution Pokedex`·진화 세레머니, 감정 말풍선·7일 `Mood Trend` 차트, Web Audio 상태별 효과음·학습 단어 말하기 및 스트릭 보호막을 제공합니다.
  - SM-2·ZPD·JOL 기반 16종 인지게임 및 `React.lazy` 온디맨드 코드 분할로 빠른 부팅을 유지합니다.
- **🛡️ 온디바이스 프라이버시 & 풀스택 보안 표준 준수**:
  - 100% 기기 로컬 저장, 비차단 온스크린 토스트 표준화(`alert()` 제거), API Rate Limiting, Origin/Referer 검증, `safeJsonParse` 프로토타입 오염 방어 및 XSS 살균 처리를 적용했습니다.

---

## 🛠️ 개발 서버 로컬 실행 (Local Development)

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행 (Port 3000)
npm run dev

# 3. 단위테스트 실행 (TS-01 ~ TS-21, 77 tests)
npm test

# 4. 타입 검사 (Strict Lint)
npm run lint

# 5. 웹 + 서버 프로덕션 빌드
npm run build
```

---

## 💻 기기별 빌드 및 GitHub 자동 배포 파이프라인

WordLoop는 `package.json`, `src/constants/version.ts`, `metadata.json`, `docs/PATCH_NOTES.md`, `src/data/patchNotesData.ts`를 단일 버전 기준(`4.28.1`)으로 동기화합니다.

- **Windows PC 데스크톱 앱 (`.exe`)**: `npm run build:pc` 또는 `build-pc.bat`
- **안드로이드 모바일 앱 (`.apk`)**: `npm run build:android` 또는 `build-android.bat`
- **아이폰 / iOS PWA & 패키지**: Safari **'홈 화면에 추가'** 즉시 설치 또는 `npm run build:web && npx cap sync ios`
- **GitHub 자동 동기화**: `github-sync.bat` (Windows) / `./github-sync.sh` (macOS/Linux)

---

## 📂 프로젝트 디렉토리 구조

```
WordLoop/
├── .github/workflows/          # GitHub Actions CI/CD (Web/PC/Android/iOS 자동 빌드)
├── docs/                       # 프로젝트 표준 문서
│   ├── README.md               # 프로젝트 핵심 기능 및 스택 요약
│   ├── ARCHITECTURE.md         # v4.28.1 통합 설정·받아쓰기·환경음·뉴럴 TTS·안전영역·3계층 저장소 아키텍처
│   ├── USER_GUIDE.md           # 첫 사용자 가이드 · 받아쓰기 · 통합 설정 드로어 · 펫 환경음 · 저장소 가이드
│   ├── SECURITY_REPORT.md      # 보안 점검 및 강화 보고서 (v4.28.1, 의존성 취약점 0건)
│   ├── SELF_REFLECTION_AUDIT.md# 8차 자아성찰 및 심층 감사 보고서 (v4.28.1)
│   ├── TEST_SCENARIOS.md       # 단위테스트 시나리오 및 77/77 통과 이력 (v4.28.1)
│   ├── PATCH_NOTES.md          # 버전별 패치 노트
│   └── WorkLog.md              # 마일스톤 작업 이력
├── electron/                   # PC 데스크톱 Electron 래퍼 및 샌드박스 FS IPC (main.cjs, preload.cjs)
├── scripts/                    # 멀티플랫폼 빌드 및 GitHub 동기화 스크립트
├── tests/                      # node:test + tsx 단위테스트 스위트 (TS-01 ~ TS-21, 77건)
├── src/
│   ├── components/             # TodayHub, StudyOptionsDrawerModal, DictationDrillModal, PronunciationModal 등
│   ├── constants/              # version.ts, neuralVoices.ts
│   ├── data/                   # 3,210개 교육과정 어휘, 시나리오, 패치노트 데이터
│   ├── services/               # speechService, roomAmbienceService, freeAiService, petCompanionService 등
│   ├── utils/                  # studyFilterUtils, dictationUtils, roomAtmosphereUtils, serverHelpers 등
│   └── App.tsx                 # 메인 라우트 및 전역 상태/영속성 조율
├── server.ts                   # Express 프록시 (/api/tts/neural, /api/free-ai/*, /api/ai/* + Origin/Rate-Limit 보안)
└── package.json                # 의존성 및 버전 정보 (v4.28.1)
```

---

## 📄 라이선스 (License)

본 프로젝트는 MIT 라이선스에 따라 자유롭게 사용 및 배포할 수 있습니다. 자세한 내용은 [`docs/LICENSE_KR.md`](./docs/LICENSE_KR.md) 및 [`docs/LICENSE_EN.md`](./docs/LICENSE_EN.md)를 참고하세요.
