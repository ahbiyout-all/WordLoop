# WordLoop 단위 테스트 시나리오 (Unit Test Scenarios)

**문서 버전:** `v4.28.1` (`42801` — Phase 1 ~ Phase 9 전수 통과)  
**테스트 러너:** Node.js 내장 `node:test` + `node:assert/strict` (`npx tsx --test`)  
**테스트 구성:** Phase 1 핵심 엔진 검증 (`TS-01` ~ `TS-06`) -> Phase 2 확장·보안·회귀 검증 (`TS-07` ~ `TS-14`) -> Phase 3 취약 단어 덱 & 가상 스크롤 검증 (`TS-15`) -> Phase 4 단어 수첩 3D 넘김 물리 검증 (`TS-16`) -> Phase 5 읽기 영어 발음 정제·청킹·`WordBoundary` 검증 (`TS-17`) -> Phase 6 루미의 학습 방 조명·배치·환경음·볼륨·간식 보상 검증 (`TS-18`) -> Phase 7 96kbps 듣기 받아쓰기 정규화·오타 채점·힌트·큐 검증 (`TS-19`) -> Phase 8 통합 학습 설정 필터·요약·스토리지 동기화·퀴즈 그룹핑 검증 (`TS-20`) -> Phase 9 8차 자아성찰 감사 회귀 검증 (`TS-21`)

---

## 1. Phase 1: 핵심 도메인 엔진 테스트 시나리오 (`TS-01` ~ `TS-06`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-01** | `apiClient.ts` | AI 엔진 모드·키 정규화 및 인증 헤더 생성 | `localStorage` 초기화, 유효/비유효 `AiEngineMode`, Gemini/OpenCode 키 공백 포함 입력 | 비유효 모드는 `'auto_free'`로 폴백, 키 공백 트림 및 빈 문자열 시 스토리지 삭제, `getAuthHeaders()`가 `x-ai-engine`/`x-gemini-api-key`/`x-opencode-api-key` 정합성 유지 |
| **TS-02** | `freeAiRegistryCore.ts` | 무료 AI 자가 치유 풀 가중치·429 쿨다운·3회 실패 격리·예비 풀 승격 | 초기 12종(Active 6 + Standby 6) 스냅샷, 429 레이트 리밋 및 연속 3회 실패/24시간 장애 주입 | 429 시 즉시 격리하지 않고 75초 쿨다운 + 순위 하락, 연속 3회 실패 시 `quarantined` 전환 및 예비 엔진 `active` 자동 승격, 수동 복구 시 정상화 |
| **TS-03** | `srsEngineService.ts` | SM-2 간격 반복 계산·레거시 마이그레이션·오늘 루틴 큐 생성 | `again`/`hard`/`good`/`easy` 평가, `srs` 없는 레거시 숙련도(`0/1/2`) 단어 믹스 | `again` 시 간격 0·`lapseCount` 증가·`masteryLevel=0`, `good` 연속 시 1일→3일 증가, `buildTodayRoutineQueue`가 복습 우선 + 신규 단어 큐 반환 |
| **TS-04** | `speechBatonUtils.ts` | 음절 추정·구두점 휴지·속도 비선형 보정·지휘봉 포인터 매핑 | 영단어/한글/약어/숫자/구두점 포함 문장, `rate` 0.5x~1.8x, 음향 비율 `0.0~1.0` | 약어(`API`)·한글·하이픈 복합어 음절 계산 정확성, 마침표/쉼표 `pauseMs` 가중치 부여, 속도 증가 시 단어 지속시간 단조 감소, 문자/음향 오프셋 매핑 일치 |
| **TS-05** | `phonemeAnalysisUtils.ts` | 음소 분해·50바 파형 매핑·L1 한국인 혼동 음소 진단 | `"think right"` vs ASR 오인식 `"sink light"`, 저에너지 파형 vs 고에너지 파형 | 50개 파형 바 컬러 생성, `r->l`/`th->s` 치환 오류 `substitution` 검출 및 최소대립쌍(`sink`/`light`) 코칭 리포트 생성 |
| **TS-06** | `studentGamificationService.ts` | 발음 콤보 경험치 누적·커스텀 이벤트·레벨/칭호(1~50) 계산 | 콤보 1~5단계 연속 호출, 콤보 상태 손상 입력, EXP 단계별 레벨 산출 | 콤보 보너스 누적(10/25/50/40/65) 및 `wordloop_pron_combo_exp_updated` 이벤트 발행, `sanitizePronunciationComboState` 범위 클램핑, 레벨 1~50 칭호·부스트 정확 산출 |

---

## 2. Phase 2: 확장·스토리지·음성·보안·7차 감사 회귀 시나리오 (`TS-07` ~ `TS-14`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-07** | `deviceStorageService.ts` | 콤팩트 V2 직렬화·FNV-1a 체크섬·백업 무결성 및 병합 | 단어/문장 데이터 콤팩트 압축·복원, 체크섬 검증, 중복 ID 및 `masteryLevel` 상향 병합 | 무손실 왕복 직렬화, 변조된 백업 JSON 거부, `applyBackupImport('merge')` 시 높은 숙련도/복습 횟수 보존 |
| **TS-08** | `neuralVoices.ts` | 남/여 뉴럴 성우 카탈로그 균형 및 OS 성별 경계 추론·랭킹 | 전체 `ENGLISH_NEURAL_VOICES` & `KOREAN_NEURAL_VOICES`, `inferOsVoiceGender`, `scoreOsEnglishVoiceNaturalness` | 여성 5명 + 남성 5명 총 10명 영어 뉴럴 음성 및 한국어 남/여 음성(2종) 모두 허용 목록 포함, 단어 경계 정규식 기반 성별 오탐(`custom`→`tom`, `woman`→`man`) 방지, `Natural/Online` OS 음성 우선 랭킹 정확 |
| **TS-09** | `cognitiveGameEngine.ts` | 인지 게임 3종(연상/구문/속독) 덱 생성 및 힌트·정답 판정 | 내장 어휘 목록, 난이도별 라운드 구성, 오답/정답 선택 | 중복 없는 4지선다 보기 생성, 문맥 힌트 문자열 유효, 빈 목록 입력 시 안전한 빈 덱 반환 |
| **TS-10** | `petCompanionService.ts` | 펫 성장·진화·발음 콤보 보상·스트릭 보호막·일일 포만감 감쇠 | Stage 1~4 EXP 증가, `rewardPronunciationComboBonus`, 스트릭 2일 결석 + 보호막 보유 | 진화 가능 판별 및 진화 적용, 콤보 구간별 펫 EXP/코인 상승, 보호막 자동 소모 후 스트릭 유지 |
| **TS-11** | `meaningUtils.ts` · `dateUtils.ts` · `audioWaveformUtils.ts` | 한국어 뜻 정제·날짜/연속일 유틸·음절 강세 및 웨이브폼 정규화 | 품사/괄호/예외 뜻 문자열, 날짜 차이, 음절 수 및 피크 배열 | 깔끔한 한국어 핵심 뜻 추출, KST/로컬 날짜 키 계산 정확, 50바 웨이브폼 `0~1` 정규화 유지 |
| **TS-12** | `deviceStorageService.ts` · `serverHelpers.ts` | XSS·프로토타입 오염·CSV 수식 인젝션·SSML XML 이스케이프 방어 | `<script>`, `javascript:`, `onerror=`, `__proto__`, `=cmd\|...`, `<break>` 포함 입력 | 스크립트·이벤트 핸들러 제거(단 `lesson=2` 등 정상 단어 보존), `__proto__`/`constructor` 키 차단, CSV `= + - @` 선행 따옴표 이스케이프, XML 특수문자 완전 이스케이프 |
| **TS-13** | `serverHelpers.ts` | 백엔드 순수 헬퍼(뉴럴 TTS 파라미터, OpenCode 키 형식, 날씨 WMO, AI JSON 파싱) | `rate`/`pitch` 극단값, 구두점 전용 TTS 문자열, OpenCode 키 문자열, WMO 코드 `0/63/95`, 마크다운 펜스 JSON | SSML `rate`/`pitch` 범위 클램핑, 구두점 전용 TTS 거절, 비유효 OpenCode 키 거절, 날씨 등급 정확한 분류, 펜스 JSON 안전 추출 |
| **TS-14** | 7차 감사 회귀 검증 | 감사에서 수정된 결함 재발 방지 검증 | 선점 취소 콜백, OS 보이스 변경 알림, 혼합 언어 대소문자 검색, OpenCode 비유효 키 400 차단, `lesson=2` 무결성 | 수정된 모든 경계 조건이 회귀 없이 통과 |

---

## 3. Phase 3: 취약 단어 집중 복습 덱 & 가상 스크롤 검증 (`TS-15`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-15** | `srsEngineService.ts` · `virtualGridUtils.ts` | 취약 단어 판별·점수·사유 배지·보강 패딩 및 반응형 가상 행 분할 | 미학습(level 0, 이력 없음)·완벽암기(level 2)·오답/hard/저 ease/도래/학습 중 어휘, 1열/2열/홀수/비정상 열 수 및 3,210건 배열 | 순수 미학습·완벽암기 제외, 취약 우선순위 점수 및 한글 사유 배지(`오답 N회`, `재도전 필요`, `어려움 표시`, `기억 흔들림`, `복습 도래`, `학습 중`) 일치, 상한·미학습 보강 패딩 정확, 3,210건 2열(1,605행)/1열(3,210행) 무손실 분할 |

---

## 4. Phase 4: 전체 화면 단어 수첩 넘기기 물리·경계 검증 (`TS-16`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-16** | `notebookTurnUtils.ts` | 페이지 클램핑·진행률·플릭 커밋·스택 두께·스프링 수렴·고무줄 저항·광원/그림자 계산 | 빈/음수/초과/`NaN`/소수 인덱스, `deltaX` 및 플릭 속도(`px/ms`), 끝장 경계, `stepPageSpring` 대량 `dt`, `computeRubberBandResistance`, `computePageLighting` | 안전한 `[0, total-1]` 보정, `[-1, 1]` 정규화 진행률, 거리 22%/속도 `0.42 px/ms` 임계 판정, 스택 두께 `0~4`, 스프링 목표 수렴 및 `dt` 폭주 차단, 저항 상한 및 이동 그림자·`rotateX` 틸트 정확 산출 |

---

## 5. Phase 5: 읽기 영어 발음 정제 · 장문 청킹 · 뉴럴 `WordBoundary` 검증 (`TS-17`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-17** | `englishSpeechUtils.ts` | 영어 발음 정제·약어 보존·장문 무손실 청킹·`WordBoundary` 매핑·피치 클램핑 | 문법 태그(`(n.)`, `[formal]`), 빈칸(`___`, `[ ? ]`), 마크다운, 한글 병기, 슬래시, 약어(`e.g.`, `vs.`), 일반 대문자(`APPLE`) vs 약어(`NASA`, `API`, `AI`, `USA`), 340자↑ 지문, `Don't forget your umbrella today!` 경계 배열 | 자연스러운 읽기 텍스트 정제 및 약어 보존, `<= maxChars` 문장 경계 무손실 청킹, 축약형·구두점 포함 타임스탬프 정확 정렬, 단일 단어 판별 및 피치 `[0.85, 1.15]` 클램핑 |

---

## 6. Phase 6: 루미의 학습 방 조명 · 배치 · 방 순환 · 환경음 · 볼륨 · 간식 보상 검증 (`TS-18`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-18** | `roomAtmosphereUtils.ts` | 시간대별 조명 래핑·4개 방 좌표/무드·해금 방 순환·환경음 5종·볼륨/게인 정규화·오라 폴백·간식 포만감 보상/파티클 | 0~23시·음수/초과/`NaN`, 4개 테마 방 ID, 중복/단일/빈 해금 방 목록, `off`/`rain`/`fireplace`/`crickets`/`breeze` 및 범위 이탈 볼륨, 모든 감정 상태 및 `null`, 간식/영양식/100% 클램핑 | 5단계 조명 분류/래핑, 4개 방 고유 `ambientKind`·유효 핫스팟 좌표, 순환/중복 제거/폴백 정확성, 오프라인 환경음 5종 및 볼륨·게인 정규화(`0~0.72`), 유효 `rgba(` 오라, 실제 포만감 회복 델타·`hitFull` 전이·결정론적 파티클 버스트 정합성 검증 |

---

## 7. Phase 7: 96kbps 듣기 받아쓰기 정규화 · 오타/토큰 Diff 채점 · 힌트 · 큐 검증 (`TS-19`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-19** | `dictationUtils.ts` | 받아쓰기 텍스트 정규화·레벤슈타인/DP 오타 채점·점진 힌트·트랙별 큐·세션 보상 집계 | 스마트 따옴표/구두점/축약형 생략 입력, 1글자 철자 오타 및 부분 누락 문장, 0~2단계 힌트, 단어/취약/문장 트랙, 4라운드 결과 배열 | 공정한 대소문자·축약형 정답 판정, 근접 오타(`close`) 및 토큰별 `correct/typo/missing/extra` 식별, 3단계 마스킹 힌트 및 SM-2 등급(`good`/`hard`/`again`) 분기, 중복 없는 우선순위 큐 및 정확도·스트릭·EXP·코인 산출 일치 |

---

## 8. Phase 8: 통합 학습 설정 필터 · 요약 포맷 · 스토리지 동기화 · 퀴즈 그룹핑 검증 (`TS-20`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-20** | `studyFilterUtils.ts` | 학습 필터 정규화·활성 카운트·교집합 필터링·`·` 요약 포맷·`localStorage` 레거시 동기화·퀴즈 2그룹 카탈로그 | 비유효 `masteryFilter`/`selectedAlphabet` 입력, 북마크+취약+숙련도+알파벳 조합, 커스텀 `isWeakFn`, 모의 `window.localStorage` (`wordloop_show_edu_tag`), `QUIZ_CATALOG_GROUPS` | 안전한 기본값 정규화, 표시 옵션과 덱 축소 필터 분리 카운트, 다중 조건 교집합 정확 일치, `·` 구분 요약 생성, `wordloop_show_edu_tag` 양방향 동기화 및 9개 고유 퀴즈 모드 2그룹 무중복 분류 검증 |

---

## 9. Phase 9: 8차 자아성찰 감사 회귀 검증 (`TS-21`)

| ID | 대상 모듈 | 시나리오명 | 사전 조건 & 입력 | 기대 결과 |
| :--- | :--- | :--- | :--- | :--- |
| **TS-21** | `studyFilterUtils.ts` | 비편향 Fisher-Yates 셔플 · 라이트너 프로토타입 방어 · 안전 정수 파서 · RFC-4180 CSV 파싱 · 전체 필터 초기화 | 결정론적 PRNG, `__proto__`/`constructor`/`prototype`/`null`/`99`/`-4` 포함 객체, `NaN`/음수/소수 문자열, 쉼표·`""` 포함 CSV 행, `showEduTag: true` 활성 상태 | 원본 비변형 순열 생성, 예약 키·`null` 제외 및 `1~5` 정수 클램핑, 비유효 점수 폴백 복원, 인용 필드 정확한 분리, 초기화 시 활성 필터 수 `0` 도달 및 `sortOrder` 유지 |

---

## 10. 실행 이력 요약 (Execution Summary)

- **최종 실행 버전:** WordLoop `v4.28.1` (`42801`)
- **실행 명령:** `npm test` (`tsx --test tests/*.test.ts`)
- **최종 결과:** **21 suites / 77 tests / 77 pass / 0 fail**

| 단계 | 파일 | 포함 시나리오 | 테스트 수 | 결과 |
| :--- | :--- | :--- | :---: | :---: |
| Phase 1 (핵심 AI·SRS) | `tests/phase1-ai-srs.test.ts` | `TS-01` ~ `TS-03` | 10 | **10/10 PASS** |
| Phase 1 (지시봉·음소·콤보) | `tests/phase1-speech-gamification.test.ts` | `TS-04` ~ `TS-06` | 8 | **8/8 PASS** |
| Phase 2 (저장소·음성·게임·펫·유틸) | `tests/phase2-storage-voices-games.test.ts` | `TS-07` ~ `TS-11` | 13 | **13/13 PASS** |
| Phase 2 (보안·서버헬퍼·7차 회귀) | `tests/phase2-security-audit-regression.test.ts` | `TS-12` ~ `TS-14` | 10 | **10/10 PASS** |
| Phase 3 (취약 단어 덱·가상 스크롤) | `tests/phase3-weak-deck-virtual.test.ts` | `TS-15` | 4 | **4/4 PASS** |
| Phase 4 (단어 수첩 스프링 물리·광원) | `tests/phase4-notebook-flashcard.test.ts` | `TS-16` | 6 | **6/6 PASS** |
| Phase 5 (읽기 영어 발음 정제·청킹·경계) | `tests/phase5-english-pronunciation.test.ts` | `TS-17` | 5 | **5/5 PASS** |
| Phase 6 (루미의 학습 방 조명·배치·환경음·간식 보상) | `tests/phase6-lumi-study-room.test.ts` | `TS-18` | 6 | **6/6 PASS** |
| Phase 7 (96kbps 듣기 받아쓰기 드릴) | `tests/phase7-dictation-drill.test.ts` | `TS-19` | 5 | **5/5 PASS** |
| Phase 8 (학습 설정 드로어 · 필터 · 퀴즈 그룹핑) | `tests/phase8-ui-streamline-drawer.test.ts` | `TS-20` | 5 | **5/5 PASS** |
| Phase 9 (8차 감사 회귀 검증) | `tests/phase9-audit-regression.test.ts` | `TS-21` | 5 | **5/5 PASS** |
| **합계** | **11개 파일** | **`TS-01` ~ `TS-21`** | **77** | **77/77 PASS** |
