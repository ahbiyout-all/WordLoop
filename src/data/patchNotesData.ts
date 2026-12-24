export interface PatchNoteVersion {
  version: string;
  date?: string;
  isLatest?: boolean;
  tagline: string;
  highlights: {
    category: string;
    items: string[];
  }[];
}

import { APP_VERSION } from '../constants/version';
export { APP_VERSION };

export const PATCH_NOTES_DATA: PatchNoteVersion[] = [
  {
    version: '4.28.1',
    date: '2026-12',
    isLatest: true,
    tagline: '8차 자아성찰 심층 감사 · 오류 수정 · 전 문서 & 버전(42801) 전면 동기화',
    highlights: [
      {
        category: '🛡️ 데이터 안전성 · 파싱 · 셔플 알고리즘 강화 (`studyFilterUtils.ts` · `QuizMode.tsx`)',
        items: [
          '🔒 [라이트너 상자 안전 파서 & 최고점 보호]: `sanitizeLeitnerBoxes`로 저장 데이터 내 예약 키(`__proto__`, `constructor`, `prototype`)를 차단하고 상자 번호를 `1~5` 정수로 제한했으며, `parseSafeNonNegativeInt`로 스피드 퀴즈 최고점의 `NaN`·음수 손상을 원천 방지했습니다.',
          '🎲 [비편향 Fisher-Yates 셔플 전환]: `QuizMode` 내 편향된 `.sort(() => 0.5 - Math.random())` 정렬 2곳을 비편향 `shuffleArrayFisherYates`로 교체해 출제 공정성과 순열 균일성을 확보했습니다.',
          '📄 [RFC-4180 CSV 가져오기 & `.json.gz` 업로드 허용]: 쉼표와 이스케이프 따옴표(`""`)가 포함된 CSV 인용 필드를 정확히 파싱하는 `parseCsvRow`를 적용하고, `VocabList` 파일 선택기에 `.json.gz`/`.gz` 확장자를 추가해 압축 백업 직접 복원을 지원했습니다.',
        ],
      },
      {
        category: '🧹 타이머·오디오 누수 정리 & 상태 동기화 버그 수정',
        items: [
          '🎧 [모달·환경음 리소스 정리]: `DictationDrillModal` 중첩 포커스 타이머 추적·언마운트 음성 정지, `StudyOptionsDrawerModal` 닫힘/언마운트 테스트 재생 정지, `roomAmbienceService` 동적 풀벌레·장작불 노드 `onended` 연결 해제를 적용했습니다.',
          '🔄 [필터 초기화·홈 보기·라벨 정합]: `전체 초기화` 시 `showEduTag`까지 함께 초기화되어 활성 배지가 `0`으로 내려가도록 수정하고, `App.tsx` 토스트 타이머·`homeViewMode` 저장·`CurriculumExplorerModal` 태그 연동·전체 초기화 키 누락을 바로잡았으며 `Navbar`/`TodayHub` 라벨을 실제 카탈로그와 동일한 `9종 실전 퀴즈`로 맞췄습니다.',
        ],
      },
      {
        category: '🧪 Phase 9 회귀 테스트(`TS-21`) & `docs/` 전 문서 현행화',
        items: [
          '✅ [21개 스위트 · 77개 단위테스트 (`tests/phase9-audit-regression.test.ts`)]: 셔플·라이트너 방어·점수 파서·CSV 인용 파싱·전체 필터 초기화를 검증하고 `docs/` 10종 문서와 `README.md`, `server.ts` 폴백 버전을 모두 `v4.28.1 (42801)`로 동기화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.28.0',
    date: '2026-12',
    isLatest: false,
    tagline: '단어장·퀴즈 탭 UI 대정리 & TodayHub·단어장 연동 통합 학습 설정 드로어',
    highlights: [
      {
        category: '🎛️ 슬라이드오버 학습 설정 드로어 (`StudyOptionsDrawerModal.tsx` · `studyFilterUtils.ts`)',
        items: [
          '🗂️ [TodayHub · 단어장 양방향 실시간 동기화]: `TodayHub` 유틸리티 스트립의 `학습 필터 · 설정` 버튼과 `VocabList` 상단 `필터 · 옵션` 버튼이 동일한 슬라이드오버 드로어를 호출하며, 설정한 숙련도·취약 단어·북마크·A~Z·정렬·뜻 가리기·교육부 태그 상태가 즉시 동기화·저장됩니다.',
          '⚡ [4개 전용 탭 & 즉시 학습 연결]: `필터·정렬` · `발음·속도` · `자동 실행` · `백업·복원` 탭으로 복잡한 인라인 옵션을 분리하고, `TodayHub`에서 호출 시 `단어장에서 보기` · `3D 수첩 넘기기` · `96k 듣기 받아쓰기` · `취약 단어 집중 복습`으로 바로 진입할 수 있습니다.',
        ],
      },
      {
        category: '🧹 단어장(VocabList) & 퀴즈 허브(QuizMode) 시각적 복잡도 해소',
        items: [
          '📖 [`VocabList.tsx` 단일 도구 막대 & 요약 라인]: 상단 대형 그라데이션 인사 배너, 중복 런처 버튼, 점멸 상태 점, 중첩 필터 바, 400줄대 내장 옵션 모달을 제거하고 `단어/문장 전환 · 3,000 어휘 DB · 필터·옵션 · 직접 추가` 및 `·` 구분 요약 줄로 정리했습니다.',
          '🎯 [`QuizMode.tsx` 2단 그룹 카탈로그 & 접이식 필터]: 상단 히어로 배너와 9개 카드의 이모지·과잉 배지를 걷어내고 `핵심 실전 훈련` · `음성 회상 · 망각 관리` 2개 그룹의 단일 클릭 카드로 재구성했으며, 전체화면 퀴즈 상단 헤더를 한 줄로 통합하고 `필터·순서` 토글 패널을 추가했습니다.',
        ],
      },
      {
        category: '🧪 Phase 8 단위테스트(`TS-20`) 신설 & 전 문서 `v4.28.0` 동기화',
        items: [
          '✅ [20개 스위트 · 72개 단위테스트 (`tests/phase8-ui-streamline-drawer.test.ts`)]: 학습 필터 정규화·활성 카운트·교집합 필터링·`·` 요약 포맷·`localStorage` 레거시 교육부 태그 동기화·퀴즈 2그룹 9모드 무결성을 검증하고 버전·문서를 `v4.28.0 (42800)`으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.27.0',
    date: '2026-12',
    isLatest: false,
    tagline: '96kbps 뉴럴 TTS 영어 듣기 받아쓰기 드릴 & TodayHub/내비게이션 진입 동선 간소화',
    highlights: [
      {
        category: '🎧 96kbps 뉴럴 음성 영어 듣기 받아쓰기 드릴 (`DictationDrillModal.tsx` · `dictationUtils.ts`)',
        items: [
          '✍️ [사지선다 없는 능동 청해 인출 & 3트랙 지원]: `단어 (SRS 우선)` · `문장 받아쓰기` · `취약 단어` 트랙으로 원어민 96kbps 음성을 듣고 직접 영어로 타이핑해 철자까지 완전 인출하도록 설계했습니다(다음 문제 오디오 백그라운드 프리페치 & `0.75x ~ 1.15x` 로컬 속도 조절 지원).',
          '🔍 [단어·음절 근접 오타 정밀 피드백 & 2단계 점진 힌트]: 레벤슈타인 거리 및 문장 동적 정렬로 정확(`✓`) · 근접 오타(`~`) · 누락(`✕`) · 불필요 입력을 단어 단위로 시각화하며, `뜻·첫 글자 → 절반 철자` 2단계 힌트 및 `BatonTrackedText` 단어 클릭 재청취를 제공합니다.',
          '🔁 [SM-2 SRS · 습관 · 루미 보상 자동 연동]: 첫 시도 무힌트 정답은 `Good`, 힌트/수정 통과는 `Hard`, 정답 확인은 `Again`으로 즉시 복습 일정에 반영하고 루미 코인·경험치를 지급합니다.',
        ],
      },
      {
        category: '🧭 TodayHub & 상단 내비게이션 동선 간소화 (`TodayHub.tsx` · `Navbar.tsx`)',
        items: [
          '🎯 [TodayHub 히어로 2단 액션 집중]: `오늘의 3분 루틴 시작` 주 CTA 아래 `96k 듣기 받아쓰기`와 `취약 단어` 드릴을 나란히 배치하고, 중복 보조 버튼을 간결한 링크(`단어장 열기 · 랜덤 모드`)와 3스텝 루틴(`01 복습 인출 → 02 청해 철자 → 03 습관 완성`)으로 정리했습니다.',
          '🧹 [상단 탐색·도구 팝오버 중복 제거]: `탐색 · 게임` 메뉴 및 모바일 탐색 시트 최상단에 받아쓰기 드릴 진입 버튼을 배치하고, 우측 도구 팝오버에서 상단 바에 이미 노출된 중복 항목을 정리했습니다.',
        ],
      },
      {
        category: '🧪 Phase 7 단위테스트(`TS-19`) 신설 & 전 문서 `v4.27.0` 동기화',
        items: [
          '✅ [19개 스위트 · 67개 단위테스트 (`tests/phase7-dictation-drill.test.ts`)]: 따옴표/축약형 정규화, 근접 오타·문장 토큰 Diff 채점, 3단계 마스킹 힌트, SRS 큐 우선순위, 세션 보상 집계를 검증하고 버전·문서를 `v4.27.0 (42700)`으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.26.2',
    date: '2026-12',
    isLatest: false,
    tagline: '루미의 학습 방 밤하늘 풀벌레 소리 · 장작불 모닥불 소리 업그레이드 & 상시 0~100% 환경음 볼륨 조절/저장',
    highlights: [
      {
        category: '🦗 밤하늘 풀벌레 소리 추가 & 모닥불 소리 개선 (`roomAmbienceService.ts` · `roomAtmosphereUtils.ts`)',
        items: [
          '🌌 [`풀벌레` 오프라인 사운드스케이프 신설]: 잔잔한 밤공기 배경음 위에 3~4음절 귀뚜라미/풀벌레 울음소리를 근거리·원거리 두 음색으로 부드럽게 합성해 고요한 밤공부 분위기를 구현했습니다(모달 종료·전환 시 타이머 및 노드 완전 정리).',
          '🔥 [`모닥불` 사운드 정교화]: 기존 `밤공기` 프리셋을 `모닥불`로 명확히 정비하고, 따뜻한 저역 불빛 소음 위에 간헐적 장작불 타닥거림 크래클 효과를 추가했습니다.',
        ],
      },
      {
        category: '🎚️ 상시 환경음 볼륨 조절 & 로컬 자동 저장 (`PetSanctuaryModal.tsx` · `roomAmbienceService.ts`)',
        items: [
          '🔊 [0~100% 슬라이더 & `-`/`+` 10% 미세 조절]: 무음 상태에서도 환경음 메뉴 하단에 `0% ~ 100%` 볼륨 슬라이더와 `-`/`+` 버튼을 상시 제공하며, 내부 Web Audio 게인을 안전 상한(`0.72`)에 맞춰 부드럽게 스케일링합니다.',
          '💾 [볼륨 설정 기억 & 테스트 보강]: 사용자가 맞춘 환경음 볼륨을 로컬 스토리지에 저장해 다음 방문 시에도 유지하며, `TS-18` 단위테스트에 `crickets` 프리셋 및 볼륨·게인 정규화 검증을 추가했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.26.1',
    date: '2026-12',
    isLatest: false,
    tagline: '루미의 학습 방 간식 인터랙션·포만감 보상 연출 강화: 포물선 간식 던지기 · 스쿼시&스트레치 점프 · 파티클 버스트 · 포만감 바 증가 구간 반짝임 · 100% 황금 별 축하',
    highlights: [
      {
        category: '🍪 다단계 간식 인터랙션 애니메이션 (`PetCompanionVisual.tsx` · `index.css` · `roomAtmosphereUtils.ts`)',
        items: [
          '🥣 [포물선 간식 던지기 & 챱챱 바운스]: 간식(`🍪`)과 영양식(`🍲`)이 포물선을 그리며 루미에게 날아가면, 루미가 호흡 애니메이션과 충돌 없이 신나는 스쿼시&스트레치 점프로 받아먹습니다.',
          '✨ [황금·에메랄드 파동 링 & 결정론적 파티클 버스트]: 일반 간식은 에메랄드/옐로 스파클, 영양식과 포만감 100% 도달 시에는 황금빛 링과 풍성한 디럭스 파티클이 퍼집니다(`prefers-reduced-motion` 준수).',
          '💬 [실제 수치 기반 플로팅 보상 콜아웃]: 서비스가 반환한 실제 회복 포만감(`+22%` 등 클램핑 반영)·친밀도(`+6/+14`)·경험치(`+12/+32`)를 루미 머리 위 말풍선으로 선명하게 표시합니다.',
        ],
      },
      {
        category: '📊 포만감 바 보상 연출 & 간식 퀴즈 연동 (`PetSanctuaryModal.tsx`)',
        items: [
          '🌟 [포만감 증가 구간 반짝임 & 인라인 델타]: 상태 스트립의 `포만감` 바에서 새로 채워진 구간만 빛나며(`left: prev%`, `width: delta%`), `진화 EXP · 포만감 · 친밀도` 옆에 `+N` 수치가 잠깐 팝업된 뒤 사라집니다.',
          '🎉 [100% 가득 황금 별 축하 & 영양식 2단 차임]: 포만감이 `100%`에 도달하면 황금 별 콘페티와 따뜻한 셀 하이라이트가 울리고, 영양식 지급 시 기쁜 화음 차임이 뒤이어 재생되며 간식 퀴즈 보상에도 동일 연출이 적용됩니다.',
        ],
      },
      {
        category: '🧪 Phase 6 단위테스트(`TS-18`) 확장 & 전 문서 `v4.26.1` 동기화',
        items: [
          '✅ [18개 스위트 · 62개 단위테스트 (`tests/phase6-lumi-study-room.test.ts`)]: 포만감 보상 델타 클램핑, `hitFull` 전이, 이미 배부른 상태 처리 및 파티클 버스트 정합성 테스트 2건을 추가했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.26.0',
    date: '2026-12',
    isLatest: false,
    tagline: '루미의 학습 방 전면 개선: 투명 컷아웃 디오라마 · 시간대별 조명/부유 입자 · 오프라인 환경음 3종 · 인터랙티브 방 핫스팟 · 방 즉시 전환 · 단일 상태 바 정리',
    highlights: [
      {
        category: '🏡 살아 숨 쉬는 루미의 학습 방 디오라마 (`PetCompanionVisual.tsx` · `roomAtmosphereUtils.ts` · `pet_stage*_cutout.png`)',
        items: [
          '✨ [원형 스티커 → 방 안의 투명 컷아웃 캐릭터]: 2~5단계 루미의 배경을 투명 PNG로 정교하게 분리해 각 테마 방(햇살 책상·온실·별빛 다락·대도서관) 러그 위에 그림자와 함께 자연스럽게 서 있도록 개선했습니다(1단계 알은 따뜻한 원형 카메오 액자).',
          '🌅 [실시간 시간대 조명 & 방별 공기 연출]: 현지 시각에 따라 새벽빛·아침 햇살·오후·노을·밤의 공부방 조명과 램프 광원이 변하며, 방 특성에 맞는 먼지 입자·빛줄기·별빛 반짝임·잔잔한 호흡 애니메이션(`prefers-reduced-motion` 준수)을 추가했습니다.',
          '🪴 [방 안 오브젝트 핫스팟 & 해금 방 전환]: 책상(`5분 집중`), 창밖(`날씨 설정`), 간식/찻상(`간식 주기·퀴즈`)을 방 안에서 바로 누를 수 있고, 2개 이상 해금 시 좌우 화살표로 방을 즉시 옮길 수 있습니다.',
        ],
      },
      {
        category: '🎧 오프라인 공부방 환경음 & 레이아웃 대정리 (`roomAmbienceService.ts` · `PetSanctuaryModal.tsx`)',
        items: [
          '🌧️ [100% 오프라인 Web Audio 환경음 3종]: 외부 음원 없이 `빗소리`·`밤공기`·`산들바람` 배경 소리와 볼륨 슬라이더를 제공하며 창을 닫으면 자동으로 부드럽게 종료됩니다.',
          '🧹 [중복 포만감 바 제거 & 방 중심 풀와이드 레이아웃]: 좁은 좌측 칼럼에 갇혀 있던 방을 상단 풀와이드 히어로 스테이지로 확장하고, 대사창을 방 하단에 통합했으며 중복 표시되던 포만감 게이지를 단일 상태 스트립(`진화 EXP · 포만감 · 친밀도`)으로 깔끔하게 정리했습니다.',
        ],
      },
      {
        category: '🧪 Phase 6 단위테스트(`TS-18`) 추가 & 전 문서 `v4.26.0` 동기화',
        items: [
          '✅ [18개 스위트 · 60개 단위테스트 (`tests/phase6-lumi-study-room.test.ts`)]: 시간대 조명 래핑, 4개 방 좌표·환경 무드, 해금 방 순환, 환경음 프리셋 및 오라 폴백을 검증하고 버전·문서를 `v4.26.0 (42600)`으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.25.1',
    date: '2026-12',
    isLatest: false,
    tagline: '새 브랜드 앱 아이콘 적용: 종이 수첩 & 에메랄드 루프 리본 (파비콘 · PWA/iOS 홈 화면 아이콘 · 상단 네비게이션 로고 · 테마 컬러 통일)',
    highlights: [
      {
        category: '🎨 새 브랜드 앱 아이콘 일괄 적용 (`favicon.svg` · `icons/*.png` · `manifest.json` · `index.html` · `Navbar.tsx`)',
        items: [
          '📒 [수첩 & 루프 리본 모티프 벡터 파비콘]: 기존 단색 `W` 배지를 딥 포레스트 슬레이트 배경 위의 따뜻한 아이보리 스프링 수첩(접힌 모서리)과 에메랄드 실크 루프 리본 화살표 디자인으로 전면 교체했습니다.',
          '📱 [PWA · iOS · Android 홈 화면 전용 아이콘 & 테마 컬러]: 192×192 / 512×512 풀블리드 PNG 마스크 가능 아이콘과 180×180 Apple Touch 아이콘을 추가하고, 매니페스트·브라우저 `theme-color`를 `#132a26` / `#0d1e1c` 톤으로 맞췄습니다.',
          '🧭 [상단 네비게이션 로고 통합]: 데스크톱·모바일 상단 바의 기존 보라색 `W` 텍스트 박스를 새 `./favicon.svg` 아이콘으로 교체해 브라우저 탭·앱 설치 화면·실내 UI 전반의 시각 정체성을 일원화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.25.0',
    date: '2026-12',
    isLatest: false,
    tagline: '읽기 영어 발음 대폭 개선: 96kbps 스튜디오 뉴럴 TTS · 실제 WordBoundary 지시봉 정밀 동기화 · 영어 발음 정제기 · 장문 자동 청킹 · 다음 장 프리페치 · 웜 연결 풀',
    highlights: [
      {
        category: '🎙️ 96kbps 스튜디오 음질 & 웜 연결 풀 · 실제 WordBoundary (`server.ts` · `englishSpeechUtils.ts`)',
        items: [
          '🔊 [비트레이트 2배 향상 (`48kbps → 96kbps`)]: `/api/tts/neural` 합성을 `AUDIO_24KHZ_96KBITRATE_MONO_MP3`로 상향해 영어 치찰음(`/s/`, `/θ/`, `/f/`, `/ʃ/`, `/tʃ/`)과 끝음 명료도를 개선하고, 성우별 WebSocket 웜 연결 풀(유휴 45초 유지·장애 시 자동 재연결)로 반복 재생 지연을 줄였습니다.',
          '🎯 [실제 음절/단어 타임스탬프 동기화 (`wordBoundaryEnabled`)]: Microsoft Neural 엔진이 반환하는 실제 `WordBoundary` 밀리초 좌표를 오디오와 단일 패스로 캐싱(`?format=json`)해 지시봉(`BatonTrackedText`)이 축약형(`Don\'t`)·쉼표·강세 단어까지 오차 없이 따라갑니다.',
        ],
      },
      {
        category: '📖 영어 발음 정제기 · 장문 자동 청킹 · 프리페치 (`englishSpeechUtils.ts` · `speechService.ts` · `NotebookFlashcardModal.tsx`)',
        items: [
          '✨ [`cleanEnglishForSpeech` 신설]: `(n.)`/`[formal]` 문법 태그, `___`/`[ ? ]` 빈칸, 마크다운 기호, 한글 병기, 슬래시(`he/she`, `a/an`), 약어(`e.g.`, `vs.`), 스마트 따옴표를 읽기용 문장으로 정제하고 `APPLE` 같은 일반 대문자 단어는 소문자로 완화(단 `NASA`, `API`, `AI`, `USA` 등 약어는 유지)합니다.',
          '📚 [360자 초과 장문 기계음 폴백 제거 & 다음 장 프리페치]: 긴 영어 지문·롤플레잉 문장도 문장 경계 단위로 자동 분할해 끝까지 96kbps 뉴럴 음성으로 재생하며, 다음 청크와 수첩 다음 장 예문·단어를 백그라운드 프리페치해 지연 없이 즉시 재생합니다.',
          '🛠️ [추천 남성 음성 `Andrew` 502 장애 수정 (`neuralVoices.ts`)]: 응답이 끊기던 구형 `en-US-AndrewMultilingualNeural`을 정상 `en-US-AndrewNeural`로 교체(기존 저장 설정 자동 호환 별칭 유지)해 전체 남/여 10종 + 한국어 2종 모두 96kbps로 정상 재생됩니다.',
        ],
      },
      {
        category: '🧪 Phase 5 단위테스트(`TS-17`) 추가 & 전 문서 `v4.25.0` 동기화',
        items: [
          '✅ [17개 스위트 · 56개 단위테스트 전수 통과 (`tests/phase5-english-pronunciation.test.ts`)]: 영어 발음 정제·약어 보존·장문 청킹·`WordBoundary` 정렬·피치 안전 범위를 검증하고 버전 및 문서를 `v4.25.0 (42500)`으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.24.1',
    date: '2026-12',
    isLatest: false,
    tagline: '단어 수첩 넘기기 물리적 탄성(Spring Physics · 플릭 속도 관성 · 끝장 고무줄 저항) 및 다층 그림자·스페큘러 깊이감 고도화',
    highlights: [
      {
        category: '🌀 감쇠 조화 진동자 스프링 물리 & 모서리 리프트 (`notebookTurnUtils.ts` · `NotebookFlashcardModal.tsx`)',
        items: [
          '⚙️ [실시간 `requestAnimationFrame` 스프링 엔진 (`stepPageSpring`)]: 고정 CSS `cubic-bezier` 대신 반암시적 오일러 적분(`stiffness`/`damping`, `dt <= 32ms` 클램핑)으로 실제 종이의 탄성 오버슈트·안착을 구현하고, 드래그 놓음 시의 플릭 속도를 커밋/복귀 스프링에 그대로 전달해 손끝 관성이 자연스럽게 이어집니다.',
          '↕️ [끝장 쌍곡선 고무줄 저항 & 세로 모서리 틸트]: 첫/마지막 페이지에서 더 넘기려 하면 쌍곡선 저항(`computeRubberBandResistance`)과 탄성 반동(`edge-prev`/`edge-next`)이 작동하며, 위·아래를 잡는 위치(`grabOffsetY`)와 오른쪽 하단 접힌 모서리 클릭 시 미세한 상하 비틀림(`rotateX ±2.2°`)과 들림 스케일(`1.034`)을 더했습니다.',
        ],
      },
      {
        category: '🌘 다층 이동 그림자 · 책상 스포트라이트 · 스페큘러 광원 (`index.css` · `NotebookFlashcardModal.tsx`)',
        items: [
          '💡 [각도 연동 이동 캐스트 그림자 & 제본 홈 음영 (`computePageLighting`)]: 넘어가는 페이지의 진행률에 따라 아래 종이 위를 이동하는 부드러운 그림자 띠, 왼쪽 스프링 옆 상시 홈(Gutter) 음영, 종이 가장자리 `drop-shadow`, 앞면 스치는 음영과 따뜻한 반사광(Specular glint), 뒷면 음영을 실시간으로 합성합니다.',
        ],
      },
      {
        category: '🧪 Phase 4 단위테스트(`TS-16`) 확장 & 전 문서 `v4.24.1` 동기화',
        items: [
          '✅ [16개 스위트 · 51개 단위테스트 전수 통과 (`tests/phase4-notebook-flashcard.test.ts`)]: 스프링 수렴 및 `dt` 폭주 차단, 고무줄 저항 상한, 동적 그림자·모서리 틸트 계산을 추가 검증하고 버전·문서를 `v4.24.1 (42401)`으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.24.0',
    date: '2026-12',
    isLatest: false,
    tagline: '전체 화면 실제 수첩 넘기기(3D 드래그·스와이프 낱말카드 · 스프링 제본 · 종이 스택 두께 · 종이 넘김 효과음 · 하단 모서리 접힘 버튼) 도입',
    highlights: [
      {
        category: '📒 실제 수첩 질감의 전체 화면 낱말카드 모드 (NotebookFlashcardModal · notebookTurnUtils · VocabList · VocabCard · index.css)',
        items: [
          '📖 [3D 페이지 넘김 물리 & 직접 드래그/스와이프 (`NotebookFlashcardModal.tsx` · `notebookTurnUtils.ts`)]: 왼쪽 스프링 바인딩을 축(`transform-origin: left center`)으로 실제 수첩처럼 페이지를 밀어 넘기고(오른쪽→왼쪽 다음 장, 왼쪽→오른쪽 이전 장), 드래그 거리(22%) 또는 플릭 속도(0.42 px/ms) 임계값에 따라 자연스럽게 넘어가거나 제자리로 복귀합니다.',
          '🎨 [종이 수첩 디테일 & 리얼 종이 넘김 SFX (`index.css` · `sfxEngine.ts`)]: 아이보리 줄 노트·붉은 여백선·금속 스프링 링·남은 장 수에 비례하는 옆면 종이 스택(0~4겹)·접힌 오른쪽 하단 모서리 버튼·실크 북마크 리본·숙련도 잉크 스탬프·캐스트 그림자와 함께 Web Audio 필터 노이즈 기반 `paper_flip` 효과음을 제공합니다.',
          '⌨️ [편의 기능 & 완벽 동기화 (`VocabList.tsx` · `VocabCard.tsx`)]: 단어장 상단 `수첩 넘기기` 버튼 및 각 카드 우측 상단 확대 아이콘으로 즉시 진입하고, 키보드 단축키(`←`/`→`/`Space`, `Enter`/`M` 뜻 가림막 열기, `A`/`S` 발음 듣기, `Esc` 닫기), `자동 발음`, 하단 페이지 스크러버, `임의 페이지` 이동을 지원합니다.',
        ],
      },
      {
        category: '🧪 Phase 4 단위테스트(`TS-16`) & 전 문서 `v4.24.0` 동기화',
        items: [
          '✅ [16개 스위트 · 49개 단위테스트 전수 통과 (`tests/phase4-notebook-flashcard.test.ts`)]: 페이지 인덱스 안전 클램핑, 드래그 진행률 정규화, 거리/플릭 속도 임계값 및 끝장 경계, 종이 스택 두께 계산을 검증하고 버전·문서를 `v4.24.0 (42400)`으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.23.0',
    date: '2026-12',
    isLatest: false,
    tagline: '핵심 학습 루프 강화: 취약 단어 집중 복습 덱(오답 재큐잉·사유 배지·취약 필터) & 3,210단어/문장 반응형 윈도우 가상 스크롤(@tanstack/react-virtual) 도입 (100% 로컬 퍼스트)',
    highlights: [
      {
        category: '🎯 취약 단어 집중 복습 덱 & 오답 재도전 루프 (srsEngineService · FocusRoutinePlayer · TodayHub · VocabList · App)',
        items: [
          '🧠 [취약도 우선순위 점수 및 사유 배지 (`srsEngineService.ts`)]: 오답 횟수(`lapseCount`), 최근 평가(`again`/`hard`), 낮은 기억 지수(`easeFactor < 2.2`), 복습 도래(`overdue`), 학습 중(`level 1`) 상태를 종합해 점수를 산출하며 순수 미학습 단어는 오답 통계에서 제외했습니다. 카드 상단에 `오답 N회`, `재도전 필요`, `어려움 표시`, `기억 흔들림`, `복습 도래`, `학습 중` 배지를 표시합니다.',
          '🔁 [취약 모드 1회 자동 재큐잉 (`FocusRoutinePlayer.tsx`)]: 집중 복습 모드(`mode="weak"`)에서 `다시(Again)`를 선택하면 해당 단어가 큐 끝으로 1회 재삽입되어(`방금 놓친 단어 재도전` 안내) 같은 세션 안에서 즉시 재확인할 수 있습니다.',
          '🏠 [홈·단어장 원터치 진입 & 취약 필터 (`TodayHub.tsx` · `VocabList.tsx`)]: `TodayHub` 히어로 카드의 `취약 단어 집중 복습 (N)` 버튼과 `VocabList` 필터 바의 `취약 단어만 (N)` 토글·`집중 복습 덱` 바로가기를 추가했습니다(미학습 상태에서도 바로 시작할 수 있도록 선택적 보강 패딩 지원).',
        ],
      },
      {
        category: '⚡ 3,210단어·문장 반응형 윈도우 가상 스크롤 도입 (`@tanstack/react-virtual` · `virtualGridUtils.ts` · `VocabList.tsx`)',
        items: [
          '🚀 [실제 렌더링 DOM 상수화 및 동적 높이 측정]: 기존 누적 append(`IntersectionObserver`) 방식을 `@tanstack/react-virtual` `useWindowVirtualizer`로 전면 교체해 3,210개 단어와 문장을 스크롤해도 화면 근처 행만 DOM에 유지하고, 인라인 발음 파형 확장·열 전환·탭 전환 시 높이를 정확히 재측정합니다.',
          '📱 [반응형 1열/2열 분할 & 편의 UI]: `matchMedia` 기준 모바일 1열 / 태블릿·데스크톱 2열 그리드를 `groupIntoVirtualRows()`로 안정 분할하고, 전체 대비 현재 DOM 렌더링 카드 수 안내와 하단 안전 영역 위 `맨 위로` 플로팅 버튼을 제공합니다.',
        ],
      },
      {
        category: '🧪 Phase 3 단위테스트 확장(`TS-15`) & 문서 동기화',
        items: [
          '✅ [15개 스위트 · 45개 단위테스트 100% 통과 (`tests/phase3-weak-deck-virtual.test.ts`)]: 취약 단어 판별·우선순위 점수·사유 배지·통계·보강 패딩과 반응형 가상 그리드 행 분할(3,210건 포함)을 검증하고 `/docs/*` 및 버전을 `v4.23.0 (42300)`으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.22.1',
    date: '2026-12',
    isLatest: false,
    tagline: '7차 자아성찰(Self-Reflection & Deep Audit) 심층 감사: 음성 선점 취소(onCancel) · OS 보이스 비동기·성별 추론 경계 · 혼합 언어 검색 · OpenCode 키 검증/단일비행 뉴럴 TTS 캐시 · 공용 serverHelpers 분리 & 14개 스위트(41개) 단위테스트 구축',
    highlights: [
      {
        category: '🛠️ 7차 심층 감사(Deep Audit) 음성 재생 · 검색 · 뉴럴 TTS · OpenCode Zen · 보안 하드닝 (speechService · neuralVoices · VocabList · freeAiService · serverHelpers · server.ts)',
        items: [
          '🔇 [음성 미리듣기/발화 선점 시 UI 고착 방지 (`speechService` · 7개 컴포넌트)]: 다른 음성을 누르거나 정지할 때 이전 `speakWithCallbacks()`의 `onCancel` 콜백이 즉시 호출되도록 `flushCancelledSpeakCallback()`을 도입해 `VoiceSelectorPanel`(재클릭 정지 토글 포함)·`AudioSettingsModal`·`PronunciationModal`·`VocabList`·`InlinePronunciationWaveform`·`SentenceShadowingGame`의 재생 버튼 로딩 상태 고착을 해소했습니다.',
          '🎙️ [비동기 OS 보이스 로딩 · 성별 단어 경계 추론 & 혼합 언어 검색 (`speechService` · `neuralVoices` · `AudioPlayerBar` · `VocabList` · `vocabSearchUtils`)]: `window.speechSynthesis.onvoiceschanged` 발생 시 `subscribe` 리스너에게 갱신을 통지하고, 단위테스트에서 적발된 `inferOsVoiceGender()`의 부분문자열 오탐(`custom`→`tom`, `woman`→`man`)을 단어 경계 정규식(`hasHint`)으로 교정했습니다. 또한 `VocabList` 한글 뜻 속 영문 약어(`AI`, `SNS`)와 소문자 검색어 대소문자 불일치·정렬 null 안전성을 해결했습니다.',
          '🔑 [OpenCode Zen 개인 키 검증 · 뉴럴 TTS 단일비행 & 바이트 예산 캐시 · `serverHelpers` 분리 (`server.ts` · `serverHelpers.ts` · `ApiKeyModal` · `freeAiService`)]: 비유효 OpenCode 키 전송 시 서버 `400` 거절 및 클라이언트 사전 검증·`usedPersonalKey` 조건부 저장을 적용하고, `/api/tts/neural`에 `hasSpeakableTtsText` 가드·단일비행(`neuralTtsInFlight`) 중복 합류·`24MB` 바이트 예산 LRU 퇴거를 구현했습니다. 아울러 `sanitizeInputText`의 `lesson=2` 단어 경계 버그를 수정하고 서버 순수 헬퍼 15종을 `src/utils/serverHelpers.ts`로 분리했습니다.',
        ],
      },
      {
        category: '🧪 Phase 1~2 확장 단위테스트 스위트 구축 및 전 `/docs` 동기화 (`tests/*.test.ts` · `docs/TEST_SCENARIOS.md` · `/docs/*`)',
        items: [
          '✅ [14개 테스트 스위트 · 41개 단위테스트 100% 통과 (`npm test`)]: `TS-01~TS-06`(Phase 1 핵심 AI·SRS·지시봉·음소·콤보)에서 `TS-07~TS-14`(Phase 2 스토리지·성우 카탈로그·인지게임·펫·유틸·보안·7차 감사 회귀)까지 확장해 외부 의존성 없는 `node:test` 기반 41개 검증을 모두 통과했습니다.',
          '📚 [전 `/docs` 문서 v4.22.1 현행화]: `TEST_SCENARIOS.md`, `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `USER_GUIDE.md`, `PATCH_NOTES.md`, `WorkLog.md`, `docs/README.md`, `README.md`를 `v4.22.1 (42201)` 기준으로 동기화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.22.0',
    date: '2026-12',
    isLatest: false,
    tagline: '스튜디오 뉴럴 원어민 남/여 영어 음성 10종(여성 5 · 남성 5 · 한/영 성별 자동 매칭), OpenCode Zen 직접 엔진 · $0 무료 모델 자동 동기화 · 개인 키 지원 & 앱 시작 시 랜덤 단어 정렬 적용',
    highlights: [
      {
        category: '🗣️ 자연스러운 원어민 남/여 뉴럴 영어 음성 10종 & 지시봉·폴백 업그레이드 (server.ts · neuralVoices.ts · speechService.ts · VoiceSelectorPanel.tsx · AudioSettingsModal · VocabList · AudioPlayerBar)',
        items: [
          '🎙️ [고품질 뉴럴 음성 엔진 (`/api/tts/neural`) 및 남/여 10종 보이스]: 기존 기계적인 OS/단일 웹 음성 대신 Microsoft Edge Neural 고음질 MP3 합성을 안전 서버 프록시(엄격한 허용 보이스 목록·XML 이스케이프·메모리 LRU 캐싱)로 연결해 원어민 회화에 가까운 억양과 연음을 제공합니다.',
          '👩👨 [여성 5종 + 남성 5종 & 원터치 미리듣기]: 미국·영국·호주 억양의 여성(`Ava`, `Aria`, `Jenny`, `Hollie`, `Natasha`) 및 남성(`Andrew`, `Brian`, `Guy`, `Oliver`, `William`) 음성을 성별 필터와 `▶ 들어보기` 미리듣기 버튼으로 고를 수 있으며, 한국어 뜻 읽기도 선택한 영어 성별에 맞춰 `SunHi`/`InJoon` 뉴럴 음성으로 자연스럽게 매칭됩니다.',
          '🧭 [지능형 OS 음성 품질 랭킹 & 무중단 오프라인 폴백]: `Natural/Neural/Online/Enhanced/Google` 음성을 우선 배치하고 구형 기계음(`David`/`Zira`/`eSpeak`) 기본값은 자동으로 뉴럴 음성으로 업그레이드하며, 오프라인·정적 환경에서는 성별과 억양이 일치하는 기기 음성과 지시봉으로 매끄럽게 전환됩니다.',
        ],
      },
      {
        category: '🤖 OpenCode Zen 직접 엔진 선택 · $0 무료 모델 자동 동기화 · 개인 무료 키(BYOK) 지원 (server.ts · apiClient.ts · freeAiService.ts · ApiKeyModal.tsx)',
        items: [
          '⚡ [OpenCode Zen 전용 모드 & 실시간 무료 모델 자동 갱신]: OpenCode Zen 공식 카탈로그에서 무료(`$0`) 모델만 6시간 주기 및 수동 버튼(`무료 모델 자동 갱신`)으로 자동 감지·정렬(`big-pickle`, `mimo-v2.6-flash-free`, `deepseek-v4.1-flash-free` 등)하고, 8개 전체 AI 기능 라우트에 직접 연결합니다.',
          '🔑 [(선택) OpenCode Zen 개인 무료 API 키 등록·검증]: 공용 키가 혼잡(429)할 때 개인 무료 OpenCode 키를 등록·테스트해 우선 사용할 수 있으며, 브라우저 로컬 저장소에만 보관되고 캐시 초기화 시에도 보존됩니다.',
        ],
      },
      {
        category: '🔀 앱 최초 실행 시 단어장·문장장 기본 랜덤 정렬 (VocabList.tsx)',
        items: [
          '🎲 [결정론적 세션 랜덤 정렬]: 앱을 처음 열면 단어장과 문장장이 자동으로 랜덤(`랜덤`) 모드로 체크되어 매 세션 새로운 순서로 학습하며, 북마크/숙달도 변경 시 카드 순서가 뒤섞이지 않도록 안정적으로 유지됩니다.',
        ],
      },
    ],
  },
  {
    version: '4.21.1',
    date: '2026-12',
    isLatest: false,
    tagline: '6차 자아성찰(Self-Reflection & Deep Audit) 심층 감사: 발음 녹음·음성인식·Blob 메모리 누수 차단, 펫 콤보 지표·AudioWaveform 목표 문장 동기화, 3계층 백업·복구·초기화 통합 및 전 /docs 문서 현행화',
    highlights: [
      {
        category: '🛠️ 6차 심층 감사(Deep Audit) 발음 오디오 생명주기 · Waveform · 펫 지표 · 3계층 영구 저장 안정화',
        items: [
          '🎙️ [발음 녹음·음성인식 생명주기 & Blob URL 누수 차단 (PronunciationModal · ShadowAudioRecorder)]: 모달 닫힘·언마운트·연습 문장 전환·마이크 권한 거부 시 `SpeechRecognition.abort()`, 타이머, `MediaRecorder` 리스너 분리 및 `MediaStream` 트랙 정리를 즉시 보장해 백그라운드 잔류 녹음과 언마운트 후 상태 업데이트를 방지했습니다. 또한 로컬 음성 파형 `blob:` URL을 레지스트리로 추적해 교체·삭제·닫힘 시 `URL.revokeObjectURL()`로 즉시 회수합니다.',
          '🌊 [AudioWaveform 목표 문장 동기화 & SpeechRecognition 전체 결과 안정화 (PronunciationModal)]: 음성 파형 비교기(`AudioWaveform`)의 `targetText`가 초기 단어에 고정되던 stale prop을 현재 활성 단어·문장(`currentTargetText`)으로 교정하고, 음성 인식 인스턴스를 마운트 1회 초기화·안전 정리 구조로 전환해 최종 발화 판별 정확도를 높였습니다.',
          '🐾 [펫 컴패니언 발음 콤보 지표 & 3계층 백업·복구·초기화 완전 통합 (petCompanionService · studentGamificationService · deviceStorageService · persistentStorageEngine · App · ErrorBoundary)]: `getPetSentimentIndicator`, `buildPetMoodTrend7Days`, `rewardPetStudyAction`이 `pronComboCount`를 일일 활동 지표로 반영하도록 수정하고, `pronunciationCombo`와 `pronunciationBonusExp`를 JSON/Gzip 백업·IndexedDB·로컬 폴더 동기화 및 전체 초기화·캐시 삭제에 통합했습니다. `App.tsx`의 `handleImportData`도 3계층 복원 파이프라인으로 통합해 콤보·펫·경험치가 손실 없이 복원됩니다.',
        ],
      },
      {
        category: '📚 전 /docs 기술·보안·자아성찰·출시가이드·DLL·사용자 문서 v4.21.1 동기화',
        items: [
          '📝 [전수 문서 현행화]: `SELF_REFLECTION_AUDIT.md`, `SECURITY_REPORT.md`, `ARCHITECTURE.md`, `DLL_SPECS.md`, `PLAYSTORE_LAUNCH_GUIDE.md`, `USER_GUIDE.md`, `PATCH_NOTES.md`, `WorkLog.md`, `docs/README.md` 및 루트 `README.md`를 v4.21.1(42101) 기준으로 일괄 동기화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.21.0',
    date: '2026-12',
    isLatest: false,
    tagline: '연속 90점↑ 발음 콤보 미터 애니메이션, 학생 경험치(EXP)·펫 코인·간식 보너스 실시간 연동 & FEVER 마일스톤 시스템 구현',
    highlights: [
      {
        category: '🔥 90점↑ 발음 콤보 미터 · FEVER 연출 · 펫/학생 EXP 보너스 연동 (PronunciationModal · petCompanionService · studentGamificationService)',
        items: [
          '⚡ [단계별 콤보 미터 & 전용 애니메이션 (`index.css` · `PronunciationModal.tsx`)]: 90점 이상 발음을 연속 기록하면 콤보 미터가 1연속 점화 → 2연속 펫 연동 → 3연속↑ FEVER 모드로 충전되며, 서지(`pron-combo-surge`), 마일스톤 노드 팝(`pron-combo-node-pop`), 보상 토스트(`pron-bonus-toast`), 90점 미만 초기화 시 재도전 쉐이크(`pron-combo-break`) 애니메이션이 재생됩니다(`prefers-reduced-motion` 준수).',
          '🐾 [실제 학생 EXP · 펫 코인/경험치/간식 실시간 지급]: 1콤보부터 학생 경험치(`+10 / +25 / +50 / +35+ EXP`)가 누적(`wordloop_pron_combo_bonus_exp_v1`)되어 상단 레벨 바와 학습 통계 상세 내역(`발음 콤보 보너스`)에 즉시 반영되며, 2콤보 이상 달성 시 펫 컴패니언 보너스(`pronunciation_combo` — 펫 EXP·코인·일반/특수 간식·기분 로그)가 함께 지급되고 3콤보↑ 달성 시 컨페티 축하 효과가 터집니다.',
          '🔄 [세션 유지 · 직관적 보상 피드백 & 초기화 연동]: 최고 콤보 기록과 현재 연속 횟수를 로컬 저장(`wordloop_pronunciation_combo_v1`)에 유지하고 펫 상태·획득 보상 배지를 모달 안에서 실시간 확인하며, 전체 데이터 초기화 시 콤보 및 보너스 경험치도 함께 깨끗이 초기화됩니다.',
        ],
      },
    ],
  },
  {
    version: '4.20.0',
    date: '2026-12',
    isLatest: false,
    tagline: '발음 실시간 측정 모달(PronunciationModal) 성공·보완·재도전 시각 애니메이션, 3단계 인터랙티브 가이드 아이콘 & 원터치 교정·재청취 UX 강화',
    highlights: [
      {
        category: '🎙️ 3단계 발음 피드백 애니메이션 · 상태별 효과음 · 가이드 아이콘 (PronunciationModal · index.css)',
        items: [
          '🏆 [점수 구간별 애니메이션 & 테마 분리 (80점↑ / 50~79점 / 50점↓)]: 기존 모든 점수대에서 동일하게 초록색으로 표시되던 평가 카드를 통과(에메랄드 팝·반짝임+트로피 버스트), 보완(앰버 넛지+타겟 아이콘), 재도전(로즈 쉐이크+회전 가이드) 3단계로 명확히 분리하고 매 시도마다(`evaluationSeq`) 애니메이션과 전용 효과음이 자연스럽게 재생되도록 개선했습니다.',
          '🧭 [3스텝 실시간 연습 가이드 바 & 라이브 이퀄라이저]: 표적 문장 상단에 `1. 원어민 듣기 → 2. 따라 말하기 → 3. 점수·교정 확인` 직관적 아이콘 스트립을 배치해 현재 단계와 완료 상태를 즉시 알 수 있으며, 녹음 중에는 4채널 사운드바 이퀄라이저가, 무음 자동 종료 시에는 부드러운 알림 쉐이크와 `다시 발음하기` 바로가기 버튼이 표시됩니다.',
          '🎯 [80점 합격선 마커 · 클릭 가능한 단어별 아이콘 칩 · 다음 행동 가이드]: 점수 바에 80점 합격 기준선을 시각화하고, 단어별 결과 칩에 체크/X 아이콘과 원어민 발음 즉시 듣기 기능을 탑재했으며, 결과 카드 하단에 `원어민 듣기`·`바로 재도전`·`음절 교정 보기` 원터치 버튼을 배치하고 음절 진단 카드의 상태 표식을 직관적인 벡터 아이콘으로 통일했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.19.1',
    date: '2026-12',
    isLatest: false,
    tagline: '5차 자아성찰(Self-Reflection & Deep Audit) 심층 감사: 키보드 리사이즈 모드 감지·Android 태블릿 안전영역 보강, 온보딩 모달 320px 반응형 푸터·초기화 정리 및 전 /docs 문서 현행화',
    highlights: [
      {
        category: '🛠️ 5차 심층 감사(Deep Audit) 모바일 뷰포트 · 온보딩 · 복구 안정화 (deviceViewportService · FirstUserGuideModal · ErrorBoundary · App · server)',
        items: [
          '⌨️ [리사이즈 모드 가상 키보드 감지 사각지대 & 폰트 점프 해결 (deviceViewportService.ts)]: interactive-widget=resizes-content 및 Android Keyboard.resize=body 환경에서는 키보드 열림 시 layoutHeight와 visualHeight가 동시에 축소되어 기존 높이차(heightDelta) 검사가 작동하지 않던 결함을 방향별 기준 높이(baselineHeightByOrientation) + focusin/focusout 추적으로 해결했습니다. 또한 키보드 표시 중에도 루트 글꼴 배율(--wl-font-scale)이 급격히 축소되지 않도록 고정 기준 높이를 유지하고, Android 독립 태블릿(>=768px)까지 상단 핀홀·제스처 바 폴백을 확장했습니다.',
          '🧭 [첫 사용자 가이드 모달 성능·키보드·320px 푸터 교정 (FirstUserGuideModal.tsx)]: 모달이 닫혀 있을 때 불필요하게 실행되던 동기 localStorage 읽기를 useMemo(isOpen)로 지연하고, 1단계 이름 입력 후 다음 단계 전환 시 가상 키보드가 남지 않도록 activeElement.blur()를 추가했으며, 320px 초소형 모바일에서도 푸터 버튼이 가로로 넘치지 않도록 반응형 줄바꿈을 적용했습니다.',
          '🛡️ [복구 화면 안전 영역 · 전체 초기화 완결성 & 서버 메타데이터 현행화 (ErrorBoundary · App · server.ts)]: ErrorBoundary 오류 복구 화면에 --wl-vvh 및 --wl-safe-* 안전 여백을 적용하고, 전체 초기화·캐시 정리에 지시봉 음성 캘리브레이션 및 홈 뷰 키를 포함했으며, server.ts의 구버전 폴백 문자열(4.8.0)을 4.19.1(41901)로 갱신했습니다.',
        ],
      },
      {
        category: '📚 전 /docs 기술·보안·자아성찰·출시가이드·DLL·사용자 문서 v4.19.1 전면 동기화',
        items: [
          '📝 [전수 문서 현행화]: v4.17.1에 머물러 있던 SELF_REFLECTION_AUDIT.md, SECURITY_REPORT.md, PLAYSTORE_LAUNCH_GUIDE.md, DLL_SPECS.md와 v4.12.1에 머물던 루트 README.md 및 ARCHITECTURE.md, PATCH_NOTES.md, WorkLog.md, USER_GUIDE.md, docs/README.md 전체를 v4.19.1(41901) 기준으로 일괄 동기화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.19.0',
    date: '2026-12',
    isLatest: false,
    tagline: '모바일 기기 화면 비율 자동 인식·전체 UI/폰트 스케일링 & 상단 핀홀(노치)·하단 내비게이션/바 겹침 방지 안전 영역(모바일 웹 & Android APK)',
    highlights: [
      {
        category: '📱 실시간 모바일 화면 인식 & 자동 비율 맞춤 (deviceViewportService.ts · index.css · main.tsx)',
        items: [
          '📐 [기기 크기·방향·가상 키보드 자동 캘리브레이션]: visualViewport API와 env(safe-area-inset-*) 실시간 프로브를 결합해 화면 폭·높이(compact-phone/phone/phablet/tablet/desktop), 가로·세로 회전, 모바일 소프트 키보드 열림 여부를 즉시 감지합니다.',
          '🔠 [전체 화면·모달·글자 크기 유동 스케일링]: 기기 해상도에 맞춘 --wl-font-scale(0.875x~1.0x)과 --wl-vvh 런타임 변수를 루트에 반영하고, HTML viewport에 viewport-fit=cover 및 interactive-widget=resizes-content를 적용해 소형 스마트폰부터 태블릿·데스크톱까지 균형 잡힌 비율을 자동 유지합니다.',
        ],
      },
      {
        category: '🛡️ 상단 핀홀(노치)·하단 기본 바/모달 겹침 전면 방지 (Navbar · AudioPlayerBar · 전 모달/전체화면)',
        items: [
          '📸 [모바일 웹 & Android APK 이중 안전 영역 확보]: 브라우저 안전 여백과 함께 Android WebView/Standalone APK 환경에서 env(safe-area-inset-top/bottom)가 0px로 보고되는 기기까지 자동 보정(--wl-safe-top, --wl-safe-bottom)해 상단 카메라 핀홀·노치·시스템 제스처 바와 헤더·배너·전체화면 게임이 겹치지 않습니다.',
          '🗂️ [상하단 안전 여백 반응형 모달 & 하단 바 공존 배치]: 25종 전체 팝업 모달·모바일 탐색 시트·퀴즈/게임 전체화면에 wl-modal-backdrop/wl-modal-panel/wl-bottom-sheet-panel/wl-fullscreen-safe 안전 규격을 일괄 적용하고, 하단 미니 오디오 바와 토스트가 모바일 4탭 내비게이션 바 위로 자동 적층되며 키보드 입력 시 하단 바가 자동 숨김 처리됩니다.',
        ],
      },
    ],
  },
  {
    version: '4.18.0',
    date: '2026-12',
    isLatest: false,
    tagline: '첫 방문 사용자를 위한 4단계 인터랙티브 사용법 안내 모달, 실시간 지시봉 체험 샌드박스 & 상단 ? 도움말 재열기 경로 추가',
    highlights: [
      {
        category: '🧭 첫 사용자 단계별 인터랙티브 온보딩 가이드 (FirstUserGuideModal · App · Navbar)',
        items: [
          '🎯 [1단계 — 이름·아바타·일일 목표 빠른 설정]: 첫 실행 시 기존 무거운 전체 프로필 창 대신 4단계 인터랙티브 가이드가 열리며, 이름·아바타·하루 목표 단어(10/20/30/50 프리셋 및 슬라이더)와 예상 학습 시간·주간 누적 단어를 실시간으로 미리보며 즉시 저장할 수 있습니다.',
          '🪄 [2단계 — 3분 집중 루틴 & 속도 연동 지시봉 직접 체험]: SM-2 3단계 집중 루틴 구조 안내와 함께 실제 원어민 TTS 및 속도 조절(0.8x~1.3x)·단어 클릭 이어 듣기가 작동하는 라이브 지시봉 체험 샌드박스를 제공합니다.',
          '🚀 [3~4단계 — 핵심 모드 탐색 · 펫·3계층 온디바이스 저장 & ? 버튼 언제든 다시 열기]: 발음 파형 교정·AI 원어민 회화·16종 인지 게임·오픈 사전으로 바로 이동할 수 있고, 상단 내비게이션의 ? 도움말 버튼과 설정/탐색 메뉴에서 언제든 사용법 안내를 다시 열 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '4.17.1',
    date: '2026-12',
    isLatest: false,
    tagline: '4차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 및 지시봉 레이아웃·비동기 타이머 경합·오디오 완료 대기·문서 전면 동기화',
    highlights: [
      {
        category: '🛠️ 4차 심층 감사(Deep Audit) 핵심 결함 6건 수정 (BatonTrackedText · AudioPlayerBar · speechService · audioEngine)',
        items: [
          '📐 [단일 행 지시봉 공백 소실 및 미니 바 스크롤 교정 (BatonTrackedText · AudioPlayerBar · QuizMode)]: singleLine 모드에서 Flexbox(inline-flex flex-wrap) 사용으로 단어 사이 공백 토큰이 0px로 붕괴되고 줄바꿈·지시봉 잘림이 발생하던 문제를 inline-block whitespace-nowrap pt-3.5로 교정했습니다. AudioPlayerBar 최소화/확장 바에는 autoScrollContainerRef를 연결하고, QuizMode 영어 표제어에서는 singleLine을 해제해 좁은 화면 숙어 줄바꿈을 보호했습니다.',
          '⏱️ [슬라이더 드래그 마감 무한 연장 & 이전 발화 레이스 차단 (speechService)]: 지시봉 속도 보정 슬라이더를 연속 드래그할 때 현재 단어 경과 시간이 초기화되던 현상을 currentWordStartedAtMs 보존 방식으로 해결하고, speakWithCallbacks()에 시퀀스(speakCallbacksSeq) 가드 및 maybeResyncActiveBatonSpeed() 콜백 보존을 추가해 배속 전환 중 구버전 onend 경합과 콜백 유실을 차단했습니다.',
          '🎙️ [순차 발음 비교 조기 중단 & 음절 카드 지시봉 동기화 (audioEngine · PronunciationModal)]: 고정 5초(words * 520ms) 추측 타이머 대신 speechService.speakOnce 완료/오류 콜백 + 안전 타임아웃으로 긴 문장 조기 절단을 방지하고, 발음 연습 모달 원어민 듣기 버튼에도 sourceId를 연결해 지시봉이 정확히 따라가도록 보강했습니다.',
        ],
      },
      {
        category: '📚 전 /docs 기술·보안·아키텍처·사용자 문서 v4.17.1 현행화',
        items: [
          '📝 [자아성찰·보안·아키텍처·DLL·출시가이드·패치노트·작업로그 일괄 동기화]: v4.12.1에 머물러 있던 SELF_REFLECTION_AUDIT.md, SECURITY_REPORT.md, PLAYSTORE_LAUNCH_GUIDE.md, DLL_SPECS.md와 ARCHITECTURE.md의 구버전 표기를 포함한 /docs 전체 문서를 v4.17.1(41701) 기준으로 현행화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.17.0',
    date: '2026-12',
    isLatest: false,
    tagline: '음절·강세 프로소디 모델, 음성 엔진별 자동 속도 학습 캘리브레이션, 무드리프트 절대 타임라인 & 재생 중 무중단 지시봉 보정으로 단어 이동 정밀도 대폭 강화',
    highlights: [
      {
        category: '🎯 음성별 자동 속도 학습 & 음절·휴지 프로소디 모델 (speechBatonUtils.ts · speechService.ts)',
        items: [
          '🧠 [음성 엔진별 실시간 자동 속도 학습 (Voice Tempo Calibration)]: 실제 발화가 끝날 때마다 예측 시간과 실측 발화 시간을 비교해 현재 사용 중인 TTS 음성(Google·Samsung·Microsoft·Apple·폴백 오디오)의 고유 속도를 지수이동평균(EMA)으로 자동 학습·저장하여 다음 문장부터 지시봉 박자를 자동으로 맞춥니다.',
          '🔤 [영어 음절·약어·숫자·문장부호 프로소디 정밀 계산]: 단순 글자 수가 아니라 영어 음절(묵음 -e, -ed/-es, 이중모음 분리), 대문자 약어(USA/API), 숫자/한글 음절 및 말줄임표·세미콜론·쉼표 휴지를 반영해 실제 말하기 리듬과 일치시켰습니다.',
        ],
      },
      {
        category: '⚡ 무드리프트 절대 타임라인 · 무중단 보정 · 40ms 오디오 추적 (speechService.ts · BatonTrackedText.tsx · AudioSettingsModal.tsx)',
        items: [
          '⏱️ [performance.now() 절대 마감 스케줄러 & onboundary 멈춤 복구]: 누적 setTimeout 지연을 제거하고 단어 경계 이벤트의 비단어 리셋 방지 및 중간 멈춤 자동 복구 워치독을 탑재했습니다. HTML5 폴백 오디오 역시 40ms 고주파 폴링과 누적 음향 가중치 매핑으로 짧은 단어도 놓치지 않습니다.',
          '🎛️ [재생 중 무중단 지시봉 속도 재동기화 & 캘리브레이션 상태 UI]: 발음 재생 도중 지시봉 속도 보정(0.7x~1.3x)을 움직여도 음성이 끊기지 않고 지시봉 템포만 즉시 재계산되며, 오디오 설정 모달에서 자동 동기화 배율(N문장 학습됨) 확인과 초기화를 지원합니다.',
        ],
      },
    ],
  },
  {
    version: '4.16.0',
    date: '2026-12',
    isLatest: false,
    tagline: '사전·커리큘럼·일일 퀘스트·전 퀴즈/인지·퍼즐 게임·발음 교정/녹음 기록·미니 플레이어·부모님 잔소리 팝업까지 말하기 속도 연동 지시봉 100% 확장 적용',
    highlights: [
      {
        category: '🔍 사전·커리큘럼·미니 플레이어·퀴즈/퀘스트/알림 전면 확장 (10개 핵심 화면 추가 통합)',
        items: [
          '📖 [오픈 사전 · 커리큘럼 · 일일 퀘스트 · 약점 분석 · 단어 카드]: CommercialDictionarySearch(표제어·예문·영영 정의·정의 예문), CurriculumExplorerModal(단어·예문), DailyQuestModal(오늘의 단어·예문), StatsDashboard(약점 단어), VocabCard 표제어, VocabList 랜덤 대표 문장에 속도 연동 지시봉 및 단어 클릭 이어 듣기를 적용했습니다.',
          '🎛️ [미니 플레이어 가로 자동 스크롤 · 잔소리 팝업]: BatonTrackedText에 단일 행 가로 자동 스크롤을 추가해 AudioPlayerBar 최소화 플로팅 바에서도 단어를 따라가며, SurpriseParentNagPopup 영어/이중언어 응원 멘트에도 지시봉이 동작합니다.',
        ],
      },
      {
        category: '🎮 전 퀴즈·인지·퍼즐 게임 · 발음 교정 & 녹음 히스토리 통합 (15개 게임/음성 UI)',
        items: [
          '🧠 [QuizMode 전 모드 & 16종 인지·퍼즐 게임 확대]: QuizMode(빈칸 Cloze·스피드·객관식·오답 복습·영영풀이 공개), SentenceSpeedRushGame(보기 및 방금 완성한 문장 티커), FlashcardRecallGame, MetacognitiveDuelGame, ScaffoldedContextGame, GameScaffoldingBar(3단계 예문 힌트), RhythmWordGame, SwipeMatchGame, WordMatchGame, StudentWordGame(스펠링·스피드 영영풀이), WordBlockGame, CrosswordGame, PetFoodQuizOverlay에 지시봉을 연동했습니다.',
          '🎙️ [발음 교정 리포트 · 녹음 기록 비교 재생]: PronunciationModal(히스토리·그룹 단어·구간 듣기), PronunciationCorrectionReport(최소대립쌍 비교 포함), RecordingHistoryModal(대상 문장 원음/내 발음 순차 비교 재생 시 지시봉 이동)까지 통합했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.15.0',
    date: '2026-12',
    isLatest: false,
    tagline: '말하기 속도 연동 단어별 지시봉 이동을 단어/문장 카드·하단 플레이어·루틴·발음/파형·쉐도잉·문장게임·펫·오디오 설정 등 앱 전 영역으로 확대 적용',
    highlights: [
      {
        category: '🪄 전 학습 영역 중앙 지시봉 추적 엔진 & 공용 컴포넌트 (speechService.ts · speechBatonUtils.ts · BatonTrackedText.tsx)',
        items: [
          '⚡ [중앙 SpeechService 지시봉 브로드캐스트 & O(1) 선택적 렌더링]: playItem·playItemFromChar·speakOnce·speakWithCallbacks 전 경로에서 말하기 속도(rate^0.92 / rate^0.78)·지시봉 보정(batonPace 0.7x~1.3x)을 반영한 단어 경계 상태를 송출하며, useSpeechBatonMatch 훅으로 현재 재생 중인 카드/문장만 정밀 렌더링해 수천 개 단어 목록에서도 지연이 없습니다.',
          '🎛️ [글로벌 지시봉 속도 보정(0.7x~1.3x) & 실시간 중도 재동기화]: 오디오 설정 모달(AudioSettingsModal) 테스트 미리보기와 상단 배속 위젯(RealtimeAudioSpeedWidget)에 지시봉 보정 컨트롤을 통합해 전 화면에서 동일하게 속도와 지시봉 템포를 조절할 수 있으며, 단어 클릭 시 해당 위치부터 즉시 이어 듣습니다.',
        ],
      },
      {
        category: '📚 전 학습·발음·문장게임·펫 화면 확대 적용 (14개 핵심 학습 UI 통합)',
        items: [
          '🃏 [단어/문장 카드 · 하단 오디오 바 · 3분 루틴 · 플래시카드/빠른 복습]: SentenceCard, VocabCard 예문, AudioPlayerBar, FocusRoutinePlayer 예문, QuizMode(라이트너·플래시카드·말하기 회상), QuickReviewModal에서 음성 속도에 맞춰 지시봉이 단어를 따라가며 클릭한 단어부터 재생을 시작합니다.',
          '🎙️ [발음/파형 · 쉐도잉 · 문장 게임 · 펫 한마디]: PronunciationModal, InlinePronunciationWaveform, ShadowAudioRecorder, ShadowingQuizView, SentenceShadowingGame, SentenceScrambleGame, SentenceTrueFalseGame, TodayHub/PetSanctuaryModal에 지시봉을 적용했고, SentenceListeningFillGame은 빈칸 [ ? ]을 가린 상태에서도 정답 누설 없이 빈칸 타이밍에 지시봉이 정확히 짚어주도록 구현했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.14.0',
    date: '2026-12',
    isLatest: false,
    tagline: '새 버전 감지 시 사용자 사전 알림 배너 제공 · 사용자 [확인] 시에만 안전 백업 후 자동 셀프 교체 업데이트(웹/PWA·Electron PC·Android APK) 실행',
    highlights: [
      {
        category: '🔔 확인 후 자동 셀프 교체 업데이트 파이프라인 (UpdateNotificationBanner.tsx · githubUpdateService.ts · App.tsx)',
        items: [
          '🛡️ [알림 우선 · 강제 재시작 차단 정책]: 앱 실행, 15분 주기 백그라운드 및 탭 복귀 시 라이브 서버(/api/health, no-store)·GitHub 릴리스·대기 중인 Service Worker를 다중 감지하되, 자동으로 덮어쓰지 않고 상단 알림 배너(UpdateNotificationBanner)로 먼저 안내합니다. [나중에]로 미루거나 상세 내역을 검토할 수 있습니다.',
          '🔄 [확인 클릭 시 3단계 자동 셀프 교체]: 사용자가 [확인 · 자동 교체]를 누르면 ① localStorage·IndexedDB 학습 기록 안전 백업 → ② 환경별 셀프 교체(웹/PWA는 Cache Storage 및 대기 Service Worker 갱신 후 무캐시 재부팅, Electron 데스크톱은 allowlist·MZ/PK 매직바이트 검증 기반 자동 다운로드 및 인스톨러 교체, Android/APK는 실시간 스트리밍 다운로드 검증) → ③ 업데이트 완료 토스트 안내 순으로 진행됩니다.',
        ],
      },
      {
        category: '🖥️ Electron IPC 네이티브 자동 교체 & 실시간 스트리밍 검증 (electron/main.cjs · preload.cjs · GitHubUpdateModal.tsx)',
        items: [
          '📦 [실제 진행률 스트리밍 & 바이너리 무결성 검증]: 기존 모의 타이머를 제거하고 ReadableStream 및 Node 스트림 기반 바이트 단위 진행률과 PE(MZ)/ZIP·APK(PK) 매직바이트 검증을 적용했습니다. Electron 환경에서는 native:updater IPC 채널로 인스톨러 자동 교체 또는 캐시 초기화 재로드를 지원합니다.',
        ],
      },
    ],
  },
  {
    version: '4.13.2',
    date: '2026-12',
    isLatest: false,
    tagline: 'AI 말하기 속도(0.5x~1.5x) 비례 지시봉 단어 이동 속도 자동 가감속 · 실시간 중도 속도 재동기화 & 지시봉 이동 속도 미세 보정(0.7x~1.3x) 컨트롤 탑재',
    highlights: [
      {
        category: '🎚️ AI 말하기 속도 ↔ 지시봉 단어 이동 속도 정밀 동기화 (speechService.ts · AIRoleplayView.tsx)',
        items: [
          '⚡ [비선형 속도 곡선 & 실시간 재생 속도 연동]: speechService.speakWithCallbacks()가 AI 말하기 속도(rate)에 맞춰 음절 길이(rate^0.92)와 문장부호 휴지(rate^0.78)를 비선형 보정하고, HTML5 폴백 오디오 재생 시에도 playbackRate·ontimeupdate 진행률을 연동해 어떤 속도에서도 지시봉이 음성과 어긋나지 않고 따라갑니다.',
          '🪄 [지시봉 애니메이션 비례 가감속 & 대화방 속도·보정 팝오버]: 롤플레잉 상단 헤더에 AI 말하기 속도(0.6x~1.4x) 및 지시봉 이동 속도 보정(0.7x~1.3x) 컨트롤을 추가했습니다. 재생 도중 속도를 바꾸거나 특정 단어를 클릭해도 해당 단어부터 새 속도로 즉시 이어 말하며 지시봉 바운스·하이라이트 전환 속도도 함께 조절됩니다.',
        ],
      },
    ],
  },
  {
    version: '4.13.1',
    date: '2026-12',
    isLatest: false,
    tagline: 'AI 롤플레잉 한 화면 뷰포트 최적화(실전 미션 바 슬림화) · AI 음성 실시간 단어 따라가기 지시봉 및 자동 스크롤 추적 추가',
    highlights: [
      {
        category: '🎯 AI 롤플레잉 한 화면 레이아웃 & 단어 지시봉 따라가기 (AIRoleplayView.tsx · speechService.ts)',
        items: [
          '📐 [실전 미션 바 슬림 압축 & 대화창 확대]: 상단 3대 실전 미션 영역을 한 줄 인라인 힌트 버튼 구조로 슬림하게 축소하고, 대화창(flex-1 min-h-[240px])과 100dvh 뷰포트를 확보해 긴 영어 문장도 한 화면에서 여유 있게 볼 수 있습니다.',
          '🪄 [AI 음성 단어별 지시봉 & 자동 스크롤]: speechService.speakWithCallbacks()에 네이티브 onboundary + 보정 타이머 하이브리드 단어 추적(onWordBoundary)을 탑재해, AI가 문장을 읽을 때 현재 단어 위를 지시봉이 실시간으로 따라가고 문장이 창을 넘어가면 스크롤이 자동으로 따라갑니다.',
        ],
      },
    ],
  },
  {
    version: '4.13.0',
    date: '2026-12',
    isLatest: false,
    tagline: '전 영역 경쾌한 레트로 아케이드 Web Audio 효과음(SFX) 엔진 구축 · 통합 볼륨/영역별 음소거 제어 · 기존 펫/레벨업 사운드 연동 및 오디오 컨텍스트 단일화',
    highlights: [
      {
        category: '🎮 레트로 아케이드 Web Audio 효과음 엔진 신설 (sfxEngine.ts)',
        items: [
          '🔊 [100% 오프라인 제로 에셋 합성 엔진]: 싱글톤 getSharedAudioContext()와 DynamicsCompressorNode(클리핑 방지)·필터링 노이즈 버퍼를 기반으로 5개 동작 영역(퀴즈·카드·음성·게임·UI) 28종 경쾌한 8-bit/16-bit 아케이드 사운드를 합성합니다.',
          '🔗 [기존 레벨업 3종·펫 효과음·인지게임 사운드 통합]: soundEffectService(레벨업 팡파레), petSoundEffects(펫 반응음), cognitiveGameEngine의 사운드가 통합 효과음 ON/OFF 및 마스터 볼륨 슬라이더와 실시간으로 연동되며, WordMatchGame·WordBlockGame·ShadowingQuizView의 개별 AudioContext 생성 누수를 제거했습니다.',
        ],
      },
      {
        category: '🎛️ 통합 ON/OFF · 마스터 볼륨 · 5개 영역별 개별 음소거 & 전 화면 적용',
        items: [
          '🎚️ [오디오 상세 설정 모달 & 상단 퀵 토글]: AudioSettingsModal에서 통합 효과음 ON/OFF, 0%~100% 마스터 볼륨 슬라이더, 5개 영역(학습·퀴즈·목표 / 단어·문장 카드 / 녹음·음성 인식 / 인지·미니게임·타이머 / UI·모달·토스트)별 개별 음소거 및 테스트 미리듣기를 제공하며 상단 속도 위젯에 원클릭 토글을 추가했습니다.',
          '✨ [전 학습·게임·UI 액션 매핑]: 퀴즈 정답·오답·콤보·목표 달성, 단어/문장 카드 플립·북마크·마킹·셔플, 마이크 시작/종료·발음 점수 피드백, 16종 미니게임 및 5초 카운트다운 틱, 탭 전환·모달 열기/닫기·토스트 알림까지 전 영역에 즉각적인 청각 피드백을 적용했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.12.1',
    date: '2026-11',
    isLatest: false,
    tagline: '3차 자아성찰(Self-Reflection & Deep Audit) 심층 감사 · 소프트 로테이션 3티어 우선순위 정교화 · 복구 시 대체 배지 동기화 · 상태 폴링/레이트리밋/스트림 안정화',
    highlights: [
      {
        category: '⚖️ 소프트 로테이션 3티어 격리 & 복구 상태 동기화 (freeAiRegistryCore.ts)',
        items: [
          '🎯 [정상 / 주의 / 429 쿨다운 3티어 분리 추첨]: selectWeightedProviders()에서 정상(healthy) 가용 엔진군 내에서만 소프트 가중치 비복원 추출을 수행하고 주의(degraded) 및 429 쿨다운 엔진을 후순위로 분리해, 쿨다운·장애 중인 엔진이 1순위로 선정되지 않도록 정교화했습니다.',
          '🧹 [격리 해제·복구 시 대체 승격 메타데이터 정리]: 격리되었던 엔진이 자동 또는 수동으로 복구될 때 대체 승격 엔진에 남아 있던 replacedFromProviderId 참조를 함께 정리해 상태판과 시스템 로그 탭의 활성 대체 배너가 항상 실제와 일치하도록 개선했습니다.',
        ],
      },
      {
        category: '🛡️ 실시간 폴링 부하 격리 · 모달 타이머 정리 & 스트림 안전 가드 (server.ts · freeAiService.ts · ApiKeyModal.tsx)',
        items: [
          '⏱️ [비활성 탭 폴링 중단 · 이중 렌더링 제거 · 저장 타이머 정리]: ApiKeyModal의 실시간 상태 동기화를 6초(백그라운드 탭 일시 정지) + silent 모드로 최적화해 폴링당 중복 렌더링을 없애고, 저장 토스트 타이머를 ref 기반으로 언마운트 시 정리했습니다.',
          '🚦 [상태 조회 전용 Rate-Limit 분리 & APK 스트림 에러 가드]: /api/free-ai/status·logs 읽기 요청이 일반 학습 API 할당량을 잠식하지 않도록 전용 버킷으로 격리하고, APK 파일 스트리밍 오류·연결 종료 시 리소스를 안전하게 해제합니다.',
        ],
      },
    ],
  },
  {
    version: '4.12.0',
    date: '2026-11',
    isLatest: false,
    tagline: '무료 AI 호출 실패율 0% 근접 엔진 우대 소프트 로테이션 가중치 조정 알고리즘 탑재 및 실시간 상태판/가중치 차트 4초 자동 동기화',
    highlights: [
      {
        category: '⚖️ 소프트 로테이션 가중치 & 신뢰도 우대 알고리즘 (freeAiRegistryCore.ts · freeAiService.ts)',
        items: [
          '🎯 [호출 실패율 0% 근접 엔진 소프트 가산점 (최대 +16점)]: 누적 성공 대비 실패율이 3% 이하(특히 0% 무장애)인 엔진에 검증 횟수에 비례한 소프트 우대 보정(+4 ~ +16점)을 부여하고, 실패율이 상승하거나 연속 실패가 누적된 엔진은 점진적 감쇠(-1 ~ -35점)로 자연스럽게 비중을 낮춥니다.',
          '🎲 [소프트 확률적 가중치 샘플링 (Soft Weighted Draw)]: 기존 고정 상위 슬롯 1칸 순환 대신 가중치 1.4제곱 비례 확률적 비복원 추출과 황금비 위상 시드를 결합해, 0% 실패율 우대 엔진이 최우선 선택되면서도 트래픽이 부드럽게 분산됩니다.',
        ],
      },
      {
        category: '📊 실시간 가중치 차트 · 실패율/우대 KPI & 4초 라이브 폴링 (FreeAiStatusDashboard.tsx · ApiKeyModal.tsx)',
        items: [
          '📈 [[로테이션 가중치] 차트 메트릭 & 4종 KPI 스트립]: 사용량 차트에 로테이션 가중치(0~100점) 전용 탭을 추가해 무장애 우대 엔진을 에메랄드 색으로 구분하고, 상단에 [호출 실패율 · 우대 엔진 수] KPI를 실시간 집계합니다.',
          '⚡ [엔진별 실패율·소프트 보정 표시 & 4초 자동 갱신]: 각 엔진 행에 무장애 우대(+N) 배지, 실패율(%), 연속 실패 및 소프트 보정 폭(+/-)을 노출하고, AI 설정 모달이 열린 동안 4초 주기로 서버/브라우저 상태를 자동 동기화합니다.',
        ],
      },
    ],
  },
  {
    version: '4.11.0',
    date: '2026-11',
    isLatest: false,
    tagline: '무료 AI 자동 로테이션 · 장애 대체 · 예비 풀 교체 이력을 한눈에 확인하는 [시스템 로그 (최근 30건)] 전용 탭 신설',
    highlights: [
      {
        category: '📜 무료 AI 시스템 로그 (최근 30건) 전용 탭 (FreeAiSystemLogsTab.tsx · ApiKeyModal.tsx)',
        items: [
          '🔄 [가중치 로테이션 & 장애 대체 실시간 기록]: 잔여 한도·응답 속도 기반 엔진 순환(weighted_rotated)과 요청 중 오류·한도 초과 시 대체 전환(failover_rotated), 3회 연속 실패·24시간 불통 시 예비 풀 승격(auto_replaced) 이력을 서버/브라우저 텔레메트리 양쪽에서 구조화해 기록합니다.',
          '🧭 [최근 30건 전용 탭 & 교체 흐름(Before → After) 표시]: AI 설정 모달에 [시스템 로그] 탭을 신설해 최근 30건 이력을 카테고리 필터(예비 풀 교체 · 로테이션/대체 · 점검/복구)와 이전 엔진 → 교체 엔진 전환 배지로 즉시 확인할 수 있으며, 현재 활성 중인 장애 대체 매핑 배너도 상단에 노출됩니다.',
          '🔌 [시스템 로그 API 엔드포인트 추가 (/api/free-ai/logs)]: 최근 30건 로그와 활성 대체 매핑을 즉시 조회할 수 있는 전용 엔드포인트를 추가했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.10.1',
    date: '2026-11',
    isLatest: false,
    tagline: '2차 자아성찰(Self-Reflection) 심층 감사 · 펫 생츄어리/Study Boost 타이머 안정화 · 무료 AI 상태판 UX · 사설 IP 대역 필터 및 전체 문서 현행화',
    highlights: [
      {
        category: '🛠️ 펫 생츄어리 · Study Boost 타이머 & 반응 안정화 (PetSanctuaryModal.tsx · TodayHub.tsx)',
        items: [
          '⏱️ [Study Boost 1초 인터벌 재설정 방지]: petStateRef 기반 참조와 boostEndsAt 단일 의존성으로 쓰다듬기·먹이 주기·날씨 동기화 시 5분 집중 타이머가 불필요하게 재시작되지 않도록 개선했습니다.',
          '🧹 [언마운트 타이머 누수 전수 정리]: 피드백 토스트, 클릭 반응 버스트, 감정 반응 타이머를 ref로 통합 관리해 모달 닫힘·연속 탭 시 상태 경쟁이나 메모리 누수를 차단했습니다.',
        ],
      },
      {
        category: '🌐 무료 AI 상태판 가독성 & 실시간 날씨 사설 IP 방어 (FreeAiStatusDashboard.tsx · server.ts)',
        items: [
          '📊 [대체 승격 엔진 공식 명칭 표기 & 차트 안정화]: 자동 승격 안내에 원시 ID 대신 공급자 공식 명칭(예: Pollinations AI 대체 승격)을 표시하고 Recharts 컨테이너 최소 너비 안전 가드를 보강했습니다.',
          '🛡️ [날씨 IP 프록시 대역 & 좌표 필터 정밀화]: Docker·클라우드 브리지(172.16.0.0/12, CGNAT, 링크로컬, IPv6 사설 대역) 비공개 IP를 정확히 판별하고 지오코딩 좌표 유효성을 사전 검증하도록 강화했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.10.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'API 키 없는 무료 AI 가중치 자동 로테이션(잔여 한도·응답 속도) · 24시간 생존 점검 · 3회 연속 실패/24시간 불통 시 예비 AI 자동 교체 & 실시간 상태판·사용량 차트',
    highlights: [
      {
        category: '⚖️ 무료 AI 사용량 기반 가중치 자동 로테이션 (freeAiRegistryCore.ts · freeAiService.ts · server.ts)',
        items: [
          '🔄 [잔여 한도 65% + 응답 속도 35% 동적 분산]: 각 무료 AI의 시간·일일 잔여 사용량 비율과 이동평균 응답 속도(ms)를 실시간 계산해 최적 엔진을 자동 선택하고, 상위 후보 간 순환 커서로 단일 엔진 과부하를 방지합니다.',
          '🌍 [일반 사용자 무키 즉시 AI 활용]: 개인 Gemini API 키가 없어도 OVHcloud(Gemma 4), Kilo Gateway, Pollinations, Cloudflare Workers AI, LLM7, MLVoca(DeepSeek R1) 활성 6대 풀을 통해 모든 AI 학습 기능을 무료로 실행합니다.',
        ],
      },
      {
        category: '🛡️ 일일 생존 점검 · 호출 실패 즉시 재검증 · 예비 풀 자동 교체 & 실시간 상태판 (FreeAiStatusDashboard.tsx)',
        items: [
          '🚨 [3회 연속 실패 또는 24시간 연속 불통 시 자동 교체]: 24시간 정기 점검 및 호출 실패 시 즉시 비동기 재검증 프로브가 작동하며, 장애 임계치를 넘은 엔진을 자동 격리하고 예비 풀(OVH Qwen 3.6 · Kilo Nemotron · OVH GPT-OSS · MLVoca TinyLlama · OpenCode Zen · Chrome Gemini Nano)을 즉시 승격합니다.',
          '📊 [실시간 엔진 상태판 · Recharts 차트 & 교체 이력]: AI 설정 모달에서 엔진별 잔여 한도(%)·금일 호출량·응답 속도(ms) 차트, "전체 엔진 즉시 점검", 개별 점검/복구 버튼, 자동 교체 감사 로그를 한눈에 확인할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '4.9.0',
    date: '2026-11',
    isLatest: false,
    tagline: '펫 키우기 방 인터랙티브 생츄어리 고도화 (실시간 감정 말풍선 · 7일 Mood Trend 차트 · 클릭 반응 애니메이션 · 5분 Study Boost 2배 코인 · 진화 세레머니 오버레이 · 실시간 Hunger 바 & Earn Food 단어 퀴즈)',
    highlights: [
      {
        category: '🍖 실시간 Hunger 게이지 & Earn Food 단어 퀴즈 (PetFoodQuizOverlay.tsx · petCompanionService.ts)',
        items: [
          '⏱️ [시간 경과 Hunger 감소 엔진]: 10분마다 포만감(Hunger)이 1%씩 자연 감소하며 키우기 방에서 색상별 상태(배부름·출출함·배고픔)와 보유 간식 수를 실시간으로 확인할 수 있습니다.',
          '🍪 [Earn Food 빠른 단어 퀴즈]: "Earn Food" 버튼으로 3문제 원어민 발음 지원 영단어 퀴즈를 풀고, 만점 보너스 포함 간식·코인·EXP를 획득해 즉시 Hunger를 회복할 수 있습니다.',
        ],
      },
      {
        category: '⚡ 5분 Study Boost · 진화 세레머니 · 감정 인디케이터 & 7일 Mood Trend 차트 (PetSanctuaryModal.tsx · PetMoodTrendChart.tsx · PetEvolutionOverlay.tsx)',
        items: [
          '🚀 [Study Boost 5분 딥포커스]: 키우기 방에서 바로 5분 집중 세션을 시작하면 펫이 초집중(Focused) 상태로 전환되고 세션 완료 시 2배 스터디 코인 보상을 지급합니다.',
          '📖 [Pet Evolution Pokedex (5단계 진화 도감)]: 5단계 진화 전체 목록과 해금 여부를 한눈에 확인하고, 미해금 단계별 필요 EXP·추정 암기 단어 수·발음/루틴/스트릭 마일스톤 힌트를 안내합니다.',
          '🎉 [진화 세레머니 오버레이]: 다음 진화 EXP를 달성하면 화려한 진화 애니메이션 오버레이가 자동 재생되어 단계 전환과 보너스 코인 지급을 축하합니다.',
          '🔊 [펫 상태별 사운드 라이브러리 & 학습 단어 말하기]: 펫을 클릭하면 현재 상태(기쁨/배고픔)에 맞는 전용 Web Audio 효과음을 재생하고, 내가 학습한 영단어나 짧은 예문을 무작위로 소리 내어 읽어줍니다.',
          '📊 [감정 말풍선 · 물리 반응 · 7일 Mood Trend 차트 & Recent Mood Logs]: 최근 학습 성취도에 따라 펫 옆 감정 말풍선과 클릭 물리 반응(점프·반짝임·흔들림)이 달라지며, 7일 일일 학습 일관성 차트와 스크롤 가능한 최근 7일 감정 트리거 로그 피드를 제공합니다.',
        ],
      },
    ],
  },
  {
    version: '4.8.0',
    date: '2026-11',
    isLatest: false,
    tagline: '학습 연동 5단계 진화 펫 키우기 시스템(먹이·방 꾸미기·코스튬·영어 한마디 TTS·연속 학습 스트릭 보호막) 신규 출시',
    highlights: [
      {
        category: '🐣 5단계 진화 학습 펫 & 실시간 학습 보상 연동 (petCompanionService.ts)',
        items: [
          '✨ [5단계 진화 로드맵 (Stage 1~5)]: 신비한 알(Stage 1)에서 아기 버디 → 탐험가 견습생 → 지식의 수호자 → 전설의 그랜드 마스코트(Stage 5)까지 단어 암기, AI 발음 대결, 3분 집중 루틴, 일일 퀘스트, 16종 인지게임 플레이를 통해 코인·EXP·간식·특별 영양식을 획득하며 성장합니다.',
          '🚫 [중복 어뷰징 방지 & 영속 백업 통합]: 단어 ID별 일일 중복 보상 차단 및 게임 라운드 쿨다운을 적용하고, 펫 성장 상태·방·코스튬·보호막을 IndexedDB 및 .json/.json.gz 로컬 폴더 백업과 무손실 동기화합니다.',
        ],
      },
      {
        category: '🏡 오늘 학습 위젯 · 키우기 방 · 방 꾸미기 & 스트릭 보호막 (PetSanctuaryModal.tsx · TodayHub.tsx)',
        items: [
          '🎨 [4종 테마 방 & 5종 코스튬 장식]: 학습 코인으로 햇살 공부방·식물원 온실·별빛 다락방·그랜드 도서관 배경과 학자 안경·니트 머플러·탐험가 모자·별빛 망토·황금 월계관 코스튬을 해금해 실시간으로 펫을 꾸밀 수 있습니다.',
          '🗣️ [맥락형 영어 한마디 & 원어민 TTS]: 오늘의 SRS 복습 단어 수·연속 학습일·포만감에 맞춰 펫이 건네는 영어 응원/어휘 문장을 원어민 발음으로 바로 듣고 따라 읽을 수 있습니다.',
          '🛡️ [연속 학습 스트릭 보호막 (최대 3칸)]: 바쁜 날 하루 이상 학습을 건너뛰어도 보유한 스트릭 보호막 1개를 자동 소모해 연속 학습 기록을 안전하게 지켜주며, 진화 단계에 따라 코인·EXP 패시브 버프가 함께 상승합니다.',
        ],
      },
    ],
  },
  {
    version: '4.7.0',
    date: '2026-11',
    isLatest: false,
    tagline: '학습과학 기반 공통 인지게임 엔진 & 신규 인지게임 2종 출시 (SM-2 간격반복 연동 · 메타인지 확신도 JOL 교정 · 반응속도 ZPD 5단계 적응형 · 3단계 비계 힌트 · 16종 학습 게임)',
    highlights: [
      {
        category: '🧠 학습과학 기반 공통 인지게임 엔진 (cognitiveGameEngine.ts · 16종 게임 통합)',
        items: [
          '🔁 [인출 연습 & SM-2 간격 반복 실시간 양방향 연동]: 기존 무작위(Math.random) 출제를 폐지하고 복습 기한 도래(Due) · 망각(Lapsed) · 최근 오답 재인출(Remediation) · 신규 학습 단어를 인터리빙 비율로 큐잉하며, 게임 내 정오답과 반응속도(ms)가 VocabItem.srs(SM-2)에 즉시 반영됩니다.',
          '⚡ [반응속도 기반 ZPD 적응형 5단계 난이도 (Level 1~5)]: 문항별 응답 지연시간(ms)과 최근 정답률 윈도우를 측정해 ZPD 레벨을 자동 조절하고, 레벨에 맞춰 의미·형태 혼동 보기(Distractor) 난이도, 스펠링 노이즈 문자, 리듬 속도·타임어택 제한시간을 동적으로 최적화합니다.',
          '🪜 [3단계 점진적 비계 힌트 (GameScaffoldingBar.tsx)]: 1단계(타깃 단어 마스킹 문맥 예문) → 2단계(글자 수·자음 뼈대·IPA·접두/접미 단서 + 발음 재생) → 3단계(이중 부호화 한국어·영영 의미 및 오답 소거)를 학습자가 단계적으로 열어 인출 노력을 극대화합니다.',
          '🛡️ [게임 허브 인지 준비도 Telemetry & 지연 재인출 (StudentWordGame.tsx)]: 게임 상단 HUD에서 실시간 ZPD 레벨·복습 대기·평균 인출 속도·메타인지 보정 정확도를 확인하고, 라운드 종료 시 틀린 단어를 즉시 재인출할 수 있습니다.',
        ],
      },
      {
        category: '🎮 신규 인지과학 게임 2종 추가 & 기존 14종 게임 전면 고도화',
        items: [
          '🎯 [신규 #15: 메타인지 확신도 결투 (MetacognitiveDuelGame.tsx)]: 정답 선택 전 "확실함[Q] / 헷갈림[E]" 판단을 먼저 내려 "아는 착각(확실함+오답)"과 "운 좋은 정답(헷갈림+정답)"을 분리 진단하고, 4사분면 리포트 및 라운드 후 지연 재인출 단계를 제공합니다.',
          '🧬 [신규 #16: 문맥·어근 3단계 추론 (ScaffoldedContextGame.tsx)]: 빈칸 문맥 문장을 읽고 3단계 비계 힌트·3단계 오답 소거를 활용해 스스로 어휘를 추론하며 라운드 종료 시 오답/힌트 의존 단어를 자동 재인출합니다.',
          '🚀 [기존 14종 단어·문장 게임 전수 업그레이드]: 플래시카드 리콜·스펠링·스피드·단어 짝맞추기·스와이프·버블팝·크로스워드·블록팡·비트 타임어택 9종과 문장 게임 5종 모두 Fisher-Yates 무편향 셔플 및 SM-2/ZPD 인터리빙 큐를 적용했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.6.0',
    date: '2026-11',
    isLatest: false,
    tagline: '3계층 로컬 파일 시스템 자동 저장 & 동기화 아키텍처 전면 개편 (5MB 용량 한계 해소 · 이미지 Blob 분리 · Gzip 7일 회전 스냅샷 · 캐시 초기화 자동 복구)',
    highlights: [
      {
        category: '💾 3계층 로컬 저장소 & 로컬 파일 시스템 자동 동기화 (IndexedDB + FS Access + Electron)',
        items: [
          '🖼️ [5MB 용량 한계 근본 해소 & 대용량 이미지 분리 저장 (persistentStorageEngine.ts)]: 부모님 사진(momPhotoUrl/dadPhotoUrl) 등 Base64 이미지를 IndexedDB media 스토어 Blob과 ObjectURL로 분리해 localStorage 점유를 < 100KB(참조 키)로 압축하고, 부팅 시 기존 Base64 데이터를 무손실 자동 이전합니다.',
          '📁 [로컬 폴더 자동 저장 & 기기 간 동기화 (OneDrive · iCloud · Google Drive)]: 웹 File System Access API 및 Electron 데스크톱 네이티브 IPC(native:fs:*)를 통합해 사용자가 지정한 폴더에 변경 감지 후 4초 디바운스로 wordloop-sync-latest.json.gz, 7일 자동 회전 snapshots/, media/ 폴더를 원자적으로 동기화합니다.',
          '🗜️ [Schema v3 Gzip 압축 스냅샷 & FNV-1a 체크섬 무결성]: 브라우저 네이티브 CompressionStream(\'gzip\')으로 스냅샷을 70~85% 압축 저장하며, JsonBackupModal에서 계층별 점유율·영구 보존 권한·폴더 동기화 상태·.json.gz 가져오기 Diff 미리보기 및 스마트 병합을 원클릭으로 제어할 수 있습니다.',
          '🛡️ [브라우저 캐시 초기화 자동 복구 & 1-클릭 폴더 권한 복원]: navigator.storage.persist() 영구 보존 권한 요청과 함께 localStorage 초기화 감지 시 IndexedDB 또는 동기화 폴더에서 학습 진도·사진을 자동 복구하며, 새로고침 후 폴더 권한 재확인이 필요할 때 하단 1-클릭 복구 배너를 제공합니다.',
        ],
      },
    ],
  },
  {
    version: '4.5.1',
    date: '2026-11',
    isLatest: false,
    tagline: 'GitHub Pages 정적 웹 실행 불가 근본 수정 (React ESM 청크 순환 참조 해소 · PWA 상대 경로 보정 · 정적 호스트 API 404 안전 폴백)',
    highlights: [
      {
        category: '🛠️ GitHub Pages 정적 웹 부팅 복구 & 정적 호스팅 탄력성 강화',
        items: [
          '⚛️ [ESM 청크 순환 참조(vendor-react ↔ vendor-misc) 완전 해소]: vite.config.ts의 manualChunks가 react/react-dom과 scheduler를 서로 다른 청크로 분리해 발생하던 프로덕션 부팅 크래시(Cannot set properties of undefined \'Activity\')를 근본 수정해 GitHub Pages에서 즉시 앱이 마운트되도록 복구했습니다.',
          '📁 [서브패스(/WordLoop/) PWA & 에셋 경로 정렬]: public/manifest.json의 start_url과 아이콘 경로를 루트(/)에서 상대 경로(./)로 교정하고, build-web.js가 로컬 ./assets/ 스크립트·스타일 태그만 대상으로 crossorigin을 정리하도록 정교화했습니다.',
          '🛡️ [정적 호스트 /api/* HTML 404 안전 폴백]: 백엔드 서버가 없는 GitHub Pages 환경에서 /api/* 호출이 HTML 404를 반환할 때 SyntaxError 없이 content-type을 사전 검사하고 브라우저 직결 무료 AI(OVHcloud · Pollinations · Workers AI · LLM7) 및 직접 Gemini 키 검증으로 매끄럽게 전환합니다.',
        ],
      },
    ],
  },
  {
    version: '4.5.0',
    date: '2026-11',
    isLatest: false,
    tagline: '전 세계 API 키 없는 무료 AI 4종 대규모 추가 발굴·검증 (OVHcloud 70B · Kilo 550B · LLM7 · Chrome 온디바이스 Gemini Nano) — 총 7중 무료 AI 워터폴 체인 완성',
    highlights: [
      {
        category: '🌍 신규 발굴·라이브 검증 완료: API 키 없는 글로벌 무료 AI 4종 추가 탑재',
        items: [
          '🚀 [Kilo AI Gateway (최대 550B Nemotron Ultra 무료 프록시)]: kilo-auto/free → nvidia/nemotron-3.5-lightning:free 자동 폴백과 시간당 약 200회의 넉넉한 무료 할당량을 Express 서버 프록시로 안전하게 연동했습니다.',
          '🇪🇺 [OVHcloud EU AI Endpoints (다중 모델 5종 자동 순환 · 브라우저 직결)]: DeepSeek V4.1 Flash, Mistral Small 3.2 24B, Meta Llama 3.3 70B, GPT-OSS 20B, Gemma 4 26B를 모델별 65초 쿨다운 맵과 함께 순환 호출해 2 RPM 제한 환경에서도 끊김 없이 응답합니다.',
          '🌐 [LLM7 Open Gateway & MLVoca 이중 폴백]: 브라우저 직결 LLM7 Open Gateway(default / gpt-oss:20b / mistral-Nemo-Instruct-2407)와 서버 MLVoca(DeepSeek R1 1.5B → TinyLlama) 폴백을 추가했습니다.',
          '💻 [Chrome / Edge 내장 온디바이스 AI (Gemini Nano Prompt API)]: 지원 브라우저에서 네트워크·요청 한도 없이 기기 내부에서 즉시 추론하는 온디바이스 모드를 지원하며, 미지원 환경에서는 클라우드 무료 체인으로 자동 전환됩니다.',
          '🎛️ [9종 AI 엔진 선택기 & 전 기능 연동]: ApiKeyModal에 연결 방식 배지(브라우저 직결 · 서버 프록시 · 기기 내장 온디바이스 · 개인 키 전용)를 추가하고 롤플레잉·단어 생성·발음 음소 교정 리포트·사전 검색까지 모든 무료 엔진을 통합했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.4.1',
    date: '2026-11',
    isLatest: false,
    tagline: '전방위 심층 감사(Deep Audit) · BYOK/API 키 테스트 검증 정밀화 · 무료 AI 응답 정규화 · 데이터 정화 및 헬스/APK 메타 현행화',
    highlights: [
      {
        category: '🛡️ AI 엔진 격리 · 키 검증 무결성 & 무료 AI 응답 안정화',
        items: [
          '🔑 [Gemini 키 테스트 거짓 양성(False Positive) 수정 & BYOK 모드 격리]: ApiKeyModal의 키 테스트가 사전 API 폴백 성공을 유효 키로 오인하던 결함을 교정하고, gemini_byok 모드에서 개인 키 누락·인증 실패(401/429) 시 서버 공용 키나 가짜 성공으로 우회하지 않도록 엄격히 분리했습니다.',
          '📦 [무료 AI 래핑 JSON 배열 언래핑 & 스키마 정규화]: Pollinations/Workers AI 등이 { items/words/goals: [...] } 형태로 감싸 응답하더라도 안정적으로 언래핑하며, 롤플레잉·음소 드릴·어휘/목표 필드를 안전 문자열·허용 열거형으로 정규화했습니다.',
          '🔄 [롤플레잉 1-클릭 무료 AI 전환 & 모달 상태 동기화]: BYOK 키 미등록 안내 모달에 1-클릭 무료 AI 자동 체인 전환 버튼을 추가하고, 설정 모달 재오픈 시 상태 동기화 및 타이머·방어 가드를 보강했습니다.',
          '🧹 [입력/저장 정화 및 서버 버전/APK 메타 현행화]: 커스텀 대본 로컬 스토리지 JSON 파싱 정화, APK 다운로드 URL 검증, ErrorBoundary AI 모드 보존, /api/health 및 /api/apk/info의 4.4.1 실시간 메타 동기화를 완료했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.4.0',
    date: '2026-11',
    isLatest: false,
    tagline: '전 세계 API 키 없는 무료 오픈 AI(Pollinations · Cloudflare Workers AI · MLVoca DeepSeek R1) 다중 워터폴 엔진 전면 탑재',
    highlights: [
      {
        category: '🌐 API 키 없는 전 세계 무료 오픈 AI 자동 체인 (Dual-Layer Waterfall)',
        items: [
          '🆓 [API 키 ZERO 즉시 사용]: 별도 회원가입이나 Gemini API 키 없이도 AI 원어민 롤플레잉, AI 단어장 생성, AI 뉘앙스 해설, 오픈사전 한국어 번역, 음소 발음 리포트, 부모님 맞춤 대본 생성을 즉시 무료로 이용할 수 있습니다.',
          '⚡ [브라우저 직결 + 서버 프록시 3단 자동 페일오버]: Pollinations AI(GPT-OSS 20B) → Cloudflare Workers AI(Llama 3.2 3B) → 서버 MLVoca(DeepSeek R1 1.5B) 순으로 자동 전환되어 단일 IP 속도 제한(45초 쿨다운)을 우회하고 연속 대화를 끊김 없이 보장합니다.',
          '🎛️ [5종 AI 엔진 선택기 & 실시간 연결 테스트]: 상단 [무료 AI 엔진 · API 키] 설정 모달에서 자동 체인/개별 무료 모델/선택적 개인 Gemini 키(BYOK)를 즉시 전환하고 지연 시간(ms)을 실시간으로 검증할 수 있습니다.',
          '🔓 [AI 롤플레잉 API 키 잠금 해제]: 기존 필수 API 키 차단 모달을 제거하고 무료 AI로 시나리오·커스텀 상황 대화를 원클릭으로 시작하도록 개편했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.3.2',
    date: '2026-11',
    isLatest: false,
    tagline: '시스템 심층 감사(Deep Audit) · Compact v2/음성 평가 레이스 컨디션 해결 · 비차단 토스트 표준화 & 문서 현행화',
    highlights: [
      {
        category: '🛠️ 핵심 버그 수정 · 레이스 컨디션 & 스토리지 정합성 강화',
        items: [
          '🗜️ [Compact v2 프리픽스 & 중복 방지]: edu3000/curr 커리큘럼 ID 프리픽스 인식 및 복원(hydrate) 시 제자리 병합을 적용해 예기치 않은 용량 팽창과 중복 단어 생성을 차단했습니다.',
          '🎙️ [발음 분석 레이스 컨디션 & 메모리 누수 해결]: PronunciationCorrectionReport의 오디오 도착 이중 요청을 AbortController로 차단하고, ShadowingQuizView/PronunciationModal 타이머·ObjectURL·오디오 메타데이터 즉시 재생 분기를 보강했습니다.',
          '🎯 [3분 루틴 큐 스냅샷 & 비차단 토스트 표준화]: FocusRoutinePlayer 진행 중 카드 밀림을 방지하고, 앱 전체 잔여 alert() 호출을 온스크린 토스트로 교체했습니다.',
          '🤖 [Gemini 공식 모델 라인업 & 문서 v4.3.2 동기화]: server.ts 모델을 gemini-4-hydrogen / gemini-3.1-flash-lite로 현행화하고 README/아키텍처/보안/감사 문서를 전면 업데이트했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.3.1',
    date: '2026-11',
    isLatest: false,
    tagline: '로컬 저장소 95.2% 포화 근본 해결 · Compact v2 델타 압축 저장 · 원클릭 JSON 백업 후 캐시 정리',
    highlights: [
      {
        category: '💾 로컬 저장소 5MB 점유율 95% → 5% 미만 대폭 경량화 & 캐시 정리',
        items: [
          '🗜️ [Compact v2 델타 압축 저장]: 기본 3,210단어 정적 데이터를 중복 저장하지 않고 학습 진도(SRS·숙련도·북마크)와 사용자 추가 단어만 분리 저장해 4MB 이상을 즉시 절감했습니다.',
          '🔧 [긴급 스냅샷 중복 & 정리 키 버그 수정]: wordloop_emergency_exit_snapshot의 2중 복제 저장을 경량화하고, 캐시 정리 시 실제 스냅샷 키 정리 및 구버전 배열 자동 압축을 수행합니다.',
          '⚡ [원클릭 JSON 백업 후 캐시 정리]: JSON 무결성 백업과 불필요 캐시 정리를 한 번에 실행하고 화면 경고를 즉시 해소합니다.',
        ],
      },
    ],
  },
  {
    version: '4.3.0',
    date: '2026-11',
    isLatest: false,
    tagline: '음소(Phoneme) 단위 발음 교정 리포트 · 구강 조음 위치 SVG 시각화 · Gemini 오디오 정밀 진단 도입',
    highlights: [
      {
        category: '🎙️ 음소(Phoneme) 단위 발음 교정 리포트 & 구강 조음 위치 시각화',
        items: [
          '🔬 [음소 단위 치환·탈락·약세 진단]: 80점 미만뿐 아니라 전 점수대에서 /θ/→/s/, /r/→/l/, /v/→/b/, 어말 자음 탈락 등 틀린 음소와 IPA 차이를 즉시 시각화합니다.',
          '👄 [구강 단면도 SVG 조음 가이드]: 선택한 음소의 혀·치아·입술·잇몸 위치와 기류 방향을 그래픽으로 안내하고 구체적인 교정 팁을 제공합니다.',
          '🎧 [구간 재생 & 최소대립쌍(Minimal Pair) 비교]: 내 녹음의 해당 음소 구간만 잘라 듣기와 원어민 대립쌍(think ↔ sink 등) 연속 비교 재생을 지원합니다.',
          '🤖 [Gemini AI 오디오 청취 음소 분석]: 실제 녹음 오디오를 기반으로 서버 사이드 AI 음소 교정 리포트 및 맞춤 비교 드릴을 생성합니다.',
        ],
      },
    ],
  },
  {
    version: '4.2.0',
    date: '2026-11',
    isLatest: false,
    tagline: '전 학년(초등·중학·고등/수능) 맞춤형 3,021개 신규 단어 예문 전면 교체 및 기존 캐시 자동 업그레이드',
    highlights: [
      {
        category: '📚 전 학년 수준별 신규 단어 예문 3,021개 전면 생성 및 교체',
        items: [
          '✨ [획일적 상용구 예문 100% 제거]: 기존 "대한민국 교육부 개정 교과서 및 수능 필수 어휘입니다." 기계식 안내 문구를 완전히 제거하고, 3,210개 전체 커리큘럼 어휘가 고유한 실사용 예문과 자연스러운 한국어 번역을 갖추도록 교체했습니다.',
          '🎯 [학년별 문체·어휘 난이도 맞춤 설계]: 초등(일상/학교 단문), 중학(생활·사회 복문), 고등·수능(학술·독해 문장) 등급별 눈높이에 맞춘 문맥 예문을 제공합니다.',
          '🔄 [기종 캐시 무손실 자동 마이그레이션]: 기존 사용자의 localStorage에 저장된 학습 진도(masteryLevel, 북마크, SM-2 복습 스케줄)는 그대로 유지한 채, 구버전 상용구 예문만 신규 예문으로 자동 교체합니다.',
          '💾 [5MB 저장 공간 최적화]: 문장 연습 기본 목록(DEFAULT_SENTENCES)은 학년별 균형 추출을 적용해 브라우저 저장소 용량 증가를 방지했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.1.0',
    date: '2026-11',
    isLatest: false,
    tagline: '번들 코드 분할 · 미니멀 TodayHub 3분 루틴 · SM-2 간격 반복(SRS) · 3탭 대시보드 · JSON 스마트 병합 통합 고도화',
    highlights: [
      {
        category: '⚡ Phase 1: 번들 경량화 & 디자인 토큰 최적화',
        items: [
          '🚀 [라우트 · 모달 · 12종 미니게임 React.lazy 분할]: 초기 화면(TodayHub)만 즉시 로드하고 통계 차트, 미니게임, 사전, AI 롤플레이 및 14개 모달을 지연 로딩 청크로 분리해 초기 번들 부하를 대폭 줄였습니다.',
          '📦 [Rollup manualChunks & 상수 분리]: APP_VERSION 단일 상수 분리를 통해 대용량 패치노트/커리큘럼 데이터와 벤더 라이브러리를 독립 캐시 청크로 분리했습니다.',
          '🎨 [Tailwind v4 다크모드 변형 & 타이포그래피]: @custom-variant dark와 Plus Jakarta Sans / DM Sans / JetBrains Mono(tabular-nums) 토큰을 적용해 가독성을 끌어올렸습니다.',
        ],
      },
      {
        category: '🧭 Phase 2: 미니멀 학습 동선(TodayHub) · SM-2 SRS 엔진 · 3탭 통계',
        items: [
          '🌱 [TodayHub & 3단계 집중 루틴 플레이어]: 초심자용 단일 CTA("오늘의 3분 루틴 시작")와 [듣기·뜻 확인 → 4지선다 회상 → 발음/SM-2 난이도 평가] 3단계 무방해 루틴 플레이어를 도입했습니다.',
          '🧠 [SM-2 간격 반복(SRS) 알고리즘]: 기존 masteryLevel과 무손실 호환되는 Again/Hard/Good/Easy 망각 곡선 스케줄러로 오늘 복습할 우선 단어를 자동 추출합니다.',
          '📱 [3-Zone 내비게이션 & 3탭 StatsDashboard]: 데스크톱 상단 바, 모바일 4탭 하단 바 + 슬라이드업 바텀 시트, 그리고 3개 핵심 탭으로 정돈된 통계 대시보드를 구축했습니다.',
        ],
      },
      {
        category: '💾 Phase 3: localStorage 5MB 용량 가드 & Schema v2 JSON 스마트 병합',
        items: [
          '📊 [5MB 용량 게이지 & 키별 사용량 분석]: localStorage 한도 대비 실시간 점유율, 키별 바이트 분석, 임시 캐시 1-클릭 정리 기능을 탑재했습니다.',
          '🛡️ [Schema v2 체크섬 & 스마트 병합(Smart Merge)]: 내보내기 JSON에 무결성 체크섬을 포함하고, 가져오기 시 변경 차이 미리보기(Diff Preview)와 롤백 스냅샷 기반 스마트 병합을 지원합니다.',
        ],
      },
    ],
  },
  {
    version: '4.0.2',
    date: '2026-11',
    isLatest: false,
    tagline: 'FlashcardRecallGame 점수·데일리 퀘스트 상태 동기화 React 렌더링 오류 수정 핫픽스',
    highlights: [
      {
        category: '🐛 React 렌더링 생명주기 충돌(setState-in-render) 수정',
        items: [
          '🔧 [FlashcardRecallGame 점수 업데이터 분리]: setScore((prev) => ...) 상태 계산 함수 내부에서 상위 onUpdateHighScore -> recordGameDone()을 동기 호출해 DailyQuestModal 상태를 동시에 갱신하던 React 렌더링 충돌 오류를 useEffect 커밋 이후 비동기 동기화로 분리 교정했습니다.',
          '🧹 [자동 다음 카드 타이머 정리 & 초기화 이벤트 격리]: 언마운트 시 autoNextTimerRef 타이머를 정리하고, getDailyQuestProgress() 초기 생성 시 렌더링 중 불필요한 커스텀 이벤트 발송이 일어나지 않도록 격리했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.0.1',
    date: '2026-11',
    isLatest: false,
    tagline: '온디맨드 안드로이드 APK 패키징 child_process ESM 모듈 오류 교정 핫픽스',
    highlights: [
      {
        category: '🐛 온디맨드 APK 패키징 ESM 모듈 오류 수정',
        items: [
          '⚡ [child_process execSync ESM 최상위 임포트 전환]: ES 모듈 기반 server.ts 내에서 동적 require("child_process") 호출로 인해 발생하던 ReferenceError: require is not defined 예외를 최상위 import { execSync } from "child_process" 구문으로 완전 교정했습니다.',
          '📲 [온디맨드 APK 빌드 가동성 보장]: 디스크 상 APK 파일 미존재 시 자동 빌드(package-apk.py) 트리거가 오류 없이 100% 정상 작동하도록 무결성을 확보했습니다.',
        ],
      },
    ],
  },
  {
    version: '4.0.0',
    date: '2026-11',
    isLatest: false,
    tagline: '학습 잔디 심기 월간 히트맵 캘린더 & 퀴즈 달성 불꽃 애니메이션 이펙트 메이저 대패치',
    highlights: [
      {
        category: '🌱 학습 잔디 심기 월간 히트맵 캘린더 (Streak Grass Planting)',
        items: [
          '🌱 [GitHub 스타일 5단계 잔디 심기 시각화]: 일별 어휘 공부 및 목표 달성 활동량에 따라 0단계(빈 잔디밭)부터 4단계(황금 잔디 마스터)까지 정갈한 녹색 파스텔 컬러 맵으로 월간 잔디 현황을 한눈에 감상할 수 있습니다.',
          '🔥 [퀴즈 & 목표 달성 시 반짝이는 불꽃 애니메이션 이펙트]: 퀴즈를 통과하거나 일일 목표를 완성한 날짜의 셀에 반짝이는 불꽃 링과 불꽃 파티클 애니메이션(StreakFire)이 자동 점등됩니다.',
          '📊 [월간 잔디 KPI 요약 바]: 이달 심은 잔디일, 불꽃 달성일, 현재 연속 스트릭, 이달 최장 잔디 기록을 실시간 추적 시각화합니다.',
          '🧪 [오늘의 불꽃 연출 시뮬레이션 버튼]: 클릭 한 번으로 오늘 잔디 셀에 불꽃 애니메이션을 즉시 점등하고 테스트할 수 있는 대화형 액션을 제공합니다.',
        ],
      },
    ],
  },
  {
    version: '3.99.0',
    date: '2026-11',
    isLatest: false,
    tagline: '한글 단어 및 한국어 뜻 TTS 발음 정확도·자연스러움 혁신 고도화 패치',
    highlights: [
      {
        category: '🎙️ 한글 단어 & 뜻 한국어 음성 정확성 고도화 Engine',
        items: [
          '🗣️ [한국어 전용 고품질 음성 엔진 언어 매핑 (Korean Voice Isolation)]: 기존에 설정된 영어 voiceURI가 한국어 읽기(resolveVoice)에 오적용되어 엉뚱한 외국어 억양이 섞이던 문제를 완벽 교정하여 Google 한국어 / Samsung Korean / Microsoft Natural 한국어 전용 음성 엔진을 강제 분리 할당합니다.',
          '🧹 [사전 표기 특수기호 자동 텍스트 정화 (cleanKoreanForSpeech)]: 사전용 품사 표기 (명사), (동사), [형용사], 물결표(~), 슬래시(/) 등 부자연스러운 기호를 발음 직전 자동으로 정화하여 괄호나 기호를 읽지 않고 자연스럽게 낭독합니다.',
          '⏱️ [슬래시 & 세미콜론 쉼표 호흡 조절]: 여러 한국어 뜻이 슬래시(/)나 세미콜론(;)으로 연결되어 있을 경우 쉼표(, ) 파즈로 전환하여 자연스러운 발음 휴지기를 부여합니다.',
          '📱 [모바일 Web Speech API & HTML5 Audio 2단계 폴백 방어]: 삼성 인터넷, 안드로이드 크롬, Safari iOS 등 모바일 브라우저에서 한국어 음성이 끊기거나 무음 처리되지 않도록 워치독 타이머와 Google Translate TTS 클린 텍스트 폴백 오디오를 이중 보장합니다.',
        ],
      },
    ],
  },
  {
    version: '3.98.0',
    date: '2026-11',
    isLatest: false,
    tagline: '모바일 셀프 업데이트 고도화 - 인앱 APK 다운로드 프로그레스 바 & PWA 원터치 캐시 갱신 탑재',
    highlights: [
      {
        category: '🚀 모바일 셀프 업데이트 고도화 엔진',
        items: [
          '📲 [인앱 APK 다운로드 프로그레스 바]: 모달 내에서 바이너리 APK 수신 진행률(0%~100%), 용량(MB) 및 애니메이션 프로그레스 바를 실시간으로 시각화합니다.',
          '⚡ [PWA 1-클릭 앱 캐시 갱신]: 서비스 워커 및 브라우저 캐시를 일괄 비우고 1초 만에 최신 빌드로 갱신하는 전용 PWA 업데이트 액션을 탑재했습니다.',
          '⚙️ [앱 구동 시 자동 감지 온/오프]: GitHub Releases 자동 조회 여부를 사용자가 직접 제어할 수 있는 설정 토글을 추가했습니다.',
          '⌨️ [모달 접근성 및 백드롭 닫기]: ESC 키 및 백드롭 터치 닫기를 보강하여 모바일 UX를 개선했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.97.0',
    date: '2026-11',
    isLatest: false,
    tagline: '시스템 전방위 자아성찰 & 프로필·모달 접근성 및 오디오 무결성 심화 패치',
    highlights: [
      {
        category: '🧘‍♂️ 프로필·모달 접근성 & 오디오 무결성 심화',
        items: [
          '👤 [UserProfileModal 접근성 보강]: role="dialog", aria-modal="true", ESC 키보드 단축키 감지 및 백드롭 영역 클릭 닫기를 구현하여 전 모달 접근성을 완전 통일했습니다.',
          '🔊 [Web Audio 모바일 한도 안전 방어]: getSharedAudioContext() 공유 싱글톤 오디오 컨텍스트 및 마스터 버스 게인 구조로 오버플로우와 파형 왜곡을 완전 차단했습니다.',
          '🎓 [50대 칭호 & EXP 부스트 곡선 무결성]: 어휘 마스터리, 무한 음성 청취, 목표 달성, 연속 스트릭 4대 EXP 획득원의 상한선과 스케일링 무결성을 최종 확정했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.96.0',
    date: '2026-11',
    isLatest: false,
    tagline: '전방위 오디오 신디사이저·모달 생명주기 및 접근성 자아성찰 무결성 패치',
    highlights: [
      {
        category: '🧘‍♂️ 전방위 시스템 자아성찰 & 오디오·모달 무결성 심화',
        items: [
          '🔊 [Web Audio 오디오 클리핑 & 잡음 방지]: createMasterBus(0.75 게인 헤드룸) 신설 및 cancelScheduledValues 기반 0.04s 지수 감쇠 stopAll 적용으로 팝/클릭 노이즈와 오디오 왜곡을 완벽 차단했습니다.',
          '🧹 [오디오 노드 GC & 메모리 누수 방지]: registerNode(osc.onended) 자동 disconnect 처리로 장시간 사용 시 메모리 누수를 원천 방지했습니다.',
          '✨ [LevelUpCelebrationModal 타이머 & cleanup]: useRef 기반 타이머 관리, handleSafeClose() 즉시 사운드 정지, 언마운트 cleanup 로직을 구축했습니다.',
          '⌨️ [키보드 ESC 단축키 & 백드롭 닫기]: LevelUpCelebrationModal 및 StudentTitlesModal에 ESC 키 다운 및 백드롭 영역 클릭 닫기 인터랙션을 완료했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.95.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'LevelUpCelebrationModal 경쾌한 축하 효과음 & 오프라인 사운드 신디사이저 엔진 탑재',
    highlights: [
      {
        category: '🔔 레벨업 축하 벨소리 & 사운드 신디사이저',
        items: [
          '✨ [오프라인 Web Audio API 신디사이저]: 브라우저 내장 Web Audio 오실레이터를 통해 외부 음원 의존 없이 100% 오프라인 제로 레이턴시 축하 효과음을 합성합니다.',
          '🎵 [3대 테마 사운드 프리셋]: 🔔 크리스탈 벨(오름차순 아르페지오 & 금속성 오버톤), 🎺 승리의 팡파레(로우패스 브라스 화음), ✨ 스타더스트 매직(유성우 펜타토닉 캐스케이드)을 지원합니다.',
          '🎛️ [모달 내 사운드 제어 패널]: 사운드 재생 중 실시간 4채널 이퀄라이저 웨이브 애니메이션, 1-클릭 다시 듣기, 원터치 음소거/해제 및 프리셋 선택 기능을 제공합니다.',
          '🎆 [폭죽 & 사운드 동시 연동]: 폭죽 다시 터뜨리기 실행 시 컨페티 샤워와 함께 축하 사운드가 동시에 재생되어 레벨업 성취감을 극대화합니다.',
        ],
      },
    ],
  },
  {
    version: '3.94.0',
    date: '2026-11',
    isLatest: false,
    tagline: '50가지 틴에이저 학생 칭호 & 레벨업 누적 경험치(EXP) 부스트 시스템 탑재',
    highlights: [
      {
        category: '🎓 50가지 틴에이저 칭호 & EXP 부스트',
        items: [
          '✨ [50가지 독특한 틴에이저 칭호]: Lv.1 초보 언어탐험가부터 Lv.10 단어 마스터 라이징 스타, Lv.50 신화의 그랜드 마스터까지 50개 전 레벨 고유 칭호와 모토를 구축했습니다.',
          '⚡ [영구 경험치 부스트 시스템]: 레벨업 시 +2%에서 최대 +50%까지 영구적인 EXP 부스트 배율이 상시 부여됩니다.',
          '📖 [50대 칭호 도감 모달 신설]: 스타터, 챌린저, 엘리트, 정복자, 그랜드마스터 티어별 필터링과 검색으로 칭호 진행도를 한눈에 탐색할 수 있습니다.',
          '🌟 [StatsDashboard 및 축하 모달 연동]: 활성 부스트 배지와 칭호 도감 바로가기를 대시보드 및 레벨업 축하창에 유기적으로 통합했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.93.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'StatsDashboard 내 레벨업 축하 반짝임 애니메이션 & 축하 메시지 레이어 탑재',
    highlights: [
      {
        category: '🎉 레벨업 축하 애니메이션 & 메시지 레이어',
        items: [
          '✨ [경험치 100% 충전 인라인 축하 레이어]: EXP가 가득 찼을 때 반짝이는 별 파티클 애니메이션과 골든 쉬머 축하 메시지 레이어가 점등됩니다.',
          '🎊 [몰입형 LevelUpCelebrationModal 탑재]: 레벨업 시 듀얼 사이드 캐넌 폭죽과 황금 별 샤워가 화려하게 쏟아지는 모달 레이어를 제공합니다.',
          '🎵 [오프라인 Web Audio 신디 팡파레 & 햅틱]: 외부 음원 없이 브라우저 내장 오실레이터를 통해 맑은 4음 아르페지오 팡파레와 햅틱 진동을 지원합니다.',
          '🌟 [이전 ➔ 신규 등급 전이 & 특권 안내]: 새로 달성한 칭호와 해금된 학생 특권(Perk)을 한눈에 확인할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.92.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'StatsDashboard 내 직관적 학생 레벨 & EXP 프로그레스 바(StudentLevelProgressBar) 탑재',
    highlights: [
      {
        category: '📊 StatsDashboard 학생 레벨 & EXP 프로그레스 바',
        items: [
          '✨ [대형 StudentLevelProgressBar 신설]: 성과 대시보드 상단에 학생 레벨(Lv.1~50), 칭호, 배지 이모지, 활성 특권을 한눈에 확인할 수 있는 전용 카드를 배치했습니다.',
          '⚡ [다음 레벨 필요 EXP & 애니메이션 바]: 25%, 50%, 75% 마일스톤 눈금과 골든 쉬머 반사광 애니메이션 바를 통해 다음 레벨까지 필요한 잔여 EXP를 직관적으로 전달합니다.',
          '🔍 [4대 경험치 획득원 분석 토글]: 단어 마스터리, 음성 반복 청취, 목표 완수, 연속 스트릭별로 누적된 EXP를 상세하게 분해하여 학습 동기부여를 극대화합니다.',
          '🚀 [1-클릭 Quick Review & 퀴즈 연동]: 카드 내에서 취약 단어 복습 및 복습 퀴즈를 즉시 실행하여 빠른 EXP 획득이 가능합니다.',
        ],
      },
    ],
  },
  {
    version: '3.91.0',
    date: '2026-11',
    isLatest: false,
    tagline: '전방위 시스템 자아성찰 & 로컬 달력 날짜 동기화 및 학습 상태 무결성 강화',
    highlights: [
      {
        category: '🧘‍♂️ 전방위 시스템 자아성찰 & 무결성 안정화',
        items: [
          '🌐 [로컬 달력 날짜 무결성 보장]: UTC 시차(9시간)로 인한 스트릭 및 히트맵 오전 9시 롤오버 버그를 getLocalDateString 전역 유틸리티로 완전 해결했습니다.',
          '🏆 [Lv.50 MAX EXP 표기 개선]: 최고 레벨 달성 시 0 EXP 잔여 표기를 그랜드마스터 전용 MAX 상태 표출로 정제했습니다.',
          '⚡ [퀴즈 세션 간 콤보 누수 차단]: 모드 전환, 필터 변경, 재시작 시 러닝 콤보가 이월되지 않도록 격리했습니다.',
          '🎙️ [스피치 리콜 콤보 및 통계 동기화]: 음성 암기 회상 모드에서도 연속 정답 콤보와 오답 리포트가 완벽히 연동됩니다.',
          '🏅 [10연속 콤보 마스터 배지]: 당일 최고 콤보와 연동되는 신규 명예 업적 배지를 추가했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.90.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'ComboStreakDisplay 내 오늘의 개인 최고 기록(Daily Personal Best) 시각화 인디케이터 탑재',
    highlights: [
      {
        category: '👑 당일 개인 최고 콤보(Daily PB) 인디케이터',
        items: [
          '✨ [오늘의 최고 콤보 실시간 추적]: 당일 세운 연속 정답 최고 기록을 날짜별 로컬 스토리지로 보존하고 실시간 비교합니다.',
          '👑 [골든 크라운 & 쉬머 펄스 이펙트]: 당일 최고 기록 경신 시 골든 크라운 배지와 화려한 쉬머 애니메이션으로 즉각 축하합니다.',
          '🎯 [학습 동기부여 타겟 칩 & 결과 카드]: 진행 중에는 오늘 최고 달성을 위한 목표 칩을, 세션 종료 시에는 Daily PB 리포트 카드를 표출합니다.',
        ],
      },
    ],
  },
  {
    version: '3.89.0',
    date: '2026-11',
    isLatest: false,
    tagline: '실시간 연속 정답 콤보 디스플레이 ComboStreakDisplay & 폰트 크기 스케일링 효과 탑재',
    highlights: [
      {
        category: '🎯 실시간 연속 정답 ComboStreakDisplay',
        items: [
          '✨ [연속 정답 콤보 실시간 계산]: 퀴즈 및 학습 세션에서 단일 세션 연속 정답 수(러닝 콤보)를 시각화합니다.',
          '⚡ [5단계 텍스트 스케일링 효과]: 1~2, 3~4, 5~9, 10~19, 20+ 콤보 단계에 따라 글자 크기, 불꽃 이모지, 그라디언트 림이 동적으로 연동됩니다.',
          '🎉 [마일스톤 폭죽 파티클]: 5, 10, 15, 20연속 달성 시 축하 콘페티 파티클 및 스케일 팝 액션이 표출됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.88.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'Navbar 상단 학생 레벨 & EXP 진척도 애니메이션 바 LevelExperienceBar 탑재',
    highlights: [
      {
        category: '📊 상단 상시 노출형 LevelExperienceBar',
        items: [
          '✨ [Navbar 상단 툴바 & 모바일 드로어 배치]: 내 레벨(Lv.1~50), 학생 칭호, 이모지 배지 및 실시간 EXP 프로그레스 바를 상시 시각화합니다.',
          '⚡ [실시간 EXP 상승 골든 펄스 이펙트]: 학습 목표 달성 및 어휘 승급 시 프로그레스 바가 황금빛 아우라 이펙트로 맥동합니다.',
          '🎯 [1-클릭 프로필/업적 연동 & 툴팁]: 클릭 시 내 업적 배지 및 프로필 모달로 연결되며 다음 칭호까지 남은 residual EXP를 안내합니다.',
        ],
      },
    ],
  },
  {
    version: '3.87.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'StreakFire 불꽃 스트릭 엔진 - CSS 키프레임 기반 애니메이션 & 4단계 불꽃 인텐시티 스케일링 탑재',
    highlights: [
      {
        category: '🔥 하드웨어 가속 StreakFire 불꽃 애니메이션',
        items: [
          '✨ [CSS Keyframes 불꽃 넘실거림]: streakFlameFlicker, streakInnerCorePulse, streakAuraGlow, streakSparkRise 키프레임으로 생동감 넘치는 불꽃을 구현했습니다.',
          '⚡ [4단계 스트릭 티어 스케일링]: 1~6일(Starter), 7~13일(Hot), 14~29일(Blazing), 30일+(Legendary Inferno) 달성도에 따라 애니메이션 속도와 그라디언트를 차등 적용합니다.',
          '✨ [상승 스파크 입자 & 아우라 링]: 스트릭 수에 따라 상승하는 Spark 입자와 은은한 Aura Ring이 입체적인 몰입감을 제공합니다.',
        ],
      },
    ],
  },
  {
    version: '3.86.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'UserProfileModal 내 가상 AI 학업 동반자 마스코트 메이트(Study Buddy) 토글 신규 탑재',
    highlights: [
      {
        category: '🤖 AI 학업 동반자 마스코트(Study Buddy)',
        items: [
          '🦉 [4종 개성만점 AI 마스코트]: 올빼미 교수, 여우 루피, 곰도리, 하이테크 봇 중 마음에 드는 공부 파트너를 선택합니다.',
          '📊 [어휘 마스터리 기반 맞춤 메시지]: 내 암기 달성률(0~100%)을 실시간 분석하여 마스코트 성격별 매일 응원 메시지를 전해줍니다.',
          '🔊 [음성 TTS 청취 지원]: 마스코트의 응원 메시지를 원터치 음성으로 들으며 학습 의욕을 고취시킵니다.',
          '⚙️ [프로필 모달 & 대시보드 연동]: UserProfileModal에서 온/오프 토글 및 캐릭터 교체를 설정하고, 메인 대시보드에서 실시간 메시지를 확인합니다.',
        ],
      },
    ],
  },
  {
    version: '3.85.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'StatsDashboard 내 미암기어휘(masteryLevel 0) 전용 Quick Review 쾌속 복습 모달 신규 탑재',
    highlights: [
      {
        category: '⚡ 미암기 어휘 전용 Quick Review 쾌속 복습',
        items: [
          '🎯 [0단계 미암기 어휘 자동 필터링]: 대시보드 상단 Quick Review 버튼 클릭 시 내 단어장의 masteryLevel 0단계 취약 단어만을 자동 추출합니다.',
          '🃏 [쾌속 플래시카드 & 실시간 마스터리 승급]: 단어 발음 듣기, 터치식 뜻/예문 공개, 원클릭 암기 완료(2단계 승급) 처리로 스피디한 복습을 지원합니다.',
          '🎉 [세션 완수 시 황금 별비 폭죽]: 미암기 어휘 세션을 끝까지 완수하면 황금 별빛 콘페티 축하 효과가 터집니다.',
        ],
      },
    ],
  },
  {
    version: '3.84.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'StatsDashboard 내 최근 30일 스트릭 & 반복 청취 추이 Recharts 그래프(StreakGraph) 신규 탑재',
    highlights: [
      {
        category: '📈 최근 30일 스트릭 & 청취 추이 그래프(StreakGraph)',
        items: [
          '📊 [Recharts 30일 복합 성장 그래프]: 일일 반복 청취 영역(Area)과 연속 출석 불꽃 스트릭(Line)을 결합하여 최근 30일 성장을 입체적으로 표현합니다.',
          '🎛️ [3가지 추이 모드 스위처]: 통합 추이, 반복 청취 집중, 스트릭 곡선 전용 뷰를 원터치로 전환합니다.',
          '💡 [30일 요약 메트릭 카드]: 30일 총 청취 횟수, 최고 스트릭 기록, 일평균 청취 수, 습관 유지 달성률(%)을 한눈에 파악합니다.',
          '🔍 [풍부한 커스텀 툴팁]: 마우스 및 터치 호버 시 상세 날짜와 청취 횟수, 스트릭 유지 여부를 가독성 높게 표출합니다.',
        ],
      },
    ],
  },
  {
    version: '3.83.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'UserProfileModal 내 고유 해금 조건 기반 명예 업적 배지진열장(BadgeDisplay) 신규 탑재',
    highlights: [
      {
        category: '🏆 명예 업적 배지진열장(BadgeDisplay)',
        items: [
          '🏅 [독특한 고유 해금 조건 기반 배지]: 발음 80점 달성, 7일 스트릭, 100회 청취, 50단어 수집, 목표 완수, 부모님 등록, 10레벨 달성 등 다채로운 업적을 제공합니다.',
          '✨ [레벨업 파티클 효과 & 폭죽 연동]: 해금된 배지를 터치하면 파스텔 콘페티 폭죽과 Level-Up 축하 배너 모달이 시원하게 팝업됩니다.',
          '📊 [실시간 진척도 프로그레스 바]: 각 배지별 현재 진행률과 목표 수치를 바 그래프로 직관적으로 확인합니다.',
          '⚙️ [프로필 모달 전용 탭 통합]: UserProfileModal 상단 [업적배지] 탭을 눌러 언제든 진열장을 감상할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.82.0',
    date: '2026-11',
    isLatest: false,
    tagline: 'ConfettiCanvas 파스텔 폭죽 연출 & Level-Up / 신규 칭호 해금 오버레이 배너 탑재',
    highlights: [
      {
        category: '🎊 ConfettiCanvas 폭죽 & Level-Up 오버레이 배너',
        items: [
          '🎉 [60fps 파스텔 ConfettiCanvas]: 마일스톤 달성 및 레벨업 시 60fps로 비비드 파스텔 리본과 별빛 입자가 화면 전체에 쏟아집니다.',
          '🏆 [Level-Up & 칭호 해금 오버레이 배너]: 레벨업 시 앰버 글로우 아우라와 획득 칭호, 보너스 경험치(+EXP)를 축하하는 대화형 배너 모달이 팝업됩니다.',
          '🌐 [전역 이벤트 triggerLevelUpBanner 연동]: 대시보드 레벨 카드 및 마일스톤 배지 터치 시 언제든 즉각 축하 폭죽과 배너를 호출할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.81.0',
    date: '2026-11',
    isLatest: false,
    tagline: '학생 친화적 게이미피케이션 & 틴에이저 트렌드 비비드 파스텔 테마 및 콤보 콘페티 시스템 탑재',
    highlights: [
      {
        category: '🎮 학생 게이미피케이션 & 틴에이저 트렌드 개편',
        items: [
          '🌟 [학생 레벨 Lv.1~50 & 명예 칭호 시스템]: 누적 학습량(EXP)에 따른 학생 칭호(새싹, 어휘 러너, 섀도잉 슈터, 퀴즈 마스터, 정복 모험가, 그랜드 마스터)와 진척도 게이지를 대시보드에 탑재했습니다.',
          '🎉 [60fps Canvas 파스텔 콘페티 엔진]: 퀴즈 및 게임 연속 정답, 마일스톤 달성, 배지 해금 시 알록달록 비비드 파스텔 리본과 황금 별비가 쏟아집니다.',
          '🔥 [다이내믹 콤보 파이어 피드백 오버레이]: 스피드 퀴즈와 단어 게임에서 콤보(2~10+ COMBO)에 따라 바운스되는 불꽃 팝업을 연출합니다.',
          '🎨 [선명한 비비드 파스텔 테마]: 10대 학생들이 공부 지루함을 느끼지 않도록 경쾌한 컬러와 풍성한 반응성을 전면 적용했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.80.0',
    date: '2026-11',
    isLatest: false,
    tagline: '자주 연습한 단어 TOP 5 발음 리더보드(PronunciationLeaderboard) & 퀵 발음 챌린지 탑재',
    highlights: [
      {
        category: '🏆 TOP 5 최다 연습 단어 리더보드 & 퀵 발음 챌린지',
        items: [
          '📊 [최다 연습 단어 랭킹 실시간 집계]: 발음 측정 기록, 히스토리 및 반복 횟수를 종합 집계하여 가장 많이 연습한 상위 5개 단어를 1~3위 메달과 함께 랭킹으로 표출합니다.',
          '⚡ [1-클릭 퀵 발음 챌린지 연동]: 리더보드 각 단어의 [발음 챌린지] 버튼 클릭 시 해당 단어로 발음 분석 모달(PronunciationModal)이 즉시 열려 바로 녹음 및 측정이 가능합니다.',
          '🔊 [원어민 표준 음성 즉시 청취]: 단어별 원어민 표준 TTS 발음과 정밀 IPA 음성 기호, 정제된 한국어 의미를 즉시 확인하고 들을 수 있습니다.',
          '📈 [최고 & 평균 정확도 다각도 지표]: 연습 횟수, 최고 점수(Best Score), 평균 점수(Avg Score) 및 점수대별 등급 배지를 한눈에 분석합니다.',
          '🔄 [발음 연습 완료 시 자동 실시간 갱신]: 새로운 발음 측정이 완료될 때마다 리더보드가 즉시 최신 데이터로 자동 리프레시됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.79.0',
    date: '2026-11',
    isLatest: false,
    tagline: '24시간 미접속 복귀 시 3분 퀵 퀴즈 추천 로컬 알림 및 인터랙티브 토스트 시스템 신규 탑재',
    highlights: [
      {
        category: '⏰ 24시간 미접속 감지 & 3분 퀵 퀴즈 추천 알림',
        items: [
          '⏳ [24시간 세션 미접속 실시간 추적]: 앱 비접속 기간이 24시간을 초과했는지 안전하게 판별하여 망각을 방지하는 스마트 리마인더를 제공합니다.',
          '⚡ [3분 퀵 퀴즈 즉각 제안 토스트]: 복귀 시 앰버 파이어 글래스모피즘 토스트가 나타나며, 1-클릭으로 3분 스피드 복습 퀴즈 세션으로 즉시 진입합니다.',
          '🔔 [브라우저 로컬 알림 동시 지원]: 시스템 알림 권한 허용 시 브라우저 로컬 알림을 함께 발송하여 포커싱 및 퀴즈로 연결합니다.',
          '🛡️ [테스트 시뮬레이션 버튼]: 일일 퀘스트 모달 및 콘솔을 통해 24시간 미접속 알림을 즉시 테스트할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.78.0',
    date: '2026-11',
    isLatest: false,
    tagline: '통계 대시보드 내 성과 공유(Share Progress) & Canvas 요약 카드 이미지 브라우저 공유 연동',
    highlights: [
      {
        category: '📊 성과 공유(Share Progress) & Web Share API 연동',
        items: [
          '🎨 [16:9 HD 성과 카드 자동 생성]: 연속 학습 스트릭과 총 음성 반복 청취 횟수를 담은 1200x675 고해상도 그래픽 카드를 HTML5 Canvas로 실시간 렌더링합니다.',
          '📲 [브라우저 Web Share API 지원]: 모바일 및 지원 브라우저의 시스템 공유 시트(카카오톡, 인스타그램, 메시지 등)로 이미지 파일을 즉시 전송합니다.',
          '💾 [다운로드 & 클립보드 복사 다중 폴백]: Web Share 미지원 환경에서도 1-클릭 클립보드 이미지 복사 및 PNG 파일 저장을 완벽 지원합니다.',
          '✨ [대화형 미리보기 모달]: 통계 대시보드 상단 배너에 그라디언트 버튼을 배치하여 누구나 원터치로 성과 카드를 확인하고 공유할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.77.0',
    date: '2026-11',
    isLatest: false,
    tagline: '음성 녹음 보관함(RecordingHistoryModal) & 네이티브 오디오엔진 DTW 발음 비교 모달 신규 탑재',
    highlights: [
      {
        category: '🎧 음성 녹음 보관함 & 오디오엔진(AudioEngine) 비교',
        items: [
          '🎙️ [전체 음성 녹음 보관함]: IndexedDB 아카이브에 영구 저장된 사용자 발음 오디오 파일을 일괄 조회하고 검색, 점수별 필터링, WAV 다운로드를 지원합니다.',
          '⚡ [네이티브 AudioEngine DTW 알고리즘]: WordLoopAudioEngine의 1D Flat Contiguous Buffer Sakoe-Chiba DTW 알고리즘을 온디바이스에서 구동하여 피치, 음압, 음절 일치율을 정밀 산출합니다.',
          '⚠️ [밀리초 단위 교정 추천 구간 진단]: 동적 역추적으로 불일치 밀리초 구간(inaccurate_start_ms ~ inaccurate_end_ms)을 감지하고 맞춤형 한국어 발음 팁을 제공합니다.',
          '🔊 [A/B 연속 비교 청취 플레이어]: 원어민 기준 표적 발음 듣기 후 0.35초 인터벌을 거쳐 내 녹음 음성을 연속 재생하여 즉각적인 발음 차이를 교정할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.76.0',
    date: '2026-11',
    isLatest: false,
    tagline: '발음 모달 내 섀도우 오디오 레코더(ShadowAudioRecorder) & 파형 비교 시각 점수 피드백 탑재',
    highlights: [
      {
        category: '🎙️ 섀도우 프랙티스 오디오 레코더 & 파형 비교 신규 구현',
        items: [
          '🎙️ [간편 섀도잉 음성 녹음]: 발음 측정 모달에서 1-클릭으로 자신의 목소리를 즉시 녹음하고 재생할 수 있는 ShadowAudioRecorder 컴포넌트를 구현했습니다.',
          '📊 [베이스 스니펫 파형 vs 내 파형 비교]: 원어민 발음 스니펫의 진폭 파형과 사용자의 녹음 음성을 50포인트 동적 파형으로 정렬 비교하여 녹색/노랑/빨강 일치율 큐를 제공합니다.',
          '🏆 [시각 피드백 점수 & S/A/B/C 등급 산출]: 진폭 상관도와 강세 타이밍을 종합 분석하여 0~100점의 시각 피드백 점수를 실시간 도출합니다.',
        ],
      },
    ],
  },
  {
    version: '3.75.0',
    date: '2026-11',
    isLatest: false,
    tagline: '통계 대시보드 내 스트릭 캘린더 히트맵(StreakCalendarHeatmap) 신규 탑재',
    highlights: [
      {
        category: '📅 스트릭 캘린더(Streak Calendar) 녹색 계조 히트맵 신규 구현',
        items: [
          '🟩 [5단계 녹색 계조 시각화]: 일별 학습 및 목표 달성량을 계산하여 Lv.0(없음)부터 Lv.4(마스터 몰입)까지 직관적인 녹색 강도로 캘린더 타일을 렌더링합니다.',
          '🔥 [목표 연속 스트릭 유지일 집중 하이라이트]: 연속 출석 및 목표를 완수한 날짜에는 앰버 불꽃 링과 미니 불꽃 아이콘(🔥)을 배치하여 달성 여부를 직관적으로 식별할 수 있습니다.',
          '📆 [월별 네비게이션 & 일별 상세 조회 버블]: 이전/다음 달 탐색, 이달의 스트릭 유지일/최장 연속 기록 지표 및 날짜 탭 시 상세 내역 팝오버를 지원합니다.',
        ],
      },
    ],
  },
  {
    version: '3.74.0',
    date: '2026-11',
    isLatest: false,
    tagline: '애니메이션 연속 학습 스트릭 시각 컴포넌트(StreakFire) 신규 탑재 & 메인 런처 연동',
    highlights: [
      {
        category: '🔥 애니메이션 StreakFire 시각 컴포넌트 신규 구현',
        items: [
          '🔥 [다중 레이어 SVG 불꽃 애니메이션]: 흔들리는 외곽 화염, 고온 내부 코어 펄스, 미세 불티 핑 애니메이션을 적용한 순수 SVG/CSS 동적 불꽃을 구현했습니다.',
          '⚡ [연속 일수별 4단계 티어 효과]: 1~6일(에메랄드 엠버), 7~13일(앰버-오렌지 활활), 14~29일(대화재 오렌지), 30일+(전설 인페르노)로 연속 출석 일수에 따라 화염 효과와 배지가 진화합니다.',
          '🚀 [MainLauncherDashboard 헤더 연동]: 연속 학습 스트릭이 0보다 큰 경우(streak > 0) 메인 런처 헤더에 동적으로 렌더링되며, 클릭 시 사용자 프로필로 연결됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.73.0',
    date: '2026-10',
    isLatest: false,
    tagline: '프로필 관리 내 엄빠 추천 캐릭터 사진 선택 시 모달 닫힘 결함 해결 & 선택 시각 피드백 강화',
    highlights: [
      {
        category: '🛠️ 프로필 관리 & 추천 사진 선택 모달 비정상 종료 수정',
        items: [
          '🛑 [중간 프로필 저장과 모달 닫힘 분리]: App.tsx에서 onSaveProfile 호출 시 무조건 모달을 닫던 오류를 수정하여, 프로필 상태만 업데이트하고 모달은 사용자가 닫기 또는 최종 저장 시에만 닫히도록 개선했습니다.',
          '🎨 [추천 캐릭터 선택 시각화 피드백]: 엄마/아빠 추천 캐릭터 칩 선택 시 활성 링과 체크마크(✓)가 즉시 표시되어 어떤 사진이 적용되었는지 직관적으로 확인할 수 있습니다.',
          '🛡️ [이벤트 전파 방지 강화]: 추천 사진 버튼 클릭 시 상위 폼으로 이벤트가 전파되어 의도치 않은 제출이 일어나는 현상을 완벽히 차단했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.72.0',
    date: '2026-10',
    isLatest: false,
    tagline: '제7호 순수 창작 고속 DLL(WordLoopShadowEngine) 신규 구축 & 기존 DLL 정밀 감사 결함 보정 완료',
    highlights: [
      {
        category: '⚡ 제7호 순수 창작 고속 DLL (WordLoopShadowEngine.dll) 신규 개발 탑재',
        items: [
          '🎙️ [AVX2 SIMD 사코에-치바 DTW 쉐도잉 정렬]: 원어민 발화 대비 사용자 발화를 실시간 0.005ms 이내에 음소 단위로 시간 정렬하는 AVX2 하드웨어 가속 시간 왜곡 엔진을 순수 C/C++ 네이티브 DLL로 구현했습니다.',
          '🚦 [음소별 삼색 신호등 불일치 히트맵 (Green/Yellow/Red)]: 음소 일치율 85% 이상 초록, 70~84% 노랑, 70% 미만 빨강으로 실시간 진단하며 부족 발음(80% 미만)은 파형 HUD에 붉은 맥박으로 즉각 피드백합니다.',
          '🏆 [발음 마스터 배지 FNV-1a 암호 증명 토큰]: 쉐도잉 퀴즈 90% 이상 획득 시 커널 네이티브 수준에서 위변조 불가 32비트 FNV-1a 암호 해시 토큰을 발행하여 프론트엔드 조작을 원천 차단합니다.',
        ],
      },
      {
        category: '🛡️ 기존 6대 순수 창작 DLL 코드베이스 정밀 감사 및 치명적 결함 100% 보정',
        items: [
          '📁 [WordLoopFastDB.cpp 파일 I/O 오류 무음 통과 버그 해결]: CreateFileW 실패 시 침묵 통과하여 0(성공)을 반환하던 결함을 전면 수정하여 명시적 에러 코드(-3, -4) 및 POSIX std::ofstream 안전 폴백을 완비했습니다.',
          '🔄 [WordLoopAudioEngine.cpp DTW 내부 루프 힙 할당 제거]: 360,000회 반복되는 DTW 핵심 루프 내 std::initializer_list 생성 오버헤드를 중첩 std::min으로 대체하여 레지스터 직접 비교 및 컴파일러 AVX2 자동 벡터화를 실현했습니다.',
          '📚 [공식 7대 네이티브 DLL 기술 명세서(/docs/NATIVE_DLL_ARCHITECTURE.md) & 인앱 모달 등록]: C ABI 1바이트 패킹 구조체, 수학적 공식, 벤치마크, 빌드 스크립트(CMake/BAT)를 완전 문서화하여 등록했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.71.0',
    date: '2026-10',
    isLatest: false,
    tagline: '코드 자아성찰 기반 시스템 전면 리팩토링: 버전 단일 소스화, 발음 컴포넌트 모듈화, PWA 우선 배포 UX 최적화',
    highlights: [
      {
        category: '🏛️ 아키텍처 개편 및 버전 단일 소스화 (Single Source of Truth)',
        items: [
          '🎯 [전역 버전 상수 일원화]: `src/constants/version.ts`를 신설하여 버전 번호, 빌드 코드, 패키지 파일명, 깃허브 배포 경로를 단일 소스로 중앙 집중 관리하도록 통일했습니다.',
          '🧩 [거대 모달 컴포넌트 분해]: 3,000라인에 달하던 `PronunciationModal`에서 주간 성과 차트(`PronunciationTrendChart.tsx`)와 히스토리 저장 및 일일 목표 훅(`usePronunciationHistory.ts`)을 독립 모듈로 추출하여 유지보수성과 렌더링 성능을 극대화했습니다.',
          '📱 [모바일 배포 UX 최적화]: 파싱 오류 없는 PWA(WebAPK) 원터치 설치를 최우선으로 안내하고, 인앱 바이너리 APK 다운로드 버튼을 동적 버전 상수로 연동하여 배포 신뢰도를 높였습니다.',
        ],
      },
    ],
  },
  {
    version: '3.70.0',
    date: '2026-10',
    isLatest: false,
    tagline: '안드로이드 바이너리 AXML APK 빌드 개편 및 인앱 직통 다운로드 엔드포인트 연동',
    highlights: [
      {
        category: '📦 안드로이드 패키지 파싱 오류 완전 해결 & 인앱 직통 APK 다운로드',
        items: [
          '📱 [안드로이드 바이너리 AXML 인코딩 적용]: 포코폰(POCO / Xiaomi) 및 안드로이드 OS PackageInstaller가 요구하는 안드로이드 정식 바이너리 AXML(Magic Header 0x00080003) 매니페스트 컴파일을 구현하여 패키지 파싱 오류를 완전 해결했습니다.',
          '💡 [GitHub Releases 첨부파일 부재 대응 인앱 APK 직접 다운로드]: 깃허브 외부 저장소 첨부파일에 .apk가 없는 경우에도 앱 내부 [WordLoop APK 인앱 받기] 버튼을 통해 v3.70.0 정식 APK를 1초 만에 바로 받아 설치할 수 있도록 개선했습니다.',
          '🛡️ [10KB .apk.html 가짜 저장 차단]: 미리보기 쿠키 페이지(10KB)가 서빙되는 경우 클라이언트에서 500KB 용량 검증으로 가짜 수신을 자동 차단합니다.',
        ],
      },
    ],
  },
  {
    version: '3.68.0',
    date: '2026-10',
    isLatest: false,
    tagline: '안드로이드 크롬 APK 설치 시 "Cookie check / Action required" 웹뷰 오작동 문제 해결 가이드 & 패키지 헤더 검증',
    highlights: [
      {
        category: '🚨 크롬 안드로이드 APK 설치 오작동(Cookie check 화면) 해결 가이드 탑재',
        items: [
          '📱 [크롬 내 content:// 파일 렌더링 예외 원인 분석 & 트러블슈팅 가이드]: 안드로이드 크롬에서 APK 다운로드 알림 클릭 시 패키지 설치 프로그램 대신 크롬 웹뷰가 APK 바이너리를 웹페이지로 열어 "Cookie check: Action required" 에러가 발생하는 원인을 규명하고 30초 내 완전 해결 가이드를 탑재했습니다.',
          '📂 [스마트폰 기본 [내 파일] 앱 직접 실행 안내]: 스마트폰의 기본 [내 파일] (또는 [다운로드] 폴더) 앱에서 `WordLoop-v3.68.0.apk` 터치 후 [패키지 설치 프로그램]을 선택하여 100% 정상 설치하는 단계를 모달 내 시각화 안내 카드로 내장했습니다.',
          '🛡️ [서버/정적 파일 MIME 패키지 헤더 보강 (`server.ts`)]: `/downloads` 정적 서빙 및 API 다운로드 스트림에 `application/vnd.android.package-archive` 및 `Content-Disposition: attachment` 헤더를 강제하여 브라우저에서 인라인 열기가 발생하는 현상을 차단했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.67.0',
    date: '2026-10',
    isLatest: false,
    tagline: '안드로이드 APK 다운로드 무중단 내결함성 파이프라인 구축 & 클라이언트 Blob 폴백 원터치 다운로드 탑재',
    highlights: [
      {
        category: '📱 안드로이드 APK 파일 다운로드 실패 결함 전면 해결',
        items: [
          '🛠️ [안드로이드 APK 물리 패키지 재창조 & 파일 경로 검색 고도화]: `WordLoop-v3.67.0.apk` (1.26 MB) 정식 패키지를 빌드하고, `/api/download/apk` 엔드포인트에서 버전에 구애받지 않고 유효한 APK 패키지 파일을 동적으로 탐색하여 제공하도록 개편했습니다.',
          '🛡️ [서버 404 원천 차단 온디맨드 빌드 & 버퍼 폴백]: 디스크 내 APK 파일 부재 시 서버에서 온디맨드 패키징 스크립트를 즉시 가동하고, 비상시에도 유효한 안드로이드 패키지 200 OK 응답을 반환하여 다운로드 실패를 원천 차단했습니다.',
          '⚡ [클라이언트 메모리 Blob 스트리밍 원터치 다운로드]: `AddToHomeScreenModal` 내 APK 받기 버튼 클릭 시 `fetch` -> `Blob` 오디오/패키지 스트리밍 파이프라인을 구동하여 브라우저 리다이렉트 블록 환경에서도 안전하게 APK를 받도록 구현했습니다.',
          '💡 [인앱 브라우저 & 안드로이드 간편 설치 가이드 강화]: 카카오톡/네이버 인앱 브라우저에서의 다운로드 제한 대처법("Chrome으로 열기") 및 안드로이드 "출처를 알 수 없는 앱 설치 허용" 단계를 친절하게 안내합니다.',
        ],
      },
    ],
  },
  {
    version: '3.66.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'PronunciationModal 쉐도잉 퀴즈 90점 이상 달성 시 "발음 마스터" 배지 수여 및 사용자 프로필 연동',
    highlights: [
      {
        category: '🎙️ 발음 마스터 명예 배지 부여 & 사용자 프로필 연동',
        items: [
          '🏆 [발음 마스터 (Pronunciation Master) 배지 수여]: PronunciationModal의 쉐도잉 퀴즈(Shadowing Quiz) 모드에서 정확도 90% 이상(S-Rank) 달성 시 사용자에게 최고 명예 배지인 "발음 마스터"를 공식 수여합니다.',
          '✨ [결과 화면 즉시 축하 배너]: 90점 이상 달성 시 화려한 골드 그라데이션의 축하 카드 및 실시간 배지 부여 알림, [내 프로필에서 확인하기] 직통 버튼을 제공합니다.',
          '👤 [사용자 프로필(UserProfileModal) 명예 배지함 연동]: 프로필 설정 탭 상단에 [🏆 나의 학습 명예 배지] 섹션을 신설하여 획득한 배지, 취득 점수, 획득 일시를 영구 보관하고 표시합니다.',
          '🔒 [도전 동기 부여 잠금 UI]: 미획득 상태에서는 잠금 아이콘과 함께 "쉐도잉 퀴즈 90점 이상 달성 시 해금" 가이드가 안내됩니다.',
          '📊 [학습 통계 대시보드(MilestoneBadgeSystem) 동기화]: StatsDashboard의 마일스톤 배지 목록에도 발음 마스터 배지를 추가하여 종합 달성률 및 점수에 반영됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.65.0',
    date: '2026-10',
    isLatest: false,
    tagline: '안드로이드 독립형 설치 패키지(APK) 추가 및 인앱 원클릭 직접 다운로드 지원',
    highlights: [
      {
        category: '📱 안드로이드 독립형 설치 패키지 (.apk) 신규 추가',
        items: [
          '📦 [WordLoop 독립형 APK 패키지 생성 및 배포]: 플레이스토어 없이도 스마트폰에 즉시 설치 가능한 공식 안드로이드 APK 파일(WordLoop-v3.65.0.apk, 1.25MB)을 패키징하여 제공합니다.',
          '⚡ [원클릭 직통 다운로드 엔드포인트 구축]: `/api/download/apk`, `/download/apk`, `/downloads/WordLoop.apk` 전용 스트리밍 다운로드 파이프라인을 지원합니다.',
          '📲 [홈 화면 추가 모달 내 APK 직접 설치 카드]: AddToHomeScreenModal 안드로이드 탭 상단에 독립형 APK 다운로드 버튼과 출처 허용 설치 가이드를 직관적으로 배치했습니다.',
          '🚀 [GitHubUpdateModal & Navbar 다운로드 연동]: 상단 네비게이션 도구 메뉴 및 릴리스 업데이트 모달에서 원터치로 APK를 바로 다운로드할 수 있습니다.',
          '🛠️ [자동 패키징 빌드 스크립트 탑재]: `npm run build:apk` 명령어를 통해 언제든지 최신 웹 빌드 소스를 포함하는 정식 Android APK 패키지를 자동 재생성할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.64.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'PronunciationModal 내 실시간 음소(Phoneme) 단위 정확도 채점 "쉐도잉 퀴즈" 모드 탑재',
    highlights: [
      {
        category: '⚡ 실시간 음소 단위 정확도 채점 쉐도잉 퀴즈 (Shadowing Quiz)',
        items: [
          '🎧 [원어민 듣기 & 즉시 카운트다운 쉐도잉]: 원어민의 문장 발음을 청취한 직후 3..2..1 카운트다운과 함께 마이크가 자동 기동되어 즉시 쉐도잉을 따라 말하는 인터랙티브 퀴즈 플로우를 구축했습니다.',
          '🔤 [실시간 음소(Phoneme) 단위 정확도 정밀 판정]: 사용자가 발화한 음성을 AI가 즉각 분석하여, 50-Bar 웨이브폼 및 음소 리본에 각 음소(자음/모음)의 조음 안정도를 에메랄드/앰버/크림슨 레드로 즉각 점수화합니다.',
          '🏆 [게임화 랭크 & 반응 속도 레이턴시 측정]: 퀴즈 결과에 따라 S/A/B/C 랭크 배지를 부여하고, 원어민 발음 종료 후 사용자 첫 발화까지의 반응 속도(초 단위)와 연속 성공 스트릭 콤보(🔥)를 산출합니다.',
          '🎵 [Web Audio 신디사이저 팡파르 & 사운드 피드백]: 외부 음원 파일 의존 없이 내장 `AudioContext`로 고음질 카운트다운 비프음 및 S/A 랭크 달성 축하 팡파르 사운드를 재생합니다.',
          '🎲 [난이도별 퀴즈 문장 풀 & 즉시 셔플]: 초급/중급/고급 추천 퀴즈 문장과 즐겨찾기 문장 풀을 연동하여 다양한 문장으로 무제한 쉐도잉 퀴즈를 즐길 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.63.0',
    date: '2026-10',
    isLatest: false,
    tagline: '부족한 발음 시각화 개선: 음소(Phoneme) 단위 발음 불안정 감지 및 오디오 웨이브폼 동적 색상 변화 기능 탑재',
    highlights: [
      {
        category: '🎛️ 음소(Phoneme)별 오디오 웨이브폼 색상 정밀 시각화',
        items: [
          '🌈 [음소 안정도별 웨이브폼 50-Bar 색상 매핑]: 사용자 발음 웨이브폼의 각 샘플 바가 대응되는 음소의 발음 상태에 따라 🟢 안정(Emerald), 🟡 주의/약함(Amber), 🔴 불안정/왜곡(Vivid Crimson Red + 펄스 애니메이션)으로 다이나믹하게 색상이 실시간 변화합니다.',
          '🔤 [IPA 국제음성기호 & 음소 리본 트랙]: 웨이브폼 하단에 단어/문장의 전체 음소(Grapheme & IPA 기호: e.g. [th: /θ/], [ee: /iː/], [sh: /ʃ/])를 시간 순서대로 정렬한 인터랙티브 리본을 배치했습니다.',
          '🔍 [불안정 음소 원클릭 필터링]: "전체 음소"와 "불안정 음소만" 토글 버튼을 통해 교정이 시급한 음소만 빠르게 필터링하여 집중 점검할 수 있습니다.',
          '💡 [음소별 조음 위치 & 맞춤 교정 심층 카드]: 불안정 음소 클릭 시 해당 음소의 조음 위치(무성 치간 마찰음, 연구개 비음 등)와 진단된 음향 결함(모음 강세 붕괴, 자음 탈락 등)에 맞춘 구체적인 입모양 및 혀 위치 교정 가이드를 제공합니다.',
          '🎙️ [음소 단위 1:1 비교 청취]: 원어민의 정확한 단어 발음 듣기(`speechService.speakOnce`)와 내가 녹음한 해당 음소 구간만을 즉각 들어볼 수 있는 오디오 액션 버튼을 연동했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.62.0',
    date: '2026-10',
    isLatest: false,
    tagline: '발음 실시간 측정(PronunciationModal) 80% 미만 부족 발음 구간 시각화 & 타임라인 집중 교정 컴포넌트 탑재',
    highlights: [
      {
        category: '🎯 80% 미만 부족 발음 구간 시각화 및 집중 교정 분석기 (PronunciationDeficiencyHighlighter)',
        items: [
          '🚨 [80점 미만 자동 감지 & 격차 알림]: 발음 일치도 점수가 80점 미만일 때 즉시 발동하여 현재 점수와 80점 목표 달성까지의 점수 격차(+N점) 및 교정 필요 음절 수를 상단에 시각화합니다.',
          '⏱️ [발화 타임라인 룰러 & 인터랙티브 음절 트랙]: 발화 시작부터 끝(0.00s~N.NNs)까지의 시간 흐름을 시각화하고, 양호 구간(초록색)과 부족 구간(붉은색 네온 펄스)을 대비하여 표시합니다. 각 음절 블록 터치 시 해당 시간대의 녹음 음성만 즉시 재생됩니다.',
          '📊 [원어민 vs 사용자 음향 파형 에너지 대조]: 원어민의 음향 피크(aiPeak)와 사용자의 음향 피크(userPeak)를 나란히 비교하여 볼륨 격차와 강세 도달 여부를 직관적으로 확인할 수 있습니다.',
          '💡 [구간별 원인 분석 & 맞춤 발음 교정 가이드]: 강세(Stress) 부족, 조음(Articulation) 모호, 음소 탈락/왜곡 등 음절별 구체적 결함 원인을 진단하고 맞춤형 팁(입모양, 혀 위치, 호흡)을 제공합니다.',
          '🔊 [원어민 단어 소리 vs 내 발음 구간 비교 청취]: 각 부족 음절 카드마다 원어민 발음 듣기(`speechService.speakOnce`)와 내 녹음 구간 재생(`onPlaySyllableSegment`) 버튼을 배치하여 1:1 비교 학습을 완성했습니다.',
          '🔁 [부족 구간 원터치 집중 쉐도잉]: 상단의 `[부족 구간 집중 쉐도잉]` 버튼 클릭 시 교정이 필요한 단어들을 순차적으로 연속 발화해주어 효율적인 쉐도잉 훈련을 지원합니다.',
        ],
      },
    ],
  },
  {
    version: '3.61.0',
    date: '2026-10',
    isLatest: false,
    tagline: '발음 실시간 측정(PronunciationModal) 마이크 권한 거부 및 장치 감지 오류 친절 가이드 & 설정 해결 도움말 팝업 탑재',
    highlights: [
      {
        category: '🎙️ 마이크 권한 및 오디오 장치 설정 해결 가이드 모달 탑재',
        items: [
          '⚠️ [실시간 마이크 권한/오류 배너 경고]: PronunciationModal에서 마이크 권한이 차단되거나(`NotAllowedError`/`not-allowed`), 연결된 오디오 장치를 찾을 수 없을 때(`NotFoundError`/`audio-capture`), 원인별 경고 배너 및 `[❓ 마이크 설정 해결 방법]` 직관적 안내 버튼이 즉시 상단에 표시됩니다.',
          '💻 [데스크톱 브라우저 해결 가이드]: Chrome, Edge, Brave, Safari 등 PC 브라우저 주소창 좌측 자물쇠/설정(🔒/🎛️) 아이콘을 통해 마이크 권한을 "허용(Allow)"으로 변경하고 페이지를 새로고침(F5)하는 단계를 단계별 카드로 제공합니다.',
          '📱 [모바일 기기 OS별 접근 가이드]: 아이폰/아이패드(iOS Safari 설정 > Safari > 마이크 허용) 및 안드로이드(Chrome / 삼성 인터넷 주소창 자물쇠 > 사이트 설정 > 마이크 허용) 환경에 맞춘 가이드를 탭으로 제공합니다.',
          '⚙️ [OS 시스템 개인정보 & 하드웨어 연결 체크]: Windows 및 macOS 개인정보 보호 설정에서 브라우저 마이크 액세스 토글 확인 및 3.5mm/USB 헤드셋 단자 연결, 타 앱(Zoom, Discord) 마이크 점유 상태 점검 방법을 세심하게 안내합니다.',
          '🔄 [원터치 마이크 권한 재시도 버튼]: 해결 도움말 모달 하단에 `[마이크 권한 재시도]` 버튼을 탑재하여 설정 변경 후 팝업을 새로 열지 않고도 바로 마이크 권한을 재요청 및 측정 재개가 가능합니다.',
        ],
      },
    ],
  },
  {
    version: '3.60.0',
    date: '2026-10',
    isLatest: false,
    tagline: '5분간의 힐링 휴식 시작/종료 시 AudioContext 차별화 알림음 및 독립 볼륨 제어 기능 탑재',
    highlights: [
      {
        category: '☕ 5분간의 휴식 시작 & 종료 AudioContext 차별화 알림음',
        items: [
          '🎵 [시작 알림음 (Rest Start Chime)]: 연속 30분 집중 후 5분 힐링 휴식이 시작될 때, 브라우저 `AudioContext` 신디사이저를 통해 부드럽고 차분하게 차오르는 상쾌한 4음 오름차순 시노이드 벨소리(C5-E5-G5-C6)가 자동 재생됩니다.',
          '🔔 [종료 알림음 (Rest End Chime)]: 5분간의 휴식이 완료되거나 사용자가 학습을 재개할 때, 활력을 불어넣는 경쾌한 4음 청량 피날레 벨소리(G5-C6-E6-C6)가 오디오 컨텍스트로 합성 출력되어 집중 모드 전환을 즉각 알려줍니다.',
          '🎚️ [사용자 지정 볼륨 슬라이더 & 미리듣기 버튼]: 오디오 설정 모달(`AudioSettingsModal`) 및 옵션 창에 `☕ 5분 힐링 휴식 알림음 볼륨` 슬라이더(0%~100%)와 `[▶ 시작 알림음 들어보기]`, `[▶ 종료 알림음 들어보기]` 미리듣기 버튼을 탑재하여 언제든지 알림음 음량을 개별 조절할 수 있습니다.',
          '💾 [로컬 스토리지 영속화]: 사용자가 조절한 휴식 알림음 볼륨(`breakChimeVolume`) 설정은 로컬 스토리지(`wordloop_audio_settings`)에 자동 영속화되어 차후 휴식 알림 발생 시 항상 반영됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.59.0',
    date: '2026-10',
    isLatest: false,
    tagline: '전역 오디오 재생 및 마이크 음성 녹음/인식 정밀 결함 전면 진단 및 수정 (Audio & Recording Robustness)',
    highlights: [
      {
        category: '🎙️ 마이크 녹음 및 음성 인식(STT) 오류 전면 해결',
        items: [
          '🤖 [AI 롤플레이 음성 인식(STT) 먹통 오류 수정]: `AIRoleplayView`의 `toggleSpeechRecognition`에서 React 상태 클로저 격리로 인해 `onend` 이벤트 발생 시 인식된 음성 텍스트가 항상 빈 문자열(`""`)로 초기화되어 AI 대화창에 발화가 전송되지 않던 치명적 결함을 `liveTranscriptRef` 및 `handleSendMessageRef` 동기화 아키텍처로 완전 해결했습니다.',
          '🎵 [리듬 단어 게임 음성 히트 모드 연속 인식 안정화]: `RhythmWordGame`의 `useEffect` 의존성 배열에 프레임 단위로 재생성되던 `handleLaneHit`가 포함되어 있어, 게임 루프 도중 매 프레임마다 `reco.abort()`가 호출되어 마이크 스트림이 강제 종료되거나 브라우저 권한 에러를 일으키던 문제를 `handleLaneHitRef` 래퍼로 분리하여 끊김 없는 실시간 발화 인식을 완성했습니다.',
          '🎴 [무작위 발음 퀴즈 표적 텍스트 클로저 결함 해결]: `PronunciationModal`에서 [무작위 발음 퀴즈]로 신규 어휘가 출제되었을 때, 음성 평가 엔진(`handleEvaluationCompleted`)이 이전 표적 텍스트를 참조하여 정답을 발음해도 0점으로 오판하던 문제를 `currentTargetTextRef` 및 `handleEvaluationCompletedRef`로 동기화하여 정확한 점수 산정과 녹음 저장이 이루어지도록 개선했습니다.',
        ],
      },
      {
        category: '🔊 오디오 재생(TTS/AudioContext) 정밀 최적화',
        items: [
          '⚡ [문장 빈칸 채우기 배속 변경 시 문제 초기화 방지]: `SentenceListeningFillGame`에서 0.8x/1.2x 등 배속 버튼을 클릭할 때 전역 `speechService.settings`가 영구 변경되고 기존 문제 풀이 상태가 초기화(`reset`)되던 문제를 개선하여, 전역 설정 오염 없이 독립 배속으로 즉시 다시 들을 수 있도록 `speechService.speakOnce(text, lang, customRate)` 파이프라인을 구축했습니다.',
          '📖 [사전 검색 어휘 단일 재생 정밀화]: `CommercialDictionarySearch`에서 발음 듣기 클릭 시 전역 무한 루프 설정(`loopMode`)의 영향을 받아 단어가 무한 반복되던 문제를 단일 발화 모드(`speakOnce`)로 전환하여 깔끔한 원터치 발음 청취를 지원합니다.',
        ],
      },
    ],
  },
  {
    version: '3.58.0',
    date: '2026-10',
    isLatest: false,
    tagline: '엄마·아빠 잔소리 영어/한글 이중 지원 (Bilingual Mode) 및 실시간 음성 자막 HUD 탑재',
    highlights: [
      {
        category: '🌐 엄마·아빠 잔소리 영어/한국어 이중 모드 (Bilingual Nagging)',
        items: [
          '🇺🇸 [원어민 영어 잔소리 대본 탑재]: 츤데레, 엄격, 다정 톤앤매너와 30분 연속 열공 휴식, 학습 시작, 완료, 지연 등 모든 상황에 최적화된 고품질 원어민 영어 잔소리 대본(`toneDataMapEn`, `fallbackSituationsMapEn`)을 전면 구축하였습니다.',
          '🔄 [3단 언어 셀렉터 (한글 / 영어 / 한+영 듀얼)]: 팝업 상단 바 및 하단 컨트롤 HUD에 `[🇰🇷 한글]`, `[🇺🇸 English]`, `[🌐 한+영 듀얼]` 버튼을 제공하여 잔소리 도중에도 자유롭게 언어 모드를 즉각 전환할 수 있습니다.',
          '🗣️ [한+영 듀얼 순차 재생 파이프라인]: `한+영 듀얼` 모드 선택 시 원어민 영어 음성(`en-US`)이 먼저 재생된 후, 350ms 간격을 두고 감칠맛 나는 한국어 음성(`ko-KR`)이 자연스럽게 이어져 실전 영어 청취 및 상황별 표현 학습 효과를 극대화합니다.',
          '💬 [실시간 이중 자막 & 발화 중 하이라이트]: 중앙 HUD 박스에 영어 대본과 한국어 번역 자막을 동시에 표출하며, 현재 발화 중인 언어(🇺🇸 PLAYING / 🇰🇷 PLAYING)에 실시간 네온 링과 엠버 하이라이트가 동기화됩니다.',
          '⚙️ [사용자 프로필 & 로컬 스토리지 자동 영속화]: `UserProfileModal` 및 기기 저장소(`wordloop_nag_lang_pref`)에 언어 설정을 연동하여 다음 잔소리 팝업 출현 시에도 사용자의 선호 언어 모드가 자동으로 유지됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.57.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'PronunciationModal 무작위 발음 퀴즈 시작 시 3D 플립 카드(3D Flip Card) 트랜지션 애니메이션 탑재',
    highlights: [
      {
        category: '🎴 무작위 발음 퀴즈 3D 플립 카드 트랜지션 애니메이션',
        items: [
          '🔄 [3D 플립 카드 트랜지션 모션]: `PronunciationModal`에서 [⭐ 무작위 발음 퀴즈]를 시작할 때 표적 카드가 180도 입체적으로 회전하며 신규 퀴즈 어휘로 부드럽게 전환되는 3D 플립 애니메이션(`animate-card-flip`)을 탑재하였습니다.',
          '✨ [동적 골드 아우라 & 엠버 링 연출]: 카드 회전 순간 황금빛 엠버 네온 링과 스파클 모션이 활성화되어 직관적인 퀴즈 출제 몰입감을 제공합니다.',
          '⏱️ [280ms/580ms 정밀 동기화 타임라인]: 카드가 90도 회전하는 280ms 시점에 표적 텍스트와 출제 출처 배너가 자연스럽게 교체되고, 580ms 시점에 카드가 평면에 안착하며 마이크 음성 인식이 즉시 자동 시작됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.56.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'PronunciationModal 하단 즐겨찾기 기반 무작위 발음 퀴즈(Random Pronunciation Quiz) 버튼 추가',
    highlights: [
      {
        category: '⭐ 무작위 발음 퀴즈 (Random Pronunciation Quiz)',
        items: [
          '🎲 [원터치 무작위 발음 퀴즈 버튼]: `PronunciationModal` 하단 피쳐 영역에 [⭐ 무작위 발음 퀴즈] 버튼을 추가하여, 사용자가 북마크(즐겨찾기)한 단어와 문장 중 하나를 무작위로 추첨하여 즉시 발음 연습에 돌입할 수 있습니다.',
          '🔄 [즉시 발음 녹음 연동]: 퀴즈 버튼 클릭 시 선택된 표적 어휘로 전환됨과 동시에 마이크가 자동 활성화되어 원스톱으로 바로 발음 측정이 시작됩니다.',
          '✨ [출제 출처 실시간 토스트 배지]: 무작위 퀴즈 출제 시 화면 상단에 "⭐ 즐겨찾기 무작위 퀴즈 출제" 배너가 표출되며, 즐겨찾기 어휘가 없을 경우 전체 어휘 중 추천 단어로 자동 폴백하여 끊김 없는 학습 경험을 보장합니다.',
        ],
      },
    ],
  },
  {
    version: '3.55.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'PronunciationModal 연속 반복 연습 모드(Repeat Practice Mode) 토글 및 목표 횟수 설정 기능 추가',
    highlights: [
      {
        category: '🔄 PronunciationModal 연속 반복 연습 모드 (Repeat Practice Mode)',
        items: [
          '🔁 [연속 반복 연습 모드 ON/OFF 토글 스위치]: `PronunciationModal` 실시간 발음 측정 탭에 연속 반복 연습 스위치를 추가하여 사용자가 마이크 버튼을 매번 직접 누르는 번거로움 없이 설정한 횟수만큼 연속으로 발음 연습을 수행할 수 있습니다.',
          '🎛️ [목표 반복 횟수 선택 프리셋 (2회, 3회, 5회, 10회)]: 원하는 연속 연습 라운드 수(2회, 3회, 5회, 10회)를 1터치로 지정할 수 있는 직관적인 피약성 셀렉터 알약을 배치하였습니다.',
          '⏳ [라운드 간 2초 자동 카운트다운 타이머]: 발음 판정 완료 후 사용자가 다음 라운드를 준비할 수 있도록 "⏳ 다음 N회차 준비 중... 2초" 안내와 함께 2초 카운트다운 타이머 후 자동으로 마이크 녹음을 재개합니다.',
          '📊 [회차별 점수 히스토리 배지]: 연속 세션 진행 중 각 회차별 발음 평가 점수(예: 1회: 85점 | 2회: 92점 | 3회: 88점)를 실시간 바텀 배지로 직관 시각화합니다.',
        ],
      },
    ],
  },
  {
    version: '3.54.0',
    date: '2026-10',
    isLatest: false,
    tagline: '일일 발음 연습 횟수 목표 사용자 직접 설정 UI 및 Goals 컴포넌트 실시간 연동 강화',
    highlights: [
      {
        category: '🎙️ 일일 발음 횟수 목표 직접 설정 & Goals 컴포넌트 실시간 연동',
        items: [
          '🎯 [일일 발음 목표 직접 설정 컨피규레이터]: `GoalTracker` 컴포넌트 상단에 [🎙️ 일일 발음 연습 횟수 목표 직접 설정] 위젯을 전면 배치하여 사용자가 원하는 목표 횟수(1회, 3회, 5회, 10회, 15회 등)를 1터치로 손쉽게 설정 및 수정할 수 있습니다.',
          '⚡ [실시간 목표 카운트 연동]: `PronunciationModal` 또는 `InlinePronunciationWaveform`에서 마이크로 발음 연습을 진행할 때마다 목표 수치가 실시간 자동 카운트 업되며 완료 시 완료 체크 및 연속 스트릭이 누적됩니다.',
          '⚙️ [다중 진입점 목표 설정 지원]: `GoalTracker` 카드 내부 직관적인 프리셋 버튼, `PronunciationModal` 상단 목표 배너, `UserProfileModal` 설정 등 다양한 위치에서 언제든 발음 목표 수치를 즉시 조정 가능합니다.',
        ],
      },
    ],
  },
  {
    version: '3.53.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'PronunciationModal 내 최근 연습 기록 기반 일주일 단위(7일) 발음 점수 추이 차트 컴포넌트 추가',
    highlights: [
      {
        category: '📈 PronunciationModal 7일 발음 점수 추이 차트 & 학습 요약 KPI 탑재',
        items: [
          '📊 [7일 발음 점수 라인/영역 차트]: `PronunciationModal` 내부 [연습 기록] 탭 상단에 최근 7일간(오늘 기준 6일 전~오늘)의 일자별 발음 연습 평균 점수 변화를 시각화하는 Recharts 라인/영역 차트(`PronunciationWeeklyTrendChart`) 탑재.',
          '🎯 [목표 점수 가이드라인 & 맞춤 툴팁]: 목표 80점 가이드 라인(`ReferenceLine y={80}`)과 함께, 일자별 평균/최고 점수, 연습 횟수, 성취도 등급("🎯 탁월", "✨ 우수", "💡 양호", "💪 연습 필요")을 직관적으로 보여주는 커스텀 툴팁 제공.',
          '🏆 [핵심 요약 KPI 지표]: 7일 평균 점수, 주간 최고 점수, 총 연습 횟수, 점수 변화 추세(+상승/보완 필요) 4가지 주요 지표를 한눈에 파악할 수 있는 요약 카드 제공.',
        ],
      },
    ],
  },
  {
    version: '3.52.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'PronunciationModal 내 발음 평가 결과 로컬 스토리지 저장 및 최근 발음 연습 기록 리스트 컴포넌트 추가',
    highlights: [
      {
        category: '📊 PronunciationModal 최근 발음 연습 기록 및 로컬 스토리지 영구 저장',
        items: [
          '💾 [로컬 스토리지 자동 저장]: 발음 평가(Pronunciation Evaluation)가 완료될 때마다 표적 문장/단어, 사용자 인식 텍스트, 점수, 피드백이 `wordloop_pronunciation_history` 키로 기기 로컬 스토리지에 자동 영구 저장.',
          '📋 [최근 발음 연습 기록 탭 및 리스트 컴포넌트]: PronunciationModal 내부에 [연습 기록] 탭을 신설하여, 지금까지 연습한 모든 발음 평가 결과(점수별 컬러 배지, 인식된 문장, 피드백, ⏰ 측정 시간)를 한눈에 확인하고 원어민 발음으로 다시 들어볼 수 있는 리스트 제공.',
          '🗑️ [기록 관리 기능]: 개별 저장 및 전체 연습 기록 삭제 기능 탑재.',
        ],
      },
    ],
  },
  {
    version: '3.51.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'audio-prepare 이벤트 리스너 탑재로 발음 버튼 호버/터치 시 오디오 사전 초기화 및 모바일 지연 시간(Latency) 최소화',
    highlights: [
      {
        category: '⚡ audio-prepare 오디오 사전 프라임(Pre-prime) 이벤트 리스너 탑재',
        items: [
          '🎯 [호버 및 터치 시 사전 초기화]: 사용자가 발음(스피커) 버튼에 마우스를 올리거나(Hover) 터치(TouchStart)하는 순간 `audio-prepare` 이벤트가 트리거되어, `speechService` 내부에서 공유 AudioContext를 미리 깨우고(resume) SpeechSynthesis 대기열을 사전 프라임(prime).',
          '🚀 [모바일 사운드 출력 지연 시간 제로화]: 재생 버튼을 실제로 누르기 전 미리 오디오 하드웨어를 활성화함으로써 모바일 기기(삼성 갤럭시, iOS Safari 등)에서 발생하던 오디오 초기 지연 시간을 완벽히 제거.',
        ],
      },
    ],
  },
  {
    version: '3.50.0',
    date: '2026-10',
    isLatest: false,
    tagline: '단어장 및 문장 카드 전용 [🔊 발음듣기] 스피커 버튼 추가 & 즉시 재생 보강',
    highlights: [
      {
        category: '🔊 단어 및 문장 카드 전용 [🔊 발음듣기] 스피커 버튼 전면 배치',
        items: [
          '🎯 [원터치 발음 듣기 버튼]: 모든 단어장(VocabCard) 단어 타이틀 옆과 문장 카드(SentenceCard) 문장 타이틀 옆에 직관적인 [🔊 발음듣기] 버튼을 새롭게 추가하여, 카드를 누를 필요 없이 스피커 아이콘 터치 한 번으로 원어민 발음을 언제든 즉시 청취 가능.',
          '⚡ [즉시 발화 보장]: 스피커 버튼 클릭 시 기존 반복 루프 토글과 분리되어 `speechService.speakOnce()`를 통해 지연이나 멈춤 없이 곧바로 정확한 발음 재생.',
        ],
      },
    ],
  },
  {
    version: '3.49.0',
    date: '2026-10',
    isLatest: false,
    tagline: '삼성 갤럭시 스마트폰 소리 재생 불가 현상 완벽 해결 & 모바일 오디오 무중단 파이프라인 구축',
    highlights: [
      {
        category: '📱 삼성 갤럭시 폰 오디오 재생 불가 및 TTS 멈춤 완벽 해결',
        items: [
          '🛑 [삼성 TTS 큐 멈춤 & 데드락 자동 해제]: 삼성 인터넷 및 Chrome Android에서 SpeechSynthesis가 일시정지(paused) 상태로 고착되거나 cancel() 호출 시 speak()가 누락되는 안드로이드 고유 버그를 실시간 unfreeze 로직으로 해결.',
          '⏱️ [850ms 와치독 자동 회복 타이머]: 삼성 TTS 엔진이 음성 팩 누락 등으로 onstart/onend 이벤트 없이 무응답 정지(Silent Hang)할 경우, 850ms 내 감지하여 고음질 HTML5 오디오 스트림으로 자동 전환 재생.',
          '🔄 [스마트 음성 엔진 동적 매핑 (Samsung Voice Resolution)]: 타 기기에서 설정된 voiceURI가 갤럭시 폰에 없더라도 엉뚱한 한국어 엔진으로 단어가 씹히지 않도록 기기 내 최적의 Samsung English/Google English 음성을 자동 탐색 매핑.',
        ],
      },
      {
        category: '🔊 Web Audio 싱글톤 & 첫 터치 자동 잠금 해제 (Touch Auto-Unlock)',
        items: [
          '⚡ [모바일 오디오 컨텍스트 고갈 방지]: 리듬 게임 등에서 매 타격 시 새 AudioContext를 생성하여 안드로이드 하드웨어 컨텍스트 한도(최대 6개)를 초과해 소리가 꺼지던 문제를 전역 공유 싱글톤(getSharedAudioContext)으로 완벽 개편.',
          '🔓 [첫 화면 터치 시 백그라운드 오디오 잠금 해제]: 모바일 브라우저의 엄격한 Autoplay 오디오 제한 정책을 첫 사용자 터치 제스처 시 조용히 해제하여 연속 반복 듣기 및 게임 효과음 무제한 보장.',
          '🌐 [모바일 통신사 403 차단 방지 (no-referrer)]: 폴백 오디오 호출 시 referrerPolicy를 제거하여 모바일 LTE/5G 네트워크에서도 외부 TTS 스트림이 차단 없이 즉각 재생되도록 보강.',
          '🛠️ [사운드 설정 내 모바일 자가진단 & 원터치 강제 테스트]: 설정 모달에 갤럭시 볼륨 안내(미디어 볼륨 vs 벨소리) 및 1초 소리 테스트 버튼 탑재.',
        ],
      },
    ],
  },
  {
    version: '3.48.0',
    date: '2026-10',
    isLatest: false,
    tagline: '리듬 노트 게임 기준점 통과 단어 실시간 말하기(TTS) & 마이크 음성 판정(Voice Hit) 모드 탑재',
    highlights: [
      {
        category: '🎵 리듬 노트 기준점(HIT LINE) 단어 실시간 말하기(TTS)',
        items: [
          '🔊 [기준선 통과 실시간 원어민 발음]: 떨어지는 리듬 노트가 판정 기준선(HIT LINE 82%)에 도달하는 순간, 해당 단어의 원어민 발음을 비트에 맞춰 실시간으로 또렷하게 발화.',
          '✨ [기준점 통과 단어 시각적 네온 HUD]: 기준점을 통과 중인 단어가 상단 프롬프트 바 및 판정선 중앙에 펄스 애니메이션 배지와 함께 실시간 표시되어 시각과 청각을 동시 자극.',
          '🎛️ [기준선 발음 토글 스위치]: 헤더에 [기준선 말하기 ON/OFF] 버튼을 제공하여 음악/비트 모드와 어학 학습 모드를 취향에 따라 자유롭게 전환.',
        ],
      },
      {
        category: '🎙️ 마이크로 말해서 맞추는 음성 판정(Voice Hit) 모드',
        items: [
          '🗣️ [핸즈프리 스피킹 리듬 액션]: [말하기 판정] 모드를 켜면 Web Speech Recognition API가 활성화되어, 기준선에 도달하는 단어를 입으로 크게 외치기만 해도 건반 터치 없이 자동으로 PERFECT/GREAT 판정 처리.',
          '🏆 [스피킹 쉐도잉 & 게임 결합]: 눈으로 보고, 귀로 듣고, 입으로 외쳐서 터뜨리는 3차원 다감각 리듬 학습 실현.',
        ],
      },
    ],
  },
  {
    version: '3.47.0',
    date: '2026-10',
    isLatest: false,
    tagline: '카카오톡 인앱 브라우저 음성 합성 오류 완벽 해결 & HTML5 Audio 자동 폴백 시스템 구축',
    highlights: [
      {
        category: '🔊 카카오톡 및 모바일 인앱 브라우저 음성 재생(TTS) 무중단 지원',
        items: [
          '🛑 [블로킹 alert 팝업 완전 제거]: 카카오톡 인앱 웹뷰 등 SpeechSynthesis API가 제한된 환경에서 단어 카드를 터치할 때 뜨던 "이 브라우저는 음성 합성을 지원하지 않습니다" 경고창을 완전히 제거.',
          '🎵 [HTML5 Audio 음성 엔진 자동 폴백]: SpeechSynthesis가 지원되지 않거나 런타임 오류가 발생하는 환경에서도 구글 오픈 TTS 스트림을 통해 영어 단어와 한국어 뜻 음성이 끊김 없이 재생되도록 백업 오디오 파이프라인 탑재.',
          '💬 [카카오톡 인앱 브라우저 감지 & 1초 만에 Chrome/기본 브라우저 열기 안내]: 카카오톡 채팅창에서 링크를 열었을 때 마이크 발음 평가 및 원활한 학습을 위해 상단에 Chrome 또는 기본 브라우저로 전환할 수 있는 원터치 바로가기 배너 제공.',
        ],
      },
    ],
  },
  {
    version: '3.46.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'CI/CD 릴리스 자동화 파이프라인 안정화 & Electron 및 Android SDK 빌드 오류 완벽 수정',
    highlights: [
      {
        category: '💻 Electron 데스크톱 앱 CI 빌드 오류 해결 (GH_TOKEN & Implicit Publish)',
        items: [
          '🛑 [암시적 발행 방지 및 publish=never 기본값 설정]: GitHub Actions CI 환경 감지 시 electron-builder가 GH_TOKEN 없이 임의로 깃허브 발행을 시도하던 오류를 scripts/build-electron.js의 --publish=never 및 package.json의 publish: null 지정으로 완벽 차단.',
          '🔑 [GH_TOKEN 환경 변수 주입]: release.yml의 build-windows 작업에 GITHUB_TOKEN을 주입하여 권한 불일치 에러 원천 해결.',
          '📝 [패키지 메타데이터 보강]: package.json에 누락되어 있던 description 및 author 필드를 추가하여 빌드 경고 제거.',
        ],
      },
      {
        category: '📱 Android SDK cmdline-tools 패키지 오류 해결 (tools 패키지 폐기 대응)',
        items: [
          '🛠️ [deprecated tools 패키지 요청 제거]: setup-android@v3 액션이 구글 최신 Android SDK에서 삭제된 tools 패키지를 요청하여 sdkmanager가 exit code 1로 중단되던 현상을 packages: platform-tools 명시적 지정을 통해 완벽 해결.',
        ],
      },
    ],
  },
  {
    version: '3.45.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'GitHub Pages 정적 호스팅 완벽 연동 & 구글 플레이스토어 1,000원 상용화 아키텍처 구축',
    highlights: [
      {
        category: '🌐 GitHub Pages 정적 무중단 배포(Zero-Backend) 최적화',
        items: [
          '🚀 [백엔드 없는 정적 호스팅 완벽 지원]: GitHub Pages에서 실행될 때 서버(/api) 부재 시에도 오픈사전(FreeDictionaryAPI)과 내장 단어장으로 자동 폴백하여 끊김 없는 단어 검색 지원.',
          '🔑 [클라이언트 직접 Gemini API 검증]: 정적 웹앱 환경에서도 사용자의 개인 Gemini API 키(BYOK)를 구글 공식 엔드포인트와 직접 통신하여 실시간 검증.',
          '📄 [SPA 라우팅 및 지킬 방지 자동화]: build-web.js를 통해 404.html 및 .nojekyll 자동 생성 및 vite.config.ts base 상대경로(./) 완전 호환.',
        ],
      },
      {
        category: '📱 구글 플레이스토어 1,000원 판매(유료 앱) 상용화 준비',
        items: [
          '🔒 [공식 개인정보처리방침 웹페이지(privacy-policy.html) 배포]: 구글 플레이스토어 심사 필수 요건인 개인정보처리방침 URL을 GitHub Pages 정적 주소로 즉시 제출 가능하도록 구현.',
          '📘 [플레이스토어 출시 및 비즈니스 전략 가이드(PLAYSTORE_LAUNCH_GUIDE.md) 구축]: 15% 구글 수수료 정산 분석, 20명 14일 비공개 테스트 통과 팁, AAB 서명 빌드 절차 가이드라인 수립.',
        ],
      },
    ],
  },
  {
    version: '3.44.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'GitHub 저장소 핵심 파일 선별 관리 & .gitignore 전면 개편 및 푸시 스크립트 분리',
    highlights: [
      {
        category: '📦 GitHub 저장소 핵심 빌드 파일 선별 및 .gitignore 전면 개편',
        items: [
          '🎯 [실제 빌드 필수 파일 선별 관리]: 소스코드(src/), 백엔드(server.ts), 웹/앱 설정(package.json, tsconfig.json, capacitor.config.json), 공식 문서(docs/), 빌드 파이프라인(scripts/, electron/, native-src/) 등 빌드와 실행에 반드시 필요한 파일만 깃허브에 푸시되도록 전면 정비.',
          '🚫 [깃허브 푸시 스크립트 업로드 원천 제외]: github-sync.sh, github-sync.bat, scripts/github-sync.* 등 깃허브 동기화 전용 스크립트는 로컬 실행용으로만 보존하고 .gitignore에 추가하여 원격 저장소 업로드에서 완전 제외.',
          '🧹 [불필요 내부 아티팩트 및 임시 파일 격리]: .aistudio/, assets/.aistudio/, bun.lock, 빌드 산출물(dist/, dist_electron/, *.apk, *.exe)을 엄격하게 필터링하여 깨끗하고 가벼운 저장소 유지.'
        ],
      },
      {
        category: '⚡ 로컬 저장소 커밋 & 푸시 자동화 파이프라인 고도화',
        items: [
          '🔄 [이전 추적 제외 파일 자동 정리]: scripts/github-sync.sh 및 scripts/github-sync.bat 실행 시 이전에 인덱스에 포함되었던 푸시 스크립트와 내부 아티팩트를 로컬 파일 손상 없이 git rm --cached로 자동 언트래킹.',
          '🏷️ [동적 시맨틱 태깅 & 브랜치 동기화]: package.json 버전을 단일 소스로 인식하여 main 브랜치와 v3.44.0 릴리스 태그를 한 번에 안전하게 동기화.'
        ],
      },
    ],
  },
  {
    version: '3.43.0',
    date: '2026-10',
    isLatest: false,
    tagline: '전방위 풀스택 보안 강화(Full-Stack Security Hardening) & CSRF·DoS·인젝션 방어선 구축',
    highlights: [
      {
        category: '🛡️ 백엔드 API & Origin/CSRF 및 Rate Limiting 보안 강화',
        items: [
          '🌐 [비인가 교차 출처(Cross-Origin) API 요청 차단]: /api/* 엔드포인트에 Origin 및 Referer 검증 미들웨어를 신설하여 승인되지 않은 외부 출처에서의 백엔드 호출 및 CSRF 시도를 HTTP 403으로 완벽 차단.',
          '⏱️ [이중 티어 Rate Limiting & DoS 방어]: 일반 API는 분당 60회, 고비용 AI 생성(/api/ai/*)은 분당 20회로 엄격히 제한하고 Retry-After 헤더를 지원하여 서비스 거부 및 쿼터 남용 방어.',
          '🔒 [방어적 보안 응답 헤더 확장]: X-DNS-Prefetch-Control, Permissions-Policy, Cross-Origin-Opener-Policy, 그리고 안전한 iframe 미리보기를 위한 CSP frame-ancestors 정책을 적용하여 클릭재킹 및 장치 권한 탈취 방어.'
        ],
      },
      {
        category: '🧼 데이터 살균 정화 & 클라이언트 스토리지 보안',
        items: [
          '🧹 [프롬프트 인젝션 & XSS 텍스트 살균]: sanitizeInputText 함수를 강화하여 Null Byte, 악성 스크립트 태그, 이벤트 핸들러, 시스템 프롬프트 탈옥 구문을 사전 무력화.',
          '📦 [심층 객체 정화 & 프로토타입 오염 방지]: sanitizeDeepObject 함수를 도입하여 외부 JSON 백업 복원 시 __proto__, constructor, prototype을 원천 차단하고 중첩 깊이를 제한.',
          '🖼️ [이미지 업로드 보안]: 10MB 크기 제한을 적용하여 이미지 폭탄(DoS)을 방지하고, SVG 스크립트 벡터 살균 및 캔버스 정규화 변환을 통해 안전한 JPEG 데이터로만 보관.',
          '🔔 [비차단 온스크린 토스트 표준화]: window.alert() 호출을 제거하고 부드러운 온스크린 토스트 알림으로 데이터 백업/복원 상태를 사용자에게 안내.'
        ],
      },
    ],
  },
  {
    version: '3.42.0',
    date: '2026-10',
    isLatest: false,
    tagline: '문제-답-듣기 싱크 완벽 안정화 & 30분 연속 학습 휴식 케어 및 사진 등록 시스템 고도화',
    highlights: [
      {
        category: '🎯 문제·정답 및 듣기 싱크 무결성 강화',
        items: [
          '🔊 [퀴즈 및 학습 게임 오디오 동기화 보장]: QuizMode, FlashcardRecallGame, StudentWordGame 등에서 문제와 정답 선택지, 음성 합성(TTS) 재생 간의 인덱스 및 매핑 불일치 가능성을 원천 차단하여 듣기(Listening), 문제(Question), 정답(Answer)이 100% 일치하도록 검증.',
          '🔄 [정교한 의미 파싱 및 묵음/지연 방지]: getCleanKoreanMeaning 및 speechService의 비동기 음성 큐 관리를 최적화하여 빠른 반복 학습 시에도 오디오와 텍스트의 정합성 유지.'
        ],
      },
      {
        category: '📸 엄마·아빠 사진 등록 & 30분 연속 학습 휴식 케어',
        items: [
          '🛠️ [온디바이스 즉시 자동 영구 저장 및 1초 추천 캐릭터 등록]: 사진 업로드 시 지연 없이 로컬 스토리지에 즉시 영구 저장되며, 추천 부모님 캐릭터 3종 프리셋으로 1초 만에 게임 진입 가능.',
          '🌿 [30분 연속 학습 감지 5분 휴식 권장 알림]: 30분 이상 몰입 학습 시 SurpriseParentNagPopup을 활성화하여 다정하고 부드러운 톤으로 휴식을 권장하고 5분 힐링 타이머 연동.'
        ],
      },
    ],
  },
  {
    version: '3.41.0',
    date: '2026-10',
    isLatest: false,
    tagline: '엄마·아빠 사진 등록 시스템 전면 버그 해결 & 원터치 자동 영구 저장 및 1초 추천 부모님 캐릭터 등록 탑재',
    highlights: [
      {
        category: '📸 엄마·아빠 사진 등록 시스템 핵심 버그 완벽 해결',
        items: [
          '🛠️ [게임 진입 시 사진 미인식 및 링크 불통 결함 수정]: App.tsx에서 StudentWordGame 컴포넌트로 userProfile 및 onOpenProfileModal, onSaveProfile prop 누락 문제를 수정하여 사진 등록 후 즉시 모든 게임 잠금 해제.',
          '💾 [온디바이스 즉시 자동 영구 저장 (persistProfileWithPhotos)]: 사진을 선택/업로드하거나 추천 캐릭터를 고르는 즉시 장치 로컬 스토리지에 자동 저장되어, 별도 저장 버튼 없이 모달을 닫아도 100% 보존.',
          '🖼️ [초경량 고화질 이미지 처리 파이프라인 (parentPhotoUtils.ts)]: 확장자 누락(빈 MIME), HEIC/HEIF, 고용량 원본(10MB+) 업로드 시에도 저메모리 ObjectURL + 480px / 0.82 압축(25~45KB)으로 LocalStorage 쿼터 초과 원천 방지.',
          '👆 [표준 접근성 <label> & 드래그 앤 드롭]: 모바일 Safari 및 아이프레임에서도 사진 선택 창이 100% 정상 작동하도록 웹 표준 라벨 바인딩 및 Drag & Drop 완벽 지원.',
          '⚡ [추천 부모님 캐릭터 1초 등록 시스템]: 실제 사진이 없는 학습자를 위한 1초 자동 등록 버튼 및 엄마 3종(코믹·다정·지적) / 아빠 3종(코믹·인자·유쾌) 고품질 벡터 SVG 프리셋 완비.',
          '🎮 [학습 게임 차단 팝업 내 원스톱 다이렉트 등록]: 게임 플레이 차단 모달 내에서도 즉시 사진 업로드 또는 1초 추천 캐릭터 등록 후 바로 게임 시작 가능.'
        ],
      },
      {
        category: '☕ 연속 학습 30분 초과 케어 시스템 (부드러운 다정 컨셉)',
        items: [
          '🌿 [30분 연속 학습 감지 & 5분 휴식 권장 알림]: 30분 이상 쉬지 않고 몰입 학습 시 SurpriseParentNagPopup을 활성화하여 5분간의 꿀맛 같은 휴식을 부드럽고 다정하게 권장합니다.',
          '❤️ [부드러운 다정 전용 감성 대본 탑재]: "눈도 깜빡이고 기지개도 켜면서 딱 5분만 달콤하게 쉬었다 하자", "진짜 프로는 쉴 때도 멋지게 쉬는 법이란다" 등 장기 기억 정착과 뇌·안구 피로 회복을 돕는 엄마/아빠 힐링 보이스 제공.',
          '🎵 [다정 톤앤매너 BGM & 소프트 차임 연동]: WordLoopToneSynthEngine의 84 BPM F Major 첼레스타 오르골 BGM 및 소프트 차임이 연동되어 마음을 안정시키는 힐링 분위기 조성.',
          '⏱️ [5분 휴식 타이머 & 플로팅 힐링 배너]: 팝업 내 "지금 5분 휴식 시작" 버튼 원클릭 시 화면 하단에 5분 카운트다운 배너가 표시되며 휴식 완료 시 자동 재개 안내 제공.',
          '🧪 [프로필 모달 내 즉시 테스트 지원]: 설정 > 프로필 모달의 전면 잔소리 테스트 섹션에서 "엄마/아빠 다정 휴식 테스트" 버튼을 통해 언제든 즉시 시연 가능.'
        ],
      },
    ],
  },
  {
    version: '3.40.0',
    date: '2026-10',
    isLatest: false,
    tagline: '30분 연속 학습 초과 시 5분 휴식 권장 부드러운 다정 컨셉 알림 팝업 & 휴식 타이머 탑재',
    highlights: [
      {
        category: '☕ 연속 학습 30분 초과 케어 시스템 (부드러운 다정 컨셉)',
        items: [
          '🌿 [30분 연속 학습 감지 & 5분 휴식 권장 알림]: 30분 이상 쉬지 않고 몰입 학습 시 SurpriseParentNagPopup을 활성화하여 5분간의 꿀맛 같은 휴식을 부드럽고 다정하게 권장합니다.',
          '❤️ [부드러운 다정 전용 감성 대본 탑재]: "눈도 깜빡이고 기지개도 켜면서 딱 5분만 달콤하게 쉬었다 하자", "진짜 프로는 쉴 때도 멋지게 쉬는 법이란다" 등 장기 기억 정착과 뇌·안구 피로 회복을 돕는 엄마/아빠 힐링 보이스 제공.',
          '🎵 [다정 톤앤매너 BGM & 소프트 차임 연동]: WordLoopToneSynthEngine의 84 BPM F Major 첼레스타 오르골 BGM 및 소프트 차임이 연동되어 마음을 안정시키는 힐링 분위기 조성.',
          '⏱️ [5분 휴식 타이머 & 플로팅 힐링 배너]: 팝업 내 "지금 5분 휴식 시작" 버튼 원클릭 시 화면 하단에 5분 카운트다운 배너가 표시되며 휴식 완료 시 자동 재개 안내 제공.',
          '🧪 [프로필 모달 내 즉시 테스트 지원]: 설정 > 프로필 모달의 전면 잔소리 테스트 섹션에서 "엄마/아빠 다정 휴식 테스트" 버튼을 통해 언제든 즉시 시연 가능.'
        ],
      },
      {
        category: '🧬 신규 6번째 순수 창작 DLL (WordLoopToneSynthEngine.dll) 완비',
        items: [
          '🎵 [무손실 절차적 오디오 합성]: 대용량 MP3 파일 없이 순수 C++ AVX2 SIMD 및 4-보이스 폴리포닉 발진기로 15초 BGM 파형을 2.1ms 내에 초고속 절차적 합성 (JavaScript 대비 88.1배 가속).',
          '🎭 [3대 톤앤매너 전용 맞춤 음향]: 츤데레(138 BPM), 엄격(116 BPM), 다정(84 BPM) 실시간 지원.',
          '🌊 [32-밴드 FFT 스펙트럼 & 60fps 파형 연동]: 음향 주파수 대역을 32개로 실시간 분할하여 부모님 잔소리 팝업 중앙 HUD의 60fps 파형과 1:1 완벽 동기화.',
          '🛠️ [기존 5대 DLL 버그 감사 및 패치]: SRS Strict Weak Ordering 안정화, Morph Lemmatizer -ing 표제어 예외 사전, AudioEngine 6초 상한선 가드, FastDB 널종료 보장 완료.'
        ],
      }
    ],
  },
  {
    version: '3.39.0',
    date: '2026-10',
    isLatest: false,
    tagline: '신규 6번째 순수 창작 DLL (WordLoopToneSynthEngine) 탑재 & 감성 톤 맞춤 BGM 실시간 합성 파형 연동',
    highlights: [
      {
        category: '🧬 신규 6대 순수 창작 DLL: WordLoopToneSynthEngine.dll',
        items: [
          '🎵 [무손실 절차적 오디오 합성]: 대용량 MP3 파일 없이 순수 C++ AVX2 SIMD 및 4-보이스 폴리포닉(Sine, Triangle, Sawtooth, Pulse, Noise) 발진기로 15초 BGM 파형을 2.1ms 내에 초고속 절차적 합성 (JavaScript 대비 88.1배 가속).',
          '🎭 [3대 톤앤매너 전용 맞춤 음향]: 츤데레(138 BPM, C Major 스윙, 스타카토 베이스), 엄격(116 BPM, D Minor 서스펜스 단조 드론 & 심장박동 펄스), 다정(84 BPM, F Major 따뜻한 첼레스타 오르골 & 패드) 실시간 지원.',
          '🌊 [32-밴드 FFT 스펙트럼 & 60fps 파형 연동]: 음향 주파수 대역을 32개로 실시간 분할하여 부모님 잔소리 팝업 중앙 HUD의 60fps 파형과 1:1 완벽 동기화.',
          '🎛️ [BGM 컨트롤 탑재]: 잔소리 팝업 우측 상단 🎵 BGM 토글 버튼 및 톤 전환 시 부드러운 자동 실시간 재합성 지원.'
        ],
      },
      {
        category: '🛠️ 기존 5대 순수 창작 DLL 정밀 코드 점검(Audit) 및 결함 조치',
        items: [
          '⚡ [WordLoopSRSNeuralEngine.cpp 정렬 오류 수정]: std::sort 비교자에서 Strict Weak Ordering을 위반하던 abs(a - b) > 0.05f 결함을 완벽한 3중 다중 키 순서자로 수정하여 크래시 방지 및 정렬 안전성 100% 확보.',
          '🗣️ [WordLoopMorphEngine.cpp Lemmatizer 보정]: bring, string, spring, king, sing, wing, ring, thing 등 -ing로 끝나는 순수 기본형 단어가 어간으로 오축소되던 현상을 표제어 예외 사전으로 전면 개선.',
          '🎙️ [WordLoopAudioEngine.cpp 메모리 고갈 방어]: 긴 오디오 유입 시 DTW 행렬 폭증을 차단하는 최대 600 프레임(6초) 상한선 가드 및 NaN/Inf 안전 검증 추가.',
          '🗄️ [WordLoopFastDB.cpp 버퍼 안전성 강화]: 버퍼 초과 시 널종료 보장 및 교육부 고등/수능 핵심 어휘 5종 추가 내장.'
        ],
      },
      {
        category: '📚 순수 창작 DLL 기술 문서 & 인앱 명세서 완비',
        items: [
          '📖 [NATIVE_DLL_ARCHITECTURE.md 전면 개편]: 6대 DLL 아키텍처 다이어그램, ADSR 및 주파수 수식, C-ABI 헤더 명세, 벤치마크 및 11개 감사 항목 상세 기술.',
          '📱 [인앱 NativeDllDocsModal 7대 탭 동기화]: 앱 내에서도 6대 DLL과 신규 ToneSynth 및 감사 리포트를 실시간 확인 가능.'
        ],
      }
    ],
  },
  {
    version: '3.38.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'AI 엄빠 잔소리 대본 커스터마이징 & 개인 API Key 탑재',
    highlights: [
      {
        category: '🤖 AI 상황별 부모님 잔소리 대본 자동 구축',
        items: [
          '📝 [상황별 대본 커스터마이징]: 원하는 컨셉(경상도 사투리 등)을 지정하면 🎬 학습시작, 🎉 완료, 🚫 미루기 상황에 맞추어 Gemini AI가 상황별 대본 자동 구축.',
          '🔑 [개인 API Key 및 서버 Key 연동]: 개인 Gemini API Key를 선택적으로 입력할 수 있으며, 공백 시 서버 기본 Key로 즉각 안전하게 동작합니다.',
          '💾 [기기 로컬 세밀 편집]: 자동 구축된 대본은 직접 편집기를 통해 수정 및 복원할 수 있으며, 로컬 스토리지에 무손실 저장됩니다.'
        ],
      },
      {
        category: '✨ 실시간 팝업 연동 및 뱃지 부착',
        items: [
          '🛡️ [AI 커스텀 뱃지]: 사용자의 톤앤매너에 맞게 재생될 때 화면 중앙 HUD에 "✨ AI 커스텀 대본" 아우라 뱃지가 동시 연출됩니다.'
        ],
      }
    ],
  },
  {
    version: '3.37.0',
    date: '2026-10',
    isLatest: false,
    tagline: '엄마·아빠 잔소리 3가지 톤앤매너 프리셋(츤데레, 엄격, 다정) & 실시간 오디오 파형 반응',
    highlights: [
      {
        category: '🎭 엄마·아빠 잔소리 3가지 톤앤매너 프리셋',
        items: [
          '😏 [츤데레]: 무심한 척 챙겨주는 매력적인 잔소리 ("오늘 20개 외우다니... 오다가 사온 간식이나 먹어!")',
          '⚡ [엄격]: 단호한 스파르타식 학습 독려 ("오늘 목표 20개 중 5개라니! 나태함은 용납 못 한다!")',
          '❤️ [다정]: 따뜻하게 보듬어주는 힐링 응원 ("오늘 조금 피곤했구나! 5개나 외운 것도 너무 자랑스러워!")',
          '🎛️ [HUD 톤 즉시 전환]: 전면 잔소리 팝업 하단에서 3가지 톤을 실시간으로 바꾸며 음성 감상 가능',
        ],
      },
      {
        category: '🌊 화면 중앙 실시간 오디오 파형 (60fps Waveform HUD)',
        items: [
          '🎙️ [28채널 오디오 파형 HUD]: 음성 재생 시 엄마/아빠 사진 중앙에 60fps 오디오 스펙트럼 수치가 실시간 동적 반응',
          '🎮 [게임 시작 엄빠 사진 필수 검증]: 게임 플레이 시작 시 엄마/아빠 사진 미등록 시 필수 안내 모달 팝업',
        ],
      },
    ],
  },
  {
    version: '3.36.0',
    date: '2026-10',
    isLatest: false,
    tagline: '실시간 학습 성취도 수치(암기 단어 수, 달성률, 스트릭) 결합 맞춤 잔소리 TTS 발화 확장',
    highlights: [
      {
        category: '🗣️ 학습자 실시간 성취 수치 결합 구체적 잔소리 TTS',
        items: [
          '📊 [실시간 성취 수치 동적 결합]: 학습자 이름, 하루 목표 단어 수, 오늘 암기 단어 수, 남은 취약 단어 수, 연속 스트릭 수치를 대화에 실시간 적용.',
          '👩‍🦱 [엄마의 구체적 현실 잔소리]: "오늘 목표 20개 중 5개밖에 안 외우고 쉬는 거니?" 등 구체적 지표 기반 독려.',
          '👨‍🦰 [아빠의 폭풍 칭찬 및 보상]: "오늘 하루 목표 올클리어하고 무려 20개 단어를 완전 암기했구나! 이번 주말 치킨 쏜다!"',
          '💡 [파형 HUD 실시간 성취 배지]: 오디오 파형 HUD 하단에 암기 수치 및 달성률 요약 배지 탑재.',
        ],
      },
    ],
  },
  {
    version: '3.35.0',
    date: '2026-10',
    isLatest: true,
    tagline: '잔소리 출현 시 화면 중앙 실시간 60fps 오디오 파형(Waveform HUD) 시각 효과 탑재',
    highlights: [
      {
        category: '🎙️ 화면 중앙 실시간 오디오 파형(Waveform HUD) 시각 효과',
        items: [
          '🌊 [28채널 60fps 실시간 스펙트럼 파형]: 엄마/아빠 목소리 발화 시 화면 중앙 포트레이트 하단에 28개의 다이내믹 바운싱 오디오 파형 HUD 표시.',
          '✨ [캐릭터별 맞춤형 네온 아우라]: 엄마(레드/로즈 네온 화염) & 아빠(황금/에메랄드 아우라) 테마별 고유 스펙트럼 컬러 및 링 쇼크웨이브 연출.',
          '⚡ [44.1kHz Live DSP 모니터링]: 실시간 라이브 발화 상태 표시 및 하단 이퀄라이저 바 완전 동기화.',
        ],
      },
    ],
  },
  {
    version: '3.34.0',
    date: '2026-10',
    isLatest: true,
    tagline: '학습 게임 시작 전 엄마 & 아빠 사진 필수 등록 시스템 적용',
    highlights: [
      {
        category: '📸 게임 시작시 엄마·아빠 사진 등록 필수',
        items: [
          '🔒 [게임 시작 차단 & 필수 안내]: 14종 영단어/문장 학습 게임 플레이 시작 전 엄마 사진 및 아빠 사진 등록 여부를 자동 검증하여 미등록 시 진입을 차단하는 필수 모달 적용.',
          '👩‍🦱👨‍🦰 [실시간 등록 상태 안내]: 엄마 사진/아빠 사진 등록 여부(✅ 등록됨 / ❌ 미등록)를 직관적인 상태 카드로 시각화.',
          '🚀 [원스톱 사진 등록 바로가기]: 안내 모달에서 원터치로 프로필 사진 설정 화면으로 이동하여 즉시 업로드 가능하도록 개선.',
        ],
      },
    ],
  },
  {
    version: '3.33.0',
    date: '2026-10',
    isLatest: true,
    tagline: '엄마·아빠 잔소리 사용자 선택 모달 및 대시보드 화면 표시 전면 정리',
    highlights: [
      {
        category: '🧹 잔소리 선택 모달 및 화면 표시 정리',
        items: [
          '🚫 [대시보드 수동 버튼 & 배너 제거]: 메인 런처 상단의 퀵 액션 버튼 및 대시보드 중앙 잔소리 배너를 제거하여 화면을 한층 깔끔하고 직관적으로 개편.',
          '🗑️ [사용자 선택 모달 제거]: 불필요한 캐릭터 선택형 잔소리 모달을 완전 제거하여 사용자 조작 복잡도를 해소.',
          '⚡ [완전 자동 서프라이즈 시스템 유지]: 학습 성취도(저조/달성)에 따라 화면 전면 가득(Full-Screen) 깜짝 등장하는 음성 전용 서프라이즈 시스템은 그대로 유지.',
          '📊 [통계 대시보드 정리]: 통계 화면 상단의 수동 잔소리 트리거 버튼을 정리하여 핵심 학습 지표에 집중할 수 있도록 개선.',
        ],
      },
    ],
  },
  {
    version: '3.32.0',
    date: '2026-10',
    tagline: '엄마·아빠 실제 사진 등록 & 텍스트 없는 전면 가득 실감 음성 잔소리 + 애니메이션',
    highlights: [
      {
        category: '📸 실제 사진 등록 & 전면 가득 음성 전용 잔소리',
        items: [
          '🖼️ [실제 엄마·아빠 사진 등록]: 설정 모달에서 내 앨범 속 실제 엄마와 아빠 사진을 등록하면 자동 압축되어 온디바이스에 안전하게 저장 (미등록 시 코믹 SVG 기본 제공).',
          '📱 [전면 가득 Full-Screen 출현]: 잔소리 발동 시 화면 전체를 가득 채우는 전면 포트레이트 뷰로 전환되어 강렬한 몰입감 제공.',
          '🎙️ [텍스트 없는 순수 음성 모드]: 자막이나 대화 상자 없이 100% 실감 나는 한국어 육성 TTS 음성만으로 잔소리와 칭찬 전달.',
          '✨ [말하는 사진 애니메이션]: 음성 발화와 연동된 입모양/고개 흔들림(Wobble) 애니메이션 및 분노 번개/황금 축하 파티클 효과 적용.',
          '🧪 [설정 내 원터치 미리보기]: 프로필 설정에서 등록된 사진으로 엄마/아빠 전면 잔소리를 즉시 테스트 가능.',
        ],
      },
    ],
  },
  {
    version: '3.31.0',
    date: '2026-10',
    tagline: '깜짝 툭 튀어나오는 엄빠 잔소리 & 학습 성취도(저조/우수) 기반 자동 독려 팝업 시스템',
    highlights: [
      {
        category: '💥 깜짝 툭 튀어나오는 엄빠 잔소리 & 상황별 자동 독려',
        items: [
          '🚫 [수동 캐릭터 설정 제거 & 지능형 자동화]: 사용자 설정에서 임의로 캐릭터를 고르는 대신 학습 성취도에 따라 엄마와 아빠가 상황에 맞춰 스마트하게 자동 출몰.',
          '👩‍🦱 [성취 저조 시 엄마의 등짝 스매싱]: 목표 미달성, 퀴즈 점수 부진 시 엄마가 "어휴 아직도 단어 안 외우고 뭐하니?!" 현실 구어체로 툭 튀어나와 즉시 공부 복귀 독려.',
          '👨‍🦰 [성취 우수 시 아빠의 폭풍 칭찬]: 일일 목표 올클리어, 퀴즈 고득점, 스트릭 달성 시 아빠가 "역시 내 자식이다! 주말에 치킨 쏜다!" 유쾌한 보상과 응원 선사.',
          '🔊 [카툰 스프링 팝업 & Web Audio 사운드]: 화면 중앙으로 툭 튀어나오는 만화풍 바운스 애니메이션과 입체 효과음, 캐릭터별 전용 피치/속도 TTS 자동 재생.',
          '🕹️ [대시보드 원터치 시뮬레이션]: 홈 화면에서 "성취 저조 독려(엄마)"와 "성취 우수 칭찬(아빠)"을 언제든 클릭하여 실시간 테스트 가능.',
        ],
      },
    ],
  },
  {
    version: '3.30.0',
    date: '2026-10',
    tagline: '홈 화면 대시보드 "오늘의 잔소리 확인하기" 원터치 팝업 & 진척도 기반 실시간 무작위 잔소리 모달',
    highlights: [
      {
        category: '📢 홈 화면 잔소리 원터치 확인 & 화면 중앙 팝업 모달',
        items: [
          '🏠 [홈 대시보드 퀵 액션 & 인터랙티브 배너]: 메인 런처 상단 히어로 영역 및 전용 배너 스트립에 "오늘의 잔소리 확인하기" 버튼 배치로 즉각적인 접근성 확보.',
          '🎯 [화면 중앙 팝업 모달 시스템]: 배경 블러 처리된 고정 오버레이와 키보드 ESC 키 지원으로 언제 어디서나 깔끔하게 열고 닫히는 잔소리 팝업 환경 제공.',
          '🎲 [학습 진척도 기반 무작위 잔소리 생성]: 목표 완료율, 잔여 목표, 취약 단어 개수 및 현재 시간대에 반응하는 맞춤형 잔소리 자동 추첨.',
          '🗣️ [선택된 캐릭터 TTS 음성 자동 연동]: 설정된 캐릭터(엄마/아빠/합동)의 전용 구어체와 음성 톤으로 실감 나는 잔소리 즉각 청취.',
          '⚡ [잔소리 탈출 학습 연계]: 팝업에서 "잔소리 탈출! 1분 단어 외우기" 클릭 시 즉시 3,000 보카 학습 모드로 원활하게 전환.',
        ],
      },
    ],
  },
  {
    version: '3.29.0',
    date: '2026-10',
    tagline: '설정에서 전담 잔소리 캐릭터(엄마/아빠/합동) 선택 & 캐릭터별 리얼 구어체 말투/문구 세트 확장',
    highlights: [
      {
        category: '👩‍🦱👨‍🦰 잔소리 캐릭터 커스터마이징 & 캐릭터별 구어체 문구 세트',
        items: [
          '⚙️ [프로필 설정 내 전담 코치 선택]: 사용자 프로필 설정 및 온보딩 화면에서 "엄마 모드 (등짝 스매싱)", "아빠 모드 (라떼는 사전/인생훈화)", "엄빠 합동 (2인조 협공)" 중 선택 및 실시간 양방향 동기화.',
          '👩‍🦱 [엄마 전용 직설 구어체]: "폰 볼 땐 눈이 반짝거리더니 단어장만 켜면 하품하니?!", "냉장고 문 그만 열고 단어장 열어라!", "옆집 순이는 원어민 발음 100번씩 따라 한다더라!" 등 현실 엄마 구어체 완비.',
          '👨‍🦰 [아빠 전용 훈화 & 내기 구어체]: "아빠 학창 시절엔 영한사전 씹어먹으면서 외웠어!", "공부는 엉덩이로 하는 거다!", "오늘 취약 단어 다 외우면 치킨 쏜다! 승부다!" 등 직장인 아빠 구어체 완비.',
          '🎙️ [캐릭터별 맞춤 TTS 피치 & 속도]: 엄마는 활기차고 높은 피치(1.15), 아빠는 묵직한 중저음 피치(0.85)로 생생한 캐릭터 몰입감 제공.',
          '💾 [로컬 스토리지 & JSON 파일 보존]: 프로필 내보내기/가져오기 시 nagCharacter 설정값 영구 보존.',
        ],
      },
    ],
  },
  {
    version: '3.28.0',
    date: '2026-10',
    tagline: '코믹한 엄마·아빠 캐릭터로 사용자에게 사랑의 등짝 잔소리를 쏟아붓는 "Comical Parent Nag Coach" 탑재',
    highlights: [
      {
        category: '👩‍🦱👨‍🦰 코믹 엄빠의 사랑의 잔소리 코치 (Comical Parent Nag Coach)',
        items: [
          '🗣️ [엄마 vs 아빠 vs 합동 3대 캐릭터 모드]: 파마머리 엄마(영숙 여사 / 등짝 스매싱 퀸)와 러닝셔츠 아빠(철수 부장 / 라떼는 영한사전 무용담) 및 더블 협공 잔소리 콤보 완비.',
          '🎙️ [한국어 TTS 생생한 음성 재생]: "폰 볼 땐 눈이 반짝반짝하더니 단어장만 켜면 졸리니?!" 등 실제 한국어 음성 읽어주기 및 귀 막기(음성 중지) 버튼 지원.',
          '🚨 [실시간 학습 연동 & 등짝 스매싱 게이지]: 오늘 미완료 목표 수, 미암기 취약 단어, 시간대(심야/낮)에 따라 실시간 맞춤 잔소리 생성 및 게이지(0~100%) 상승.',
          '🎉 [목표 100% 올클리어 시 폭풍 칭찬 & 가상 용돈]: 모든 목표 완수 시 엄마 아빠가 눈물 글썽이며 갈비찜 예약 및 치킨 쿠폰을 쏘는 감동 칭찬 모드 전환.',
          '⚡ [잔소리 탈출 1분 공부 버튼]: 상단 네비게이션 더보기 메뉴 및 대시보드 배너에서 원클릭 팝업 실행 및 즉시 1분 복습 탈출 기능 연동.',
        ],
      },
    ],
  },
  {
    version: '3.27.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 마일스톤 달성 축하 스케일업 인터랙션을 갖춘 "Mastery Growth" 바 탑재',
    highlights: [
      {
        category: '🌟 StatsDashboard: 마스터 레벨 성장 바 (Mastery Growth Bar)',
        items: [
          '✨ [마일스톤 달성 시 서브틀 스케일업(Scale-Up) 애니메이션]: 사용자가 새로운 마스터 레벨 마일스톤(10, 50, 100, 250, 500, 1,000, 2,000, 3,210단어)에 도달할 때마다 카드와 프로그레스 바가 섬세하게 확대(scale-102 & ring glow)되는 세련된 축하 모션 발동.',
          '🏆 [8대 마일스톤 체크포인트 핀]: 0단어부터 3,210 전 단어까지 단계별 핀 마커 및 호버 시 상세 티어(스타터➔브론즈➔실버➔골드➔플래티넘➔다이아➔마스터➔레전드) 안내.',
          '🔄 [마일스톤 모션 테스트 & 축하 콜아웃]: 상단 "마일스톤 모션 테스트" 버튼 및 핀 클릭 시 축하 텍스트와 달성 리워드 모션 즉시 리플레이 가능.',
          '🎯 [다음 마일스톤 목표 카운트다운]: 현재 완벽 암기 단어 수와 다음 마일스톤까지 필요한 잔여 단어 수(D-Word) 및 구간 진행률(%) 실시간 계산.',
        ],
      },
    ],
  },
  {
    version: '3.26.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 "어휘 암기 단계 분포(Vocabulary Mastery Distribution)" Recharts 바 차트 탑재',
    highlights: [
      {
        category: '📊 StatsDashboard: 어휘 암기 단계 분포 바 차트 (Vocabulary Mastery Distribution)',
        items: [
          '📈 [마스터 레벨 0, 1, 2 정밀 집계]: 전체 보유 어휘 중 0단계(미암기), 1단계(학습중), 2단계(완벽암기) 단어 수와 비율을 Recharts 바 차트로 시각화.',
          '🏆 [라이브러리 완전 학습률(Fully Learned Ratio) 게이지]: 전체 라이브러리 중 완벽 암기(2단계) 완료 비율(%)과 100% 누적 스택 비례 바로 즉각적인 학습 성취도 확인.',
          '🔲 [수직/수평 2-Way 바 차트 뷰]: 직관적인 수직 막대 차트와 가로형 수평 비교 차트 전환 스위치 제공.',
          '💡 [단계별 3대 하이라이트 진단 카드]: 0단계(기초 노출 권장), 1단계(쉐도잉·퀴즈 복습 진행중), 2단계(영구 기억 안착)별 단어 수와 상세 학습 가이드 제시.',
          '🎯 [미완성 단어 맞춤 훈련 바로가기]: 차트 상단에서 원클릭으로 미암기·학습중 단어 복습 퀴즈 즉시 시작 지원.',
        ],
      },
    ],
  },
  {
    version: '3.25.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 "취약 어휘 완전 정복 예상 시간(Predicted Mastery Time)" 위젯 탑재',
    highlights: [
      {
        category: '⏱️ StatsDashboard: 취약 어휘 완전 정복 시간 예측 위젯 (Predicted Mastery Time)',
        items: [
          '🎯 [취약 어휘 정밀 타겟팅]: 미암기(Level 0) 및 학습중(Level 1) 취약 어휘를 실시간 집계하여 전체 어휘 대비 취약/마스터 비율 시각화.',
          '📈 [최근 7일 일일 반복 속도 연동]: 사용자의 최근 7일간 실측 일평균 음성 반복 횟수(Daily Repeat Rate)를 바탕으로 완전 정복 D-Day 및 예상 달성 일자 정밀 산출.',
          '🧠 [간격 반복 SRS 과학적 모델]: 0단계 단어당 평균 4회, 1단계 단어당 평균 2회의 분산 반복 계수를 적용한 총 필요 반복량 및 일일 권장 집중 시간 제시.',
          '🎛️ [학습 가속 페이싱 시뮬레이터]: 슬라이더와 3대 프리셋(현재 페이스 / ⚡ 가속 +15회 / 🔥 스파르타 50회)을 통해 일일 학습량 조절 시 단축 일수(예: 5일 조기 달성) 실시간 시뮬레이션.',
          '📅 [단계별 3단계 로드맵 타임라인]: 1차 기초 습득 ➔ 간격 쉐도잉 ➔ 영구 기억 완벽 마스터 단계별 기간 로드맵 안내 및 취약 어휘 맞춤 복습 퀴즈 즉시 시작 바로가기 연동.',
        ],
      },
    ],
  },
  {
    version: '3.24.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 Recharts 추이 차트 내 "1000 Repeats Milestone" 마커 어노테이션 탑재',
    highlights: [
      {
        category: '⭐ StatsDashboard: 1000 Repeats 마일스톤 마커 어노테이션 (Recharts ReferenceDot)',
        items: [
          '📍 [1000 Repeats 달성 지점 시각적 마커]: 주간 총 반복 학습 추이 차트 상에서 사용자가 1,000회 반복 청취 마일스톤에 도달한 정확한 일자와 누적 좌표에 골드 핀 어노테이션(ReferenceDot & Flag) 표기.',
          '🔄 [노력-업적 상관관계(Correlation) 시각화]: 매일 꾸준히 쌓아 올린 일일 반복 쉐도잉 노력이 우상향 곡선을 거쳐 어떻게 기념비적 업적으로 결실을 맺었는지 명확히 확인 가능.',
          '💬 [마일스톤 툴팁 하이라이트]: 차트 호버 시 "⭐ [1000 Repeats Milestone] 돌파 지점!" 골드 배지 콜아웃 및 누적 성취 상세 정보 제공.',
          '🔲 [마커 토글 & 3단 뷰 연동]: 콤보/누적/일일 3가지 뷰 모드 전체에서 마커 ON/OFF 스위치 및 달성일 수직 기준선 완벽 연동.',
        ],
      },
    ],
  },
  {
    version: '3.23.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 시각적 마일스톤 업적 배지 시스템(Visual Milestone Badge System) 탑재',
    highlights: [
      {
        category: '🏆 StatsDashboard: 시각적 마일스톤 업적 배지 시스템 (Milestone Badge System)',
        items: [
          '🔥 [10 Day Streak Master & 연속 실천 배지]: 3일 스타터, 7일 브론즈, "10 Day Streak Master", 21일 골드 습관화, 30일 레전드 등 연속 달성일수에 따른 실시간 티어별 배지 해금.',
          '🎧 [1000 Repeats Milestone & 반복 청취 배지]: 50회, 200회, 500회 무한 루퍼, "1000 Repeats Milestone", 3,000회 마스터 리스너 등 누적 음성 청취량에 따른 빛나는 메달 수여.',
          '📚 [어휘 & 목표 완수 마일스톤]: 50단어, 500단어, 1,000단어 교육과정 돌파, 3,210 전 단어 그랜드 마스터 및 퍼펙트 데이 올클리어 배지 지원.',
          '🔍 [인터랙티브 스포트라이트 카드 & 카테고리 필터]: 전체/스트릭/반복/어휘/목표 카테고리별 정렬, 획득한 배지만 보기 토글, 배지 클릭 시 상세 달성 요건 및 실시간 진척률 팝업 제공.',
        ],
      },
    ],
  },
  {
    version: '3.22.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 "일일 목표 요약(Daily Goal Summary)" 서머리 카드 및 상세 현황 섹션 탑재',
    highlights: [
      {
        category: '🎯 StatsDashboard: 일일 목표 요약 (Daily Goal Summary Card)',
        items: [
          '📊 [총 설정 목표 vs 오늘 완료 목표 실시간 비교]: 오늘 설정된 전체 목표 수(Total Goals Set) 대비 완료된 목표 수(Goals Completed Today)를 상단 핵심 서머리 카드에 직관적으로 표기.',
          '📈 [목표 달성률 & 다이내믹 프로그레스 바]: 설정 목표와 완료 목표 비율에 따라 실시간 퍼센티지 및 그라디언트 진척도 바 제공.',
          '📋 [개별 목표 진행 상황 필 리스트]: 학습, 독서, 운동 등 개별 등록 목표의 실시간 카운트/목표치 및 완료 여부(달성 완료 ✅ / 진행 중 ⏳) 상세 카드 그리드 제공.',
          '⚡ [원스크린 5대 KPI 그리드 동기화]: Daily Goal Summary, 총 반복 청취, 최고 연속 실천, 오늘 달성률, 보유 단어 수 5대 핵심 지표 완벽 정돈.',
        ],
      },
    ],
  },
  {
    version: '3.21.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 "주간 학습 기여도 히트맵(Weekly Contribution Heatmap)" 그리드 탑재',
    highlights: [
      {
        category: '🟩 StatsDashboard: 주간 학습 기여도 히트맵 (Weekly Contribution Heatmap)',
        items: [
          '🧱 [4주간 요일별(월~일) 매트릭스 그리드]: 최근 4주간(28일)의 학습량을 요일(행)과 주차(열)로 정돈된 에메랄드 잔디 그리드로 시각화하여 학습 몰입도(Study Intensity)를 직관적으로 파악.',
          '📊 [요일별 평균 학습 강도 패턴]: 월요일부터 일요일까지 요일별 평균 반복 청취 횟수와 목표 달성률을 수직 막대 차트로 비교하여 최고 몰입 요일(Peak Day) 도출.',
          '📈 [4주 실천 일관성(Consistency Score)]: 빈칸(0회) 없는 균일한 실천율을 바탕으로 주간 일관성 점수(%)와 평일 대 주말 학습 비중 자동 연산.',
          '🔍 [인터랙티브 타일 클릭 & 실시간 카드]: 날짜별 타일 호버 및 클릭 시 당일의 총 반복 횟수, 완료된 목표 개수, 강도 레벨(0~4단계)을 실시간 카드로 상세 확인.',
        ],
      },
    ],
  },
  {
    version: '3.20.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 "일일 목표 연속 달성(Daily Goal Completion Streak)" 전용 인디케이터 탑재',
    highlights: [
      {
        category: '🔥 StatsDashboard: 일일 목표 연속 달성 스트릭 (Streak Indicator)',
        items: [
          '⚡ [연속 달성일수(Streak) 정밀 실시간 집계]: 사용자가 매일 자기계발 및 학습 목표를 하루도 빠짐없이 연속으로 달성한 일수(Current Streak) 및 역대 최고 기록(Best Streak)을 한눈에 하이라이트.',
          '📅 [최근 7일 목표 달성 타임라인]: 요일별 목표 완수 현황(완수 개수, 진행 중, 불꽃 애니메이션)을 카드 매트릭스로 시각화하여 습관 연속성을 한눈에 파악.',
          '🏆 [6단계 습관화 마일스톤 & 프로그레스]: 3일 스타터 ➔ 7일 브론즈 ➔ 14일 실버 ➔ 21일 골드(뇌과학 각인) ➔ 30일 플래티넘 ➔ 60일 레전드 단계별 목표 바 및 진척도(%) 제공.',
          '💡 [스마트 동기부여 피드백]: 오늘 목표 완수 여부에 따라 실시간 연장 축하 및 다음 마일스톤까지 남은 일수 안내 메시지 자동 표시.',
        ],
      },
    ],
  },
  {
    version: '3.19.0',
    date: '2026-10',
    isLatest: false,
    tagline: '학습 성과 대시보드 내 "주간 총 반복 학습(Total Repeats) 향상도 추이" Recharts 시각화 차트 탑재',
    highlights: [
      {
        category: '📊 StatsDashboard: 주간 총 반복(Total Repeats) 성장 추이 차트 (Recharts v3)',
        items: [
          '📈 [최근 7일 Total Repeats 시각화]: 최근 7일간의 음성 및 단어 반복 청취 누적 성장 곡선(Cumulative Total Repeats) 및 일별 학습량(Daily Repeats)을 선명하게 시각화.',
          '🚀 [7일간 향상도(Improvement Rate) 자동 산출]: 주 초반 3일 기준선(Baseline) 대비 최근 3일간의 실천율 변화를 계산하여 % 향상률 및 성장 가속 뱃지 자동 표기.',
          '🔀 [3단 멀티 뷰 모드 스위치]: 종합 추세(콤보 차트: 바 + 누적 면적곡선 + 일일 추세선), 누적 총 반복(면적 곡선), 일일 반복량(바 차트 + 7일 평균 점선) 선택 지원.',
          '⚡ [인터랙티브 툴팁 & 달성 등급]: 일별 날짜/요일, 전일 대비 증감(▲/▼), 마스터 루프(15회+)·집중 쉐도잉(8회+) 성취 등급 배지 툴팁 제공.',
          '🔄 [실시간 상태 동기화]: 오디오 플레이어 음성 무한 반복 쉐도잉 시 당일 반복량 및 누적 카운트가 차트에 실시간 즉시 반영.',
        ],
      },
    ],
  },
  {
    version: '3.18.0',
    date: '2026-10',
    isLatest: false,
    tagline: '신규 "플래시카드 리콜" 4지선다 미니게임 탑재 및 암기 등급 실시간 승급 연동',
    highlights: [
      {
        category: '📇 신규 게이미피케이션: 플래시카드 리콜 (Flashcard Recall)',
        items: [
          '🎯 [4지선다 실시간 의미 리콜]: 제시된 영단어의 정확한 한국어 뜻을 4지선다에서 골라 맞추는 스피디한 플래시카드 학습 모드.',
          '🌟 [3단계 암기 등급 실시간 승급]: 0단계(미암기) ➔ 1단계(학습중) ➔ 2단계(완벽암기) 정답 시 즉각 승급 피드백(+1 레벨업!).',
          '🔥 [콤보 연승 & 보너스 점수]: 연속 정답 시 콤보 배수 적용 및 라운드(15장) 상세 복습/오답 리포트 제공.',
          '⌨️ [단축키 & 자동 발음]: 키보드 1~4번 선택, 스페이스바/S 발음 재생 및 자동 TTS 온오프 기능 지원.',
        ],
      },
      {
        category: '🎮 14종 게이미피케이션 체계 전면 동기화',
        items: [
          '🕹️ [StudentWordGame.tsx]: 단어 게임 9종 + 문장 게임 5종 = 총 14종 게임 카탈로그 구축.',
          '🎲 [랜덤 추첨 & 대시보드 동기화]: 메인 런처, 상단 칩/툴팁, 퀵 액션 위젯, 일일 3분 퀘스트 풀 연동.',
        ],
      },
    ],
  },
  {
    version: '3.17.0',
    date: '2026-10',
    isLatest: false,
    tagline: '5대 순수 창작 DLL 체계 완성 (SRSNeural & MorphEngine 신규 개발) 및 7대 결함 전면 감사·개선 완료',
    highlights: [
      {
        category: '🧠 신규 순수 창작 DLL 2종: WordLoopSRSNeuralEngine & WordLoopMorphEngine',
        items: [
          '📈 [FSRS v4.5 인지과학 망각곡선]: 기억 회상 확률 R(t, S) 및 발음 정확도 가중치를 반영한 차기 최적 복습 주기 실시간 0.01ms 내 계산.',
          '🎯 [취약 어휘(0~1단계) Min-Heap 정렬]: 3,210단어 중 망각 임박 어휘를 C++ 우선순위 힙으로 O(k log N) 즉각 추출.',
          '🔍 [2행 슬라이딩 Levenshtein 퍼지 검색]: 2차원 배열 할당 없는 롤링 버퍼 기반 초고속 오타 교정 및 유사 단어 추천(0.02ms).',
          '🗣️ [WordLoopMorphEngine.dll]: 오프라인 G2P IPA 음소 전사(/kəˈrɪk.jə.ləm/), Sonority 음절 분해, 주강세(ˈ)/차강세(ˌ) 검출 및 표제어(Lemma) 0.003ms 고속 복원.',
        ],
      },
      {
        category: '🛠️ 기존 순수 창작 DLL 정밀 코드 감사(Audit) 및 7대 결함 리팩토링',
        items: [
          '⚡ [WordLoopAudioEngine.dll]: DTW 2차원 중첩 vector의 잦은 힙 할당을 1D 연속 평탄화 버퍼로 개편하여 L1/L2 캐시 적중률 95% 달성.',
          '📐 [Slope-Centered Sakoe-Chiba Band 제한]: 음성 길이 비율 기울기(M/N) 중심 밴드 적용으로 계산량 65% 절감 및 양 끝점 도달 정렬 보장.',
          '⏱️ [발음 오차 동적 역추적(Backtracking)]: 고정 수치(250ms/600ms) 대신 DTW 최대 오차 프레임을 역추적하여 실제 틀린 음절 밀리초를 정밀 산출.',
          '🗄️ [WordLoopFastDB.dll]: 실제 Win32 CreateFileMappingW/MapViewOfFile 커널 메모리 매핑 및 UTF-16 와이드 경로 완벽 지원.',
          '🔒 [FNV-1a 체크섬 & 암호화 볼트]: WLV1 32비트 무결성 체크섬 헤더 및 동적 키스트림 암호화 스트림 엔진 구현.',
          '🌐 [크로스 컴파일 호환 ABI 가드]: #if defined(_WIN32) 및 GCC/Clang visibility("default") 가드를 전 헤더에 적용.',
          '🪟 [WordLoopTrayHook.dll]: 실제 Win32 RegisterHotKey 및 DWM Mica/Acrylic 블러 속성(DWMWA_SYSTEMBACKDROP_TYPE = 2) 제어 코드 연동.',
        ],
      },
      {
        category: '📖 공식 기술 문서 및 인앱 UI 실시간 동기화',
        items: [
          '📘 [/docs/NATIVE_DLL_ARCHITECTURE.md]: 5대 순수 창작 DLL 구조도, FSRS/DTW/G2P 수학적 수식, 감사 리포트, 벤치마크, CMake 빌드 가이드 전면 개정.',
          '🖥️ [인앱 5대 DLL 기술 명세서 모달]: NativeDllDocsModal에 SRSNeuralEngine 및 MorphEngine 탭, 감사 개선 리포트 탭, C-ABI 헤더 복사 기능 탑재.',
        ],
      },
    ],
  },
  {
    version: '3.16.0',
    date: '2026-10',
    isLatest: false,
    tagline: '순수 창작 고속 네이티브 DLL 3종 아키텍처 및 동작원리 명세서 체계 구축',
    highlights: [
      {
        category: '🧬 순수 창작 고속 네이티브 DLL 아키텍처 공식 등록',
        items: [
          '🎙️ [WordLoopAudioEngine.dll]: SIMD AVX2 가속 고속 FFT, 밴드 에너지 기반 VAD, Dynamic Time Warping (DTW) 실시간 음절 정렬로 발음 진단 속도 100배 고속화 명세화.',
          '🗄️ [WordLoopFastDB.dll]: Windows 커널 Memory-Mapped File(mmap) 기반 3,210단어 인메모리 0.005ms 초고속 탐색 및 AES-256 하드웨어 암호화 저장소 설계.',
          '🪟 [WordLoopTrayHook.dll]: 저수준 키보드 훅(Low-Level Hook) 글로벌 단축키 및 Windows 11 Mica/Acrylic 반투명 플로팅 위젯 브릿지 구축.',
          '📖 [공식 기술 문서 등록]: /docs/NATIVE_DLL_ARCHITECTURE.md 및 /docs/DLL_SPECS.md에 C-ABI 익스포트 함수 및 수학적 동작 원리 완비.',
        ],
      },
    ],
  },
  {
    version: '3.15.0',
    date: '2026-10',
    isLatest: false,
    tagline: '상단 네비게이션 메뉴 A안 하이브리드 개편 (핵심 칩 + 더보기/도구 드롭다운 + 모바일 쾌적화)',
    highlights: [
      {
        category: '🎨 상단 네비게이션 하이브리드(칩 + 드롭다운) 구조 혁신',
        items: [
          '🏷️ [중앙 핵심 5대 칩]: 홈, 단어장, 퀴즈, 게임, AI 롤플레잉을 1-Tap 즉시 전환 퀵 셀렉트 칩으로 배치하여 접근성 극대화.',
          '🔽 [더보기 팝오버 드롭다운]: 오픈사전, AI 맞춤단어, 자기계발 목표, 학습 통계를 깔끔한 더보기 메뉴로 묶어 상단 헤더 공간 최적화.',
          '⚙️ [우측 통합 도구 드롭다운]: 3분 퀘스트, 랜덤 추첨, 개인 API Key(BYOK), 릴리스 다운로드, 패치노트, PWA 가이드를 단일 툴스 팝오버로 정돈.',
          '📱 [모바일 5-컬럼 & 풀다운 시트]: 좁았던 9열 그리드를 4개 주요 칩 + ☰ 전체 메뉴 풀다운 카드로 개편하여 스마트폰 터치 편의성 대폭 개선.',
        ],
      },
    ],
  },
  {
    version: '3.14.0',
    date: '2026-10',
    isLatest: false,
    tagline: '업데이트 알림 팝업창 전면 개편: 버전 정보·깃허브 경로·업데이트 액션 3대 핵심 구조 완성',
    highlights: [
      {
        category: '🔔 업데이트 알림 팝업창 3대 핵심 컴포넌트 구조화',
        items: [
          '🏷️ [버전 정보 (Version Info)]: 현재 로컬 설치 버전과 GitHub Releases 최신 배포 버전을 한눈에 직관적으로 대조하는 시각화 박스 탑재.',
          '🔗 [깃허브 경로 (GitHub Paths)]: GitHub 공식 저장소(Repo), 릴리스 페이지(Releases), GitHub Pages 웹 주소 3종을 원클릭 복사 및 바로가기 링크로 완비.',
          '🚀 [업데이트 버튼 & 기기별 다운로드]: 대형 메인 업데이트 액션 버튼과 PC(.exe), Android(.apk), iOS, Web 브라우저 맞춤 다운로드 버튼 제공.',
        ],
      },
    ],
  },
  {
    version: '3.13.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'GitHub Releases 신규 버전 감지 시 업데이트 알림 팝업창 자동 실행 시스템 탑재',
    highlights: [
      {
        category: '🔔 업데이트 감지 시 인앱 알림 팝업창 자동 실행',
        items: [
          '🚀 [시작 시 신규 버전 자동 팝업]: 앱을 실행할 때 GitHub Releases의 최신 배포 버전을 백그라운드로 자동 확인하고, 신규 버전이 감지되면 업데이트 센터 팝업창을 즉시 자동으로 띄워 사용자에게 신속히 안내합니다.',
          '🔄 [수동 확인 시 즉시 연동]: 사용자가 업데이트 확인을 요청하거나 새로고침할 때에도 업데이트가 존재하면 알림 팝업창이 바로 활성화됩니다.',
          '📦 [원클릭 기기별 설치파일 즉시 다운로드]: PC 데스크톱(.exe), 안드로이드 스마트폰(.apk), iOS 패키지, 웹 배포판을 팝업창 내에서 1클릭으로 즉시 다운로드할 수 있습니다.',
          '📋 [최신 패치노트 실시간 열람]: 신규 버전에 추가된 기능과 개선 사항을 팝업창 내에서 즉시 확인하고 바로 반영할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.12.0',
    date: '2026-10',
    isLatest: false,
    tagline: '전체 옵션 기본 발음 속도 선택 & 앱 사용 중 상시 실시간 발음 속도 조절 시스템 탑재',
    highlights: [
      {
        category: '🔊 전체 옵션 기본 발음 속도 & 음성 환경 영구 저장',
        items: [
          '🎛️ [옵션 & 도구 설정 > 발음·속도 탭 신설]: 0.5x(초심자)부터 1.5x(배속)까지 7단계 프리셋 및 0.05x 단위 정밀 슬라이더를 통해 사용자 맞춤 기본 발음 속도를 자유롭게 지정할 수 있습니다.',
          '💾 [기기 로컬 스토리지 자동 영구 저장]: 지정한 발음 속도, 음성 톤(Pitch), 한글 뜻 자동 읽기(ON/OFF), 반복 간격, 반복 횟수, 영어 음성 엔진(Voice Engine) 설정이 기기에 영구 보존되어 재실행 시에도 완벽 유지됩니다.',
          '▶️ [원클릭 즉시 들어보기 테스트]: 발음 속도 및 옵션을 변경한 즉시 예시 문장 소리를 들어보며 최적의 청취 속도를 직관적으로 확인할 수 있습니다.',
        ],
      },
      {
        category: '⚡ 앱 사용 중 상시 실시간 발음 속도 퀵 조절 (Realtime Speed Widget)',
        items: [
          '🧭 [상단 네비게이션 바 원터치 퀵 뱃지]: 상단 바에 현재 발음 속도([🔊 0.9x])가 실시간 표시되며, 1클릭으로 퀵 팝오버를 열어 즉시 속도 전환·미세 조절(+/-)·소리 테스트가 가능합니다.',
          '🎵 [하단 오디오 플레이어 바 즉시 순환 버튼]: 학습 재생 중 [0.9x] 칩을 누르면 다음 단계 속도로 즉시 순환 변경되어 흐름 끊김 없이 속도를 조절할 수 있습니다.',
          '🔄 [전체 학습 모드 실시간 동기화]: 단어장, 예문 카드, 플래시카드, 4지선다 퀴즈, 스피드 게임, 오픈사전 등 모든 음성 재생 기능에 변경된 속도가 실시간 즉각 적용됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.11.2',
    date: '2026-10',
    isLatest: false,
    tagline: '앱 실행 시 백색 화면(White Screen) 멈춤 현상 원천 차단 및 Electron 패키징 완전 안정화',
    highlights: [
      {
        category: '🛡️ 실행 시 하얀색 창 멈춤(White Screen of Death) 원천 해결',
        items: [
          '🖥️ [Electron file:// CORS 및 모듈 로딩 완벽 해결]: Chromium이 로컬 file:// 프로토콜에서 ES 모듈을 차단하지 않도록 allow-file-access-from-files 스위치 적용, webSecurity 완화 및 빌드 후처리(dist/index.html 내 crossorigin 제거)를 자동화했습니다.',
          '📦 [Electron-Builder dist 누락 방지]: package.json 및 빌드 스크립트에 "dist/**/*" 번들링 경로를 명시하여 .gitignore로 인해 웹 빌드 산출물이 인스톨러에서 누락되던 문제를 해결했습니다.',
          '🔄 [글로벌 React Error Boundary & 인라인 프리로더]: 렌더링 오류 발생 시 백색 화면 대신 복구 화면(재로드 / 로컬 캐시 초기화)을 노출하고, HTML 자체에 다크 테마 인라인 스플래시를 내장하여 초기 백색 점멸을 제거했습니다.',
          '🔒 [로컬 스토리지 안전 초기화]: 목표치, 학습 히스토리 등의 JSON 파싱 구간을 try/catch로 방어하여 손상된 캐시 데이터로 인한 컴포넌트 마운트 중단을 방지했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.11.1',
    date: '2026-10',
    isLatest: false,
    tagline: 'Windows 배치 빌드 스크립트 CRLF 인코딩 표준화 및 동적 버전 추출 파이프라인 안정화',
    highlights: [
      {
        category: '🛠️ Windows .bat 빌드 스크립트 실행 오류 완벽 해결 (CRLF 표준화)',
        items: [
          '🔧 [CRLF 줄바꿈 표준화]: Linux LF 개행 문자로 인해 Windows cmd.exe 실행 시 명령어가 1바이트씩 밀려 발생하던 \'m\', \'cp\', \'tlocal\', \'"3.11.0"\' 오류를 전수 해결하고 전 빌드 스크립트를 DOS CRLF ASCII 규격으로 전면 변환했습니다.',
          '⚡ [경량 전용 버전 추출기 (scripts/get-version.cjs)]: 복잡한 괄호/따옴표 서브셸 파싱 오류를 방지하기 위해 단일 진실 공급원(package.json / PATCH_NOTES.md)에서 버전을 즉시 반환하는 경량 추출기를 구축했습니다.',
          '📦 [패키지 설치 안내 및 속도 최적화]: 최초 빌드 시 실행되는 npm install 과정에 안내 문구와 --no-audit --no-fund 플래그를 적용하여 불필요한 대기를 줄이고 진행 상태를 명확히 안내하도록 개선했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.11.0',
    date: '2026-10',
    isLatest: false,
    tagline: 'QuizMode 내 취약 어휘(0~1단계) 맞춤 집중 복습 퀴즈 (Review Quiz) 신설',
    highlights: [
      {
        category: '🎯 마스터 레벨 0~1단계 취약 어휘 타겟 맞춤형 ‘Review Quiz’ 모드 신설',
        items: [
          '🎯 [취약 어휘(0~1단계) 정밀 필터링 및 전용 세션]: 마스터 레벨 0단계(미암기) 및 1단계(학습중)인 단어만을 정확히 추출하여 학습자의 가장 취약한 어휘군에 집중할 수 있는 전용 ‘Review Quiz’ 모드를 탑재했습니다.',
          '📈 [실시간 등급 승급 및 시각적 축하 배너]: 복습 퀴즈에서 문제를 맞힐 때마다 0단계 ➔ 1단계(학습중) 또는 1단계 ➔ 2단계(완벽 암기 마스터)로 실시간 승급되며, 화면에 실시간 승급 축하 배지 및 알림이 표시됩니다.',
          '💡 [오답 상세 피드백 & 0단계 유지 안전망]: 틀렸을 경우 단어, 발음기호, 정확한 한국어 뜻, 예문 및 번역, 발음 듣기 버튼을 담은 정밀 오답 피드백 카드가 노출되며, 해당 단어는 0단계(미암기)로 유지되어 마스터할 때까지 지속적인 복습이 가능합니다.',
          '📊 [취약 어휘 실시간 카운터 & 세션 리포트]: 퀴즈 상단에 미암기(0단계)와 학습중(1단계) 어휘 수 및 승급 개수 카운터를 실시간으로 제공하며, 세션 완료 시 획득 점수·승급 수·남은 취약 어휘 수를 요약하는 전용 결과 대시보드를 제공합니다.',
          '🎲 [랜덤 액티비티 및 런처 대시보드 연동]: 메인 런처의 퀴즈 카드와 34종 랜덤 학습 생성기(`RANDOM_ACTIVITIES_CATALOG`)에 취약 어휘 집중 복습 퀴즈 항목을 연동하여 원클릭으로 바로 시작할 수 있도록 개선했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.10.0',
    date: '2026-10',
    isLatest: false,
    tagline: '교육과정 초·중·고(3,000어휘) 완벽 연계 실전 상황별 원어민 AI 롤플레잉 시나리오 대폭 확장 탑재',
    highlights: [
      {
        category: '🎒 대한민국 교육과정 초·중·고 학년별 특화 원어민 AI 롤플레잉 시나리오 풀 구축',
        items: [
          '🎒 [초등부 (3~6학년 / 필수 800어휘 연계)]: 새 학기 외국인 짝꿍과 첫인사, 급식실 메뉴 선택 및 알레르기 고지, 문구점 학용품 가격 묻기, 장난감 선물 포장 요청, 양호실 통증 설명, 미아 방지 길 찾기, 패스트푸드 키즈 세트 주문 등 초등 실생활 기초 회화 시나리오 대거 탑재.',
          '🏫 [중학부 (1~3학년 / 필수 1,200어휘 연계)]: 영국 어학연수 홈스테이 생활 규칙, 학교 도서관 수행평가 참고도서 대출, 의류 매장 사이즈 교환 및 영수증 환불, 지하철 환승 및 승강장 길 찾기, 방과 후 약속 시간 변경 및 사과, 버스 분실물 센터 가방 찾기 등 청소년 실전 상황 완벽 반영.',
          '🎓 [고등 / 수능 / EBS (2,000 심화·학술 어휘 연계)]: 모의 UN 기후 변화 및 탄소 중립 학술 토론, 생성형 AI 저작권·윤리 심포지엄 Q&A 방어, 미국 명문대 공학부 입학 사정관 인터뷰 & 장학금 문의, 결항 항공편 대체편 및 호텔 바우처 요구, 해외 호텔 과다 청구 정정, 급성 맹장염 응급실 진료, 스타트업 IR 투자 유치 Q&A 등 수능 및 글로벌 실전 상황 수록.',
          '🌟 [학년별(초·중·고·실전) 퀵 탭 & 교과서 어휘 연계 배지]: 시나리오 선택 화면에 학년별 필터 탭과 어휘 연계 배지(`초등 800어휘 연계`, `중학 1,200어휘 연계`, `수능·학술 2,000어휘 연계`)를 제공하여 학습자가 자신의 레벨에 맞추어 원하는 시나리오를 즉시 탐색할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.11',
    date: '2026-10',
    isLatest: false,
    tagline: 'StatsDashboard ‘최근 7일간 평균 발음 정확도’ 변화 추이 Recharts 시각화 차트 추가',
    highlights: [
      {
        category: '📊 학습 성과 대시보드(StatsDashboard) 발음 정확도 향상 시각화 차트 신설',
        items: [
          '📈 [최근 7일간 평균 발음 정확도 Recharts 곡선 차트 (`WeeklyPronunciationAccuracyChart`)]: AI 원어민 기준 파형 및 음절별 진단 데이터를 기반으로 일별 평균 발음 점수(0~100점) 변화를 그라데이션 영역 차트(AreaChart)로 유려하게 시각화했습니다.',
          '🎯 [원어민 기준선 (85점) 및 등급 판정 툴팁]: 원어민 수준 기준선(85점 점선)을 제공하고, 마우스 오버 / 터치 시 날짜별 평균 점수, 최고 점수, 발음 횟수, 실시간 발음 등급(탁월 / 우수 / 양호 / 연습 필요)을 표시하는 인터랙티브 툴팁을 탑재했습니다.',
          '🏆 [7일 종합 KPI 카드 & 성장률 지표]: 7일 종합 평균 정확도(점), 7일 전 대비 정확도 향상폭(▲ +N점), 최고 득점일, 누적 발음 측정 횟수를 상단 배지와 KPI 카드로 한눈에 제공합니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.10',
    date: '2026-09',
    isLatest: false,
    tagline: 'PronunciationModal 단어·음절별 시각적 정확도 맵 & 부정확 음절 붉은색 강조·구간 즉시 재청취 리포트 고도화',
    highlights: [
      {
        category: '🎯 PronunciationModal 음절별 상세 진단 리포트 시각화 및 붉은색 부정확 구간 즉시 재청취',
        items: [
          '🗺️ [단어·문장 음절별 시각적 정확도 맵 (Visual Word-Syllable Accuracy Map)]: 목표 단어나 문장을 단어 그룹과 개별 음절 단위로 분할하여 각 음절의 정확도 점수와 게이지 바를 한눈에 보여주는 시각적 맵을 추가했습니다.',
          '🔴 [발음 부정확 음절 붉은색(Red) 강조 & 집중 교정 배너]: 정확도 75점 미만이거나 발음 미흡·강세 부족으로 판정된 음절을 강렬한 붉은색 테두리·배경·물결 밑줄과 `🚨` 배지로 강조하고, 상단 집중 교정 배너와 `[부정확 음절만 필터링]` 토글을 제공합니다.',
          '🔊 [음절별 오디오 구간 즉시 재청취 (`[해당 구간 재청취]`)]: 시각적 음절 맵의 각 음절 블록, 부정확 음절 집중 배너, 상세 진단 카드마다 정확한 발화 시간 구간(`0.18s~0.48s`)과 함께 `[해당 구간 재청취]` 버튼을 배치하여 클릭 즉시 해당 음절 오디오 구간만 잘라 반복 청취할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.9',
    date: '2026-09',
    isLatest: false,
    tagline: '모든 단어·문장 마지막 내 목소리 영구 자동 보관(IndexedDB) 및 재학습 시 이전 내 목소리 비교 기능 추가',
    highlights: [
      {
        category: '🎙️ 마지막 내 목소리 자동 아카이빙 & 재학습 시 이전 내 목소리 비교',
        items: [
          '💾 [단어·문장별 마지막 내 목소리 영구 자동 저장 (`voiceHistoryService.ts`)]: 발음 측정 모달(`PronunciationModal`), 카드 인라인 파형 스튜디오(`InlinePronunciationWaveform`), 문장 쉐도잉 스튜디오(`SentenceShadowingGame`) 어디서든 녹음한 마지막 내 목소리(오디오 바이너리·정규화 파형·발음 점수·인식 텍스트·녹음 시각)를 브라우저 `IndexedDB`에 자동 보관합니다.',
          '🔄 [재학습 시 이전 내 목소리 즉시 복원 및 자동 슬라이딩 비교]: 앱을 다시 열어 이전에 공부했던 단어·문장을 학습할 때 마지막 내 목소리와 파형을 즉시 불러오며, 새로 녹음하면 기존 마지막 목소리가 자동으로 ‘이전 내 목소리(Previous)’로 전환되어 현재 목소리와 1:1 비교할 수 있습니다.',
          '📊 [이전 내 목소리 vs 현재 내 목소리 비교 배너 & 오버레이 파형 (`AudioWaveform.tsx`)]: 파형 상단에 이전 녹음 시각·점수 및 점수 향상폭(`▲ +N점 향상!`) 배지를 표시하고, `[이전 내 목소리]`와 `[현재 내 목소리]` 원터치 교차 재생 버튼 및 오버레이 캔버스 내 ‘이전 발음(노랑 점선)’ 비교 곡선(`ON/OFF` 토글)을 지원합니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.8',
    date: '2026-09',
    isLatest: false,
    tagline: '반복 녹음 시 내 목소리 재생 불능 현상 해결 (AudioContext 하드웨어 제한 해제·스트림 생명주기·이중 폴백 재생)',
    highlights: [
      {
        category: '🔊 다회 녹음 시 내 목소리 재생 안정화 및 오디오 컨텍스트 누수 해결',
        items: [
          '🧹 [AudioContext 하드웨어 제한(6개) 누수 완전 차단]: 반복 녹음 및 파형 추출 시 생성되던 `AudioContext`를 `finally` 블록에서 즉시 `close()` 처리(`decodeAndExtractVoiceSegment`)하여, 4~6회 이상 녹음 후 브라우저 오디오 엔진이 멈추던 문제를 근본 해결했습니다.',
          '🔄 [`userAudioUrl` 변경 시 스트림/플레이어 강제 종료 버그 수정]: 쉐도잉 스튜디오(`SentenceShadowingGame`)에서 `useEffect(..., [userAudioUrl])` 클린업이 재녹음 직후 마이크 스트림과 오디오 플레이어를 중단시키던 문제를 언마운트 전용(`[]`)으로 분리했습니다.',
          '🛡️ [무음 WAV 덮어쓰기 방지 & 이중 폴백(Fallback) 재생]: 유효한 음성 구간(`detected && durationSec >= 0.2s`)일 때만 트리밍 WAV를 사용하고, 원본 `MediaRecorder` 오디오를 항상 보존하여 트리밍 오디오 재생 오류 시 즉시 원본 녹음본으로 자동 전환 재생되도록 보강했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.7',
    date: '2026-09',
    isLatest: false,
    tagline: '발음 측정 모달(PronunciationModal) 음절 단위 정확도 점수화 ‘상세 진단 리포트’ 및 오디오 구간 다시 듣기 추가',
    highlights: [
      {
        category: '📊 음절 단위 발음 정확도 ‘상세 진단 리포트’ & 구간별 다시 듣기 (Syllable Diagnostic Report)',
        items: [
          '🎯 [음절별 0~100점 발음 정확도 점수 산출]: 원어민 기준 파형(Reference Envelope)과 사용자의 음절별 발화 에너지·강세 피크·음성 인식 매칭률을 종합하여 각 음절마다 정밀 정확도 점수(0~100점)와 프로그레스 바를 산출합니다.',
          '📋 [상세 진단 리포트(Detailed Diagnostic Report) UI 추가]: `PronunciationModal` 내에 전체 음절 평균 정확도·우수 발음 음절 수·제1강세 정확도 요약 KPI와 함께 각 음절의 점수, 상태 배지(`강세 완벽 일치`, `강세 부족`, `발음 미흡` 등), 성량 비교(%), 맞춤 코칭 피드백을 한눈에 보여줍니다.',
          '🔊 [발음 오디오 구간 다시 듣기(전체 구간 & 음절별 슬라이스 재생)]: 리포트 상단의 `[발음 구간 다시 듣기]` 버튼으로 무음이 제거된 발음 구간 전체를 즉시 재생할 수 있으며, 각 음절 카드의 `[구간 듣기]` 버튼을 누르면 해당 음절이 발음된 정확한 시간 구간(`startPercent`~`endPercent`)만 슬라이스하여 다시 들을 수 있습니다.',
          '🔗 [파형 캔버스(AudioWaveform)와 양방향 하이라이트 연동]: 상세 진단 리포트에서 특정 음절을 클릭하거나 `[구간 듣기]`를 실행하면 상단 파형 그래프의 해당 음절 구간이 동시에 포커싱됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.6',
    date: '2026-09',
    isLatest: false,
    tagline: '쉐도잉 스튜디오 내 목소리-파형(Waveform) 실시간·음절 정밀 동기화 엔진 개편',
    highlights: [
      {
        category: '🎙️ 쉐도잉 스튜디오 음성 파형(Waveform) 정합성 및 시간축 동기화 개선',
        items: [
          '📊 [실시간 녹음 중 시간축(Time-Domain) RMS 파형 추적]: 기존 녹음 중 주파수 스펙트럼(FFT)을 표시해 목표 문장의 시간축 파형과 어긋나던 문제를 해결하고, 발화 시작(VAD Onset) 즉시 진행 커서와 함께 실시간 음절 에너지(RMS)가 목표 파형 위에 1:1로 그려지도록 개편했습니다.',
          '🎯 [원어민 기준 파형과 음절 진단 구간 1:1 일치]: 원어민 기준 파형 생성기를 음절 분리기(`splitEnglishWordIntoSyllables`)와 동일한 50샘플 음절 구간으로 통일하여, 하단 음절 가이드·원어민 파형·내 목소리 파형의 위치가 정확히 일치하도록 개선했습니다.',
          '✨ [문장 내 미세 휴지기 보정 및 90백분위 RMS 정규화]: 녹음된 음성에서 앞뒤 무음을 40ms/60ms 단위로 정밀 제거하고, 단어 사이 숨고르기 구간이 파형을 밀어내지 않도록 음절 중심 정렬(`alignUserWaveformToReference`) 및 90백분위(P90) RMS 정규화를 적용해 파열음 피크에 묻히지 않고 모든 음절 파형이 선명하게 표시됩니다.',
          '🔊 [무음 제거(Trimmed WAV) 오디오 및 재생 커서 1:1 동기화]: 내 목소리 재생 시 앞뒤 공백이 제거된 음성 구간(`trimmedAudioUrl`)을 우선 재생하여 파형 위의 노란 재생 헤드와 실제 내 목소리가 오차 없이 일치하도록 수정했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.5',
    date: '2026-09',
    isLatest: false,
    tagline: '전방위 앱 보안 감사(Security Audit) 및 백엔드·데이터 백업·Electron 보안 강화 패치',
    highlights: [
      {
        category: '🛡️ 백엔드 API & 데이터 입출력·데스크톱 보안 강화 (Full-Stack Security Hardening)',
        items: [
          '🔒 [API 요청 속도 제한(Rate Limiting) & 페이로드 제한]: `/api/*` 엔드포인트에 IP당 분당 60회 호출 제한(429 방어) 및 JSON 본문 256KB 제한을 적용하여 대량 요청(DoS) 및 AI 쿼터 남용을 방지했습니다.',
          '🔑 [헤더 전용 API 키 전송 & 입력값 검증 강화]: URL 쿼리스트링이나 바디를 통한 API 키 전달을 차단하고 오직 검증된 `x-gemini-api-key` 헤더만 허용하며, 모든 입력 문자열 길이 제한 및 제어문자 제거를 적용했습니다.',
          '📦 [JSON 백업 프로토타입 오염 방어 & CSV 수식 인젝션 차단]: 백업·프로필 JSON 파일 불러오기 시 5MB 용량 제한과 `__proto__`/`constructor`/`prototype` 키 제거(`safeJsonParse`)를 적용하고, CSV 내보내기 시 수식 인젝션(`=`, `+`, `-`, `@`) 방어를 추가했습니다.',
          '🖥️ [보안 응답 헤더 & Electron 샌드박스 강화]: Express 보안 헤더(`X-Content-Type-Options: nosniff`, `Referrer-Policy` 등) 및 외부 오디오 HTTPS 스킴 검증, Electron `sandbox: true` 및 외부 무단 네비게이션 차단을 적용했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.4',
    date: '2026-09',
    isLatest: false,
    tagline: '모바일 방울 터뜨리기(버블 팝) 첫 시작 시 방울 정지 현상 해결 및 물리 엔진·반응형 최적화',
    highlights: [
      {
        category: '🫧 방울 터뜨리기(Bubble Pop) 모바일 초기 움직임 및 물리 애니메이션 개선',
        items: [
          '🚀 [CSS Transition 간섭 제거 및 60fps 즉시 이동]: 방울 버튼에 적용되어 있던 `transition-all duration-75`가 매 프레임(`requestAnimationFrame`) `left`/`top` 좌표 업데이트와 충돌해 모바일 좁은 해상도에서 서브픽셀 단위로 감쇠·정지되던 문제를 `transition-transform` 전용 전환으로 분리하여 첫 시작 즉시 매끄럽게 움직이도록 해결했습니다.',
          '⚡ [초기 생성 속도 보장 및 최소 순항 속도(minCruisingSpeed) 자동 유지]: 첫 시작 시 방울 속도가 `0`에 가깝게 생성되거나 충돌 후 멈추지 않도록 360도 방사형 초기 속도(`0.28 ~ 0.44`)를 부여하고, 프레임 델타 타임(`dt`) 기반 최소 순항 속도(`0.26`) 보정 로직을 추가했습니다.',
          '📱 [모바일 화면 폭 100% 확장 및 방울 크기 반응형 최적화]: 게임 진입 시 별도 대기 화면 없이 즉시 시작되도록 개선하고, 모바일(`w-full`) 스테이지 영역 확장 및 화면 폭에 맞춘 방울 크기(46~54px) 자동 조절을 적용했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.3',
    date: '2026-09',
    isLatest: false,
    tagline: '게임·퀴즈 목록 복귀 시 방금 플레이한 게임 위치 자동 스크롤 및 하이라이트 복원',
    highlights: [
      {
        category: '🎯 게임 & 퀴즈 목록 복귀 시 플레이 위치 자동 이동 및 강조 (Catalog Scroll & Card Focus Restoration)',
        items: [
          '📍 [방금 플레이한 게임 위치로 자동 화면 이동]: "스피드 타임어택" 등 13종 단어·문장 게임이나 8종 퀴즈 학습 중에 [게임 목록으로 돌아가기] 버튼을 누르면, 화면이 맨 위로 초기화되지 않고 방금 플레이했던 게임 카드가 있는 위치로 정확히 스크롤되어 화면 중앙에 표시됩니다.',
          '✨ [방금 플레이 배지 & 포커스 하이라이트]: 복귀한 목록에서 방금 진행했던 게임/퀴즈 카드에 [방금 플레이] 에메랄드 배지와 인디고 테두리 하이라이트 및 [다시 플레이] 버튼이 표시되어 현재 위치를 한눈에 파악할 수 있습니다.',
          '🏁 [타임어택 종료 화면 내 목록 복귀 버튼 추가]: 25초 단어 스피드 타임어택 및 60초 퀴즈 타임어택 결과 화면에서도 [한 번 더 도전] 버튼 옆에 [게임 목록으로 돌아가기] 버튼을 함께 배치하여 편리하게 해당 위치의 목록으로 돌아갈 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.2',
    date: '2026-09',
    isLatest: false,
    tagline: 'Gemini AI 대화형 롤플레잉 사용자 API 키 실시간 확인 및 필수 안내 모달·배너 추가',
    highlights: [
      {
        category: '🔑 Gemini AI 대화형 롤플레잉 사용자 API 키 자동 확인 (User API Key Verification)',
        items: [
          '🛡️ [AI 롤플레잉 진입 시 사용자 API 키 자동 확인]: "Gemini AI 대화형 롤플레잉 (AI Roleplay) — 실전 상황별 원어민 AI 롤플레잉" 화면 선택 시 및 시나리오 대화 시작 시 사용자의 개인 Gemini API 키 등록 여부를 즉시 확인합니다.',
          '📢 [API 키 필수 안내 팝업 및 상태 배너]: 사용자 API 키가 등록되어 있지 않은 경우, API 키가 있어야 이용할 수 있음을 명확히 안내하고 1-Click으로 [사용자 API 키 등록하기] 설정 창을 열거나 무료 발급 페이지로 이동할 수 있도록 연결했습니다.',
          '⚡ [실시간 API 키 등록 동기화 및 자동 시작]: API 키 설정 모달에서 키를 저장하면 페이지 새로고침 없이 상단 네비게이션, 메인 런처 카드, 롤플레잉 화면의 API 키 상태가 실시간 반영되며 대기 중이던 시나리오가 즉시 시작됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.1',
    date: '2026-09',
    isLatest: false,
    tagline: '발음 쉐도잉·실시간 파형 모바일 원스크린 레이아웃 최적화 및 상단 통합 홈 브랜드 버튼 개편',
    highlights: [
      {
        category: '🎙️ 발음 쉐도잉 & 실시간 파형 모바일 화면 완벽 최적화 (Mobile Shadowing UX)',
        items: [
          '📱 [발음 측정 모달(PronunciationModal) 상하 잘림 해결]: 모바일 화면에서 모달이 1,000px 이상 길어져 상단 닫기 버튼과 하단 마이크 버튼이 화면 밖으로 잘리던 문제를 max-h-[92dvh] + 고정 헤더/푸터 + 내부 스크롤 구조로 완벽히 해결했습니다.',
          '⚡ [원어민 듣기 + 마이크 녹음 버튼 최상단 통합 배치]: 표적 단어/문장 카드 바로 안에 [원어민 발음 듣기], [마이크 켜고 발음하기], [내 녹음 듣기] 버튼을 한눈에 배치하여 스크롤 없이 즉시 녹음과 판정 점수를 확인할 수 있습니다.',
          '📊 [파형 캔버스 비율 왜곡(object-contain) 제거 & 3열 압축 지표 바]: 모바일에서 파형이 찌그러지거나 여백이 남던 현상을 수정하여 캔버스가 꽉 차게 렌더링되며, 세로 3줄을 차지하던 리듬·강세·속도 지표 카드를 한 줄 3열(grid-cols-3)로 압축했습니다.',
          '🔤 [첫 번째 홈 아이콘 내 앱 이름(WordLoop) 통합 & 9열 네비게이션]: 상단 좌측 첫 번째 홈 아이콘 안에 WordLoop 브랜드명을 일체형으로 통합하고, 하단 탭 바도 9열 자동 맞춤 그리드로 구성하여 가로 스크롤바와 우측 아이콘 잘림을 완벽히 제거했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.9.0',
    date: '2026-09',
    isLatest: false,
    tagline: '모바일·태블릿·PC 해상도 비례 상하좌우 자동 여백 맞춤(Dynamic Viewport Fluid Spacing) 및 2x4 원스크린 그리드 개편',
    highlights: [
      {
        category: '📐 해상도 비례 상하좌우 자동 간격 엔진 (Dynamic Viewport Fluid Spacing)',
        items: [
          '📱 [실시간 해상도 감지 & CSS Clamp 유동 여백]: 기기 화면 너비(vw), 동적 화면 높이(100dvh), 최소 변 비율(vmin)을 실시간 결합한 CSS Fluid 변수(--fluid-px, --fluid-py, --fluid-gap, --fluid-card-p)를 통해 소형 폰(360px)부터 대형 폴드·태블릿·PC까지 상하좌우 여백과 카드 간격이 자동 스케일링됩니다.',
          '🔲 [모바일 2×4 / 데스크톱 4×2 Auto-Fit 그리드]: 모바일에서도 8대 대형 아이콘 카드가 1열로 길게 늘어지지 않고, 화면 높이에 맞춰 2열×4행(auto-rows-fr)으로 균등 배분되어 한 화면에 꽉 차게 정렬됩니다.',
          '🛡️ [노치·다이나믹 아일랜드·하단 제스처 바 안전 영역(Safe-Area) 자동 보정]: iOS/Android의 env(safe-area-inset-top/bottom/left/right)를 상하좌우 패딩에 자동 합산하여 모서리 잘림을 원천 차단했습니다.',
          '📏 [실시간 뷰포트 해상도 센서 배지]:VisualViewport API를 통해 화면 회전이나 브라우저 주소창 숨김/노출 시에도 즉시 상하좌우 간격을 재계산하며, 상단에 실시간 해상도(예: 390×844)가 표시됩니다.',
          '🎯 [상단 헤더 프로필 아이콘 고정폭 최적화 & 이름 위치 이동]: 상단 네비게이션 바에서 사용자 이름 길이에 따라 버튼이 길어져 우측 아이콘이 밀리던 문제를 해결하고, 상단은 깔끔한 정사각형 아바타 아이콘(🎯)으로 통일한 뒤 사용자 이름 배지는 메인 히어로 배너 영역으로 이동했습니다.',
        ],
      },
    ],
  },
  {
    version: '3.8.0',
    date: '2026-09',
    isLatest: false,
    tagline: '메인 화면 대형 아이콘 스마트 런처 대시보드(Smart Launchpad) 및 [📱 런처 ↔ 📋 리스트] 원터치 뷰 모드 전환 시스템 전격 탑재',
    highlights: [
      {
        category: '📱 메인 대형 아이콘 런처 허브 (Smart Hero Launchpad)',
        items: [
          '✨ [8대 핵심 학습 기능 대형 비주얼 카드]: AI 원어민 롤플레잉, 3,000 보카 루프, 센텐스 마스터(문장장), 13종 아케이드 게임존, AI 맞춤 생성기, 실전 3-Way 퀴즈, 글로벌 상용 사전, 학습 통계 & 스트릭을 시원시원한 대형 터치 타일로 메인 화면에 배치했습니다.',
          '🔄 [[📱 스마트 런처 뷰 ↔ 📋 단어 목록 뷰] 원터치 토글]: 앱 접속 시 시원한 대형 런처 허브로 시작하며, 상단 바 및 단어장 헤더에서 언제든 1탭으로 기존 3,000 보카 상세 목록 뷰로 자유롭게 전환할 수 있습니다.',
          '🔥 [홈 히어로 진행도 & 오늘의 추천 단어]: 연속 출석 일수(Streak), 일일 3분 퀘스트 바로가기, 1-Click 랜덤 학습 버튼과 함께 매일 실시간으로 추천되는 단어의 발음 듣기 및 실시간 파형 진단을 1초 만에 실행할 수 있습니다.',
          '🧭 [모바일 & 데스크톱 네비게이션 전면 연동]: 상단 네비게이션 및 모바일 하단 탭 바에 [📱 홈 (런처)]을 기본 탑재하여 어디서든 홈 화면으로 즉시 복귀할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.7.0',
    date: '2026-09',
    isLatest: false,
    tagline: '상황별 AI 원어민 롤플레잉(AI Roleplay) 실시간 음성 대화 & 미션 달성 피드백 시스템 전격 탑재',
    highlights: [
      {
        category: '🗣️ 상황별 AI 원어민 롤플레잉 (Situational AI Voice & Text Roleplay)',
        items: [
          '✈️ [6대 카테고리 실전 시나리오 & 커스텀 상황 빌더]: 카페/식당(스타벅스 커스텀 주문, 스테이크하우스 디너), 여행/공항(JFK 입국 심사, 런던 호텔 체크인), 비즈니스/면접(글로벌 테크기업 영어 면접, 프로젝트 킥오프 회의), 쇼핑/일상(사이즈 교환/환불, 길 찾기), 사교(파티 스몰토크), 병원/약국(증상 설명 및 상비약 구매) 및 사용자 직접 입력 커스텀 롤플레잉을 완벽 지원합니다.',
          '🎙️ [원터치 마이크 음성 대화 & 자동 TTS 음성 재생]: Web Speech API 기반 실시간 음성 인식(STT)과 원어민 TTS 음성 출력을 연동하여 실제 사람과 통화하듯 자연스럽게 대화할 수 있습니다.',
          '🎯 [실시간 미션 달성 감지 & 진척도 바]: 시나리오마다 제공되는 3가지 필수 실전 미션을 대화 중 달성하면 AI가 자동으로 감지하여 실시간 체크 및 진척도(0~100%)를 업데이트합니다.',
          '✨ [실시간 AI 원어민 표현 첨삭 (Better Way to Say)]: 사용자가 말한 문장을 분석하여 더 세련되고 자연스러운 원어민식 대체 표현, 문법 교정, 억양 팁을 실시간 드롭다운 카드로 즉시 제안합니다.',
          '💡 [실시간 상황별 추천 표현 & 한/영 번역]: 말문이 막힐 때 1탭으로 즉시 활용할 수 있는 추천 표현 칩 및 AI 파트너 답변의 100% 한국어 번역 토글을 제공합니다.',
          '📊 [대화 종료 후 AI 종합 진단 리포트 & 핵심 표현 일괄 저장]: 말하기 유창성, 문법 정확도, 어휘력, 미션 완수 점수와 함께 대화 중 체득한 핵심 문장을 내 문장장에 1초 만에 일괄 추가할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.6.0',
    date: '2026-09',
    isLatest: false,
    tagline: '원어민 vs 사용자 발음 파형 실시간 오버레이(겹침) 시각화 레이어 및 음절별 오차 진단 피드백 시스템 탑재',
    highlights: [
      {
        category: '🎙️ 파형 오버레이(Overlay) 겹침 시각화 & 음절별 오차 피드백 (Waveform Overlay & Syllable Diagnostics)',
        items: [
          '✨ [실시간 파형 오버레이 레이어]: AI 원어민 표준 파형(청록색)과 사용자의 실시간/녹음 음성 파형(초록/장미색)을 단일 캔버스에 1:1로 겹쳐서 투명도와 함께 렌더링하여 강세와 억양의 일치 여부를 한눈에 직관적으로 비교할 수 있습니다.',
          '🔍 [음절별 음향 오차 구간 자동 음영 하이라이트]: 표준 발음과 사용자 발음의 진폭 차이가 큰 영역에 주황/빨간색 디프(Diff) 음영을 자동으로 표시하여 부정확한 발음 구간을 시각적으로 인지할 수 있습니다.',
          '⚡ [음절별 정밀 진단 칩 & 맞춤 코칭]: 단어/문장의 각 음절(Syllable)을 분할하여 상태(일치, 강세 부족, 과도한 강세, 발음 부정확)를 뱃지로 제공하며, 음절 클릭 시 맞춤형 조음 피드백과 진폭 피크 비교 수치를 즉시 안내합니다.',
          '🔄 [오버레이 뷰 / 상하 2단 뷰 자유 전환]: 발음 클리닉 모달 및 파형 비교기에서 오버레이 겹침 뷰와 클래식 2단 나란히 뷰를 자유롭게 전환하여 다각도로 발음을 훈련할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.5.1',
    date: '2026-09',
    isLatest: false,
    tagline: '직접 PCM 오디오 버퍼 기반 VAD 파형 추출 및 모바일 발음 파형 디코딩 안정화',
    highlights: [
      {
        category: '🎙️ 모바일 브라우저 음성 파형 렌더링 & VAD 안정화 (Direct PCM Audio Pipeline)',
        items: [
          '⚡ [직접 PCM 버퍼 추출 파이프라인]: 브라우저별 `decodeAudioData` 지원 편차로 인한 파형 미출력 문제를 해결하기 위해, 실시간 녹음 스트림에서 직접 PCM Float32 오디오 버퍼를 수집 및 정제하여 즉각 파형에 반영하도록 개선했습니다.',
          '🔄 [제로 레이턴시 VAD 음성 파형 렌더링]: 녹음 완료 즉시 별도의 비동기 오디오 디코딩 대기 없이 정제된 64개 정규화 파형 데이터와 16-bit PCM WAV 클립을 UI에 완벽 동기화합니다.',
          '🛡️ [인라인 파형·발음 모달·쉐도잉 게임 동기화]: 인라인 파형 비교기, 발음 클리닉 모달, 쉐도잉 게임 전반에 걸쳐 녹음 완료 시 파형 누락 없이 안정적으로 원어민 음성과 사용자 음성을 비교할 수 있도록 개선되었습니다.',
        ],
      },
    ],
  },
  {
    version: '3.5.0',
    date: '2026-09',
    isLatest: false,
    tagline: '단어·문장 길이에 맞춘 스마트 무음 감지(VAD) 기반 녹음 자동 종료 시스템 탑재',
    highlights: [
      {
        category: '⏱️ 단어/문장 맞춤형 스마트 무음 감지 및 원터치 자동 종료 (Smart VAD Auto-Stop)',
        items: [
          '🎯 [길이별 적응형 무음 기준 적용]: 단일 단어(발화 시작 3.0초, 발화 완료 후 1.1초), 짧은 구문(시작 3.6초, 완료 후 1.4초), 긴 문장(시작 4.5초, 완료 후 1.8초)의 발화 템포를 지능적으로 분석하여 최적의 대기 시간을 동적으로 산출합니다.',
          '🤖 [발화 완료 시 자동 정지 & 즉시 채점]: 마이크를 켜고 발음을 마치면 수동으로 정지 버튼을 누를 필요 없이 무음 감지를 통해 녹음이 자동 완료되고 정밀 일치도 점수가 산출됩니다.',
          '✨ [전 영역 일관 적용]: 단어/문장 카드 하단 인라인 파형 비교기, 전문 발음 클리닉 모달, 100dvh 문장 쉐도잉 게임 전체에 동일한 무음 감지 자동 완료 로직이 완벽하게 연동되었습니다.',
          '📊 [파형 분석기 지표 바 연동]: 파형 모니터 상에 현재 단어/문장의 무음 감지 기준 대기 시간과 실시간 VAD 활성 배지가 시각화되어 제공됩니다.',
        ],
      },
    ],
  },
  {
    version: '3.4.0',
    date: '2026-09',
    isLatest: false,
    tagline: '음성 활성 감지(VAD) 기반 실제 발화 음성 구간 자동 추출 및 정밀 파형 비교 시스템 탑재',
    highlights: [
      {
        category: '🎙️ VAD 음성 활성 감지 & 무음 자동 정제 (Voice Activity Detection)',
        items: [
          '✨ [실제 목소리 구간만 자동 추출]: 녹음 시 발생하는 앞뒤 불필요한 대기 무음(Silence)과 마이크 잡음을 RMS 에너지 및 적응형 임계값 알고리즘으로 분석하여, 실제 음성이 들어간 구간(Active Speech)만 정확하게 발췌합니다.',
          '🎵 [16-bit PCM WAV 무음 정제 재생]: 발화 시작과 끝에 부드러운 여유(Pre-roll 100ms, Post-roll 150ms) 및 어절 간 끊김 방지(Hangover 300ms)를 적용하여 온전한 16-bit PCM WAV 오디오로 변환, [내 음성 듣기] 시 지루한 앞뒤 무음 없이 내 목소리만 즉시 재생됩니다.',
          '📊 [발화 속도 & 타이밍 메트릭 정밀 대조]: 실제 발화 소요 시간과 제거된 무음 길이를 실시간 뱃지로 안내하며, 원어민 표준 발음 속도(1.0x 템포) 대비 적정 발화 속도인지를 정밀 측정합니다.',
        ],
      },
    ],
  },
  {
    version: '3.3.0',
    date: '2026-09',
    isLatest: false,
    tagline: '단어 및 문장 카드 하단 인라인(아코디언) 원어민 vs 내 발음 실시간 파형 비교 인터페이스 탑재',
    highlights: [
      {
        category: '🎙️ 카드 하단 인라인(아코디언) 실시간 파형 비교 (Zero-Disruption Waveform)',
        items: [
          '✨ [카드 하단 즉각 펼침/접기]: 단어 카드 및 문장 카드의 [🎙️ 파형 비교 ⌄] 버튼을 누르면 화면 전환이나 모달 팝업 없이 카드 바로 아래에 AI 원어민 vs 내 발음 파형 분석기가 부드럽게 펼쳐집니다.',
          '🎧 [원어민 음성 & 음절 강세 시각화]: [원어민 발음 듣기] 재생 시 음절별 강세(Stress)와 음향 피크를 반영한 기준 파형이 실시간으로 동기화 애니메이션됩니다.',
          '🗣️ [실시간 마이크 파형 & 듀얼/오버레이 분석]: 내 목소리를 녹음하면 Web Audio API 분석기를 통해 실시간 음성 파형이 그려지며, 녹음 완료 후 내 목소리 다시 듣기 및 발음 일치도 점수를 즉시 확인할 수 있습니다.',
          '🔄 [스마트 포커스 & 단일 카드 녹음 보장]: 다른 카드의 파형을 펼치면 기존 열려있던 카드가 자동으로 닫혀 오디오 및 마이크 충돌 없이 깔끔하고 쾌적하게 쉐도잉을 진행할 수 있습니다.',
        ],
      },
    ],
  },
  {
    version: '3.2.0',
    date: '2026-09',
    isLatest: false,
    tagline: 'Gemini 3.6 / 3.8 Flash 최신 AI 모델 엔진 전면 업그레이드 및 무결함(Zero-Failure) 언어 분석 폴백 탑재',
    highlights: [
      {
        category: '🤖 Gemini AI 엔진 전면 업그레이드 (Gemini 3.6 / 3.8 Flash)',
        items: [
          '⚡ [deprecated 모델 교체]: 구형 gemini-2.5-flash 지원 중단(404 에러)을 해결하고, 구글 권장 최신 고성능 모델인 `gemini-3.6-flash`, `gemini-3.8-flash`, `gemini-flash-latest`로 전체 백엔드 API 전면 전환',
          '🔄 [다단계 지능형 모델 폴백(Candidate Chain)]: API 호출 시 특정 모델 엔드포인트에 일시적 장애나 404가 발생하더라도 차세대 모델로 즉각 연속 시도하는 자동 복구 파이프라인 구현',
        ],
      },
      {
        category: '🛡️ 무결함(Zero-Failure) 오프라인 언어 분석 & 뉘앙스 해설 엔진',
        items: [
          '💡 [교육부 3,000 DB 기반 정밀 해설]: 외부 API 네트워크 지연이나 키 권한 오류 시에도 중단 없이 표준 IPA 발음 기호, 핵심 어휘 품사 분석, 원어민 억양 및 연음 쉐도잉 팁을 0.05초 만에 즉시 제공',
          '📚 [스마트 어휘 및 맞춤 목표 복원]: AI 맞춤 단어 생성 및 자기계발 목표 추천 요청 시 교육부 표준 커리큘럼에서 난이도별 최적 어휘와 체계적 루틴을 자동 추천하여 언제나 100% 정상 작동 보장',
          '⏱️ [사전 검색 타임아웃 안전망]: 외부 공개 사전 API(FreeDictionary, Wiktionary) 호출에 3초 비동기 중단 신호(AbortSignal)를 적용하여 검색 지연 및 멈춤 현상 원천 해결',
        ],
      },
    ],
  },
  {
    version: '3.1.0',
    date: '2026-09',
    isLatest: false,
    tagline: '모바일 하단 연속 재생 플레이어 메뉴 레이아웃 전면 슬림화 및 원라인(Single-line) 터치 컨트롤 개편',
    highlights: [
      {
        category: '📱 하단 재생 메뉴 슬림화 & 텍스트 줄바꿈 제거 (Clean Bottom Bar)',
        items: [
          '✨ [원라인 터치 버튼 정렬]: 좁은 스마트폰 화면에서 "다시/재생", "한글 뜻/ON", "발음/연습"으로 줄바꿈되던 5단 버튼을 가로 1줄 원라인 레이아웃으로 전면 개편',
          '⚡ [직관적인 상태 라벨]: 불필요하게 긴 텍스트를 간결한 [재생 / 일시정지], [한글 ON/OFF], [발음 쉐도잉]으로 정돈하여 터치 가독성 극대화',
          '✕ [플레이어 즉각 종료(X) 버튼]: 듣기 학습 완료 시 1탭으로 오디오 재생 중지 및 하단 바를 깔끔하게 닫을 수 있는 종료 버튼 추가',
          '🔽 [플로팅 미니 플레이어(Pill) 모드]: 플레이어를 최소화하면 화면 하단에 콤팩트한 1줄 플로팅 알약 형태로 축소되어 카드 가림 없이 배경 연속 청취 지원',
          '🛡️ [화면 하단 스크롤 안전 여백]: 플레이어가 켜져 있어도 가장 아래쪽 카드와 버튼이 플레이어에 가려지지 않도록 뷰포트 하단 동적 세이프 패딩 적용',
        ],
      },
    ],
  },
  {
    version: '3.0.0',
    date: '2026-09',
    isLatest: false,
    tagline: '단어 및 문장 한국어 뜻/해석 100% 정밀 보정 및 영어 중복 표기 원천 차단',
    highlights: [
      {
        category: '🇰🇷 단어 뜻 & 문장 해석 한국어 완벽 전수 정비 (Zero English in Korean Meaning)',
        items: [
          '🎯 [교육부 3,000 DB 전수 정비]: 174개 항목의 영어 중복/파생 표기(예: calculator의 관련 어휘 등)를 표준 한국어 뜻(예: 계산기)으로 100% 교체 완료',
          '📖 [실용 예문 및 자연스러운 한국어 번역]: 기계식 템플릿 문장을 24종 핵심 어휘 대상 고품질 실생활 영어 예문 및 매끄러운 한국어 해석으로 전면 개편',
          '🛡️ [기존 로컬 캐시 자동 치료 (Self-Healing)]: 이미 브라우저에 저장된 학습 데이터도 앱 실행 즉시 결함을 자동 감지하여 100% 한국어 정의로 자동 마이그레이션 및 영구 저장',
          '⚡ [4단계 한국어 의미 보호 파이프라인]: 학습 카드, 13종 미니게임, 사전 검색, AI 생성기 전반에 교육부 3,000 표준 한글 사전 룩업을 강제 적용하여 영어가 뜻 자리에 노출되는 현상 원천 봉쇄',
        ],
      },
    ],
  },
  {
    version: '2.9.9',
    date: '2026-09',
    isLatest: false,
    tagline: '갑작스런 앱 종료/웹 닫힘 시 [4중 무손실 데이터 안전 보존(Zero-Data-Loss Engine)] 탑재',
    highlights: [
      {
        category: '🛡️ 갑작스런 앱/웹 종료 시 무손실 데이터 보존 (Zero-Data-Loss)',
        items: [
          '⚡ [Page Lifecycle 4중 동기적 플러시]: beforeunload, pagehide, visibilitychange(hidden), freeze 이벤트 발생 즉시 0.01초 내 단어/예문/목표/이력 동기화',
          '📱 [모바일 홈 버튼 & 화면 꺼짐 완벽 대응]: 스마트폰에서 다른 앱으로 전환되거나 전원이 꺼질 때도 즉시 상태 스냅샷 저장',
          '🔄 [통합 비상 복구 스냅샷 (Crash Recovery)]: 비정상 종료 후 앱 재실행 시 이전 세션의 모든 학습 데이터가 손실 없이 100% 자동 복구',
          '💾 [원자적 이중화 저장 (Atomic Backup)]: 주 저장소 키와 비상 백업 원장을 실시간 동기화하여 파일 손상 방지',
        ],
      },
    ],
  },
  {
    version: '2.9.8',
    date: '2026-09',
    isLatest: false,
    tagline: '사용자 정보 및 학습 데이터 [100% 온디바이스(On-Device) 로컬 장치 저장 & 파일 백업] 강화',
    highlights: [
      {
        category: '💾 사용자 정보 & 프로필 장치 로컬 저장 (On-Device Storage)',
        items: [
          '🔒 [단독 샌드박스 보관]: 외부 서버 전송 없이 100% 사용자의 스마트폰/PC 로컬 스토리지에 안전하게 독립 저장',
          '⏱️ [실시간 장치 저장 상태 & 타임스탬프]: 최근 장치 저장 일시, 누적 동기화 횟수, 기기 내 스토리지 사용 용량 실시간 모니터링',
          '📥 [내 기기에 프로필 파일 저장 (.json)]: 기기 다운로드 폴더로 프로필 정보를 원클릭 JSON 파일로 내보내기/저장 지원',
          '📤 [장치에서 프로필 파일 불러오기]: 다른 기기나 브라우저에서 저장된 프로필 JSON 파일을 1초 만에 즉각 복원',
          '🛡️ [다중 스냅샷 안전 백업]: 로컬스토리지 주 저장소 및 비상 복구용 백업 스냅샷 자동 이중화',
        ],
      },
    ],
  },
  {
    version: '2.9.7',
    date: '2026-09',
    isLatest: false,
    tagline: '메인 화면 [퀵 액션 위젯(Quick-Action Widgets)] 바 탑재로 원탭 즉시 학습 지원',
    highlights: [
      {
        category: '⚡ 1초 퀵 액션 위젯 바 (Quick-Action Widgets)',
        items: [
          '📖 [단어 복습]: 클릭 한 번으로 전체 단어장 및 3,000 DB 탐색 뷰로 즉시 이동',
          '🎙️ [발음 섀도잉]: 오늘의 대표 어휘 또는 AI 파형 발음 대결 모달 1탭 즉각 호출',
          '🎮 [1분 스피드 게임]: 13종 게이미피케이션 챌린지 모드로 즉각 점프',
          '🔥 [오늘의 3분 퀘스트]: 실시간 일일 진척도 바(0/3) 및 퀘스트 모달 원터치 연동',
        ],
      },
    ],
  },
  {
    version: '2.9.6',
    date: '2026-09',
    isLatest: false,
    tagline: 'iOS & Android 맞춤형 [홈 화면에 추가(PWA) 전체화면 웹앱 시각 가이드] 컴포넌트 탑재',
    highlights: [
      {
        category: '📱 OS 맞춤형 홈 화면 추가 시각 가이드 (Add to Home Screen)',
        items: [
          '🍎 [iOS Safari 3단계 비주얼 가이드]: 사파리 하단 공유 버튼(↑) → 홈 화면에 추가(+) → 우측 상단 추가까지 직관적인 단계별 일러스트 안내',
          '🤖 [Android Chrome/Samsung 2단계 가이드]: 우측 상단 더보기(⋮) → 앱 설치/홈 화면 추가로 갤럭시 및 안드로이드 기기 1초 추가 지원',
          '💻 [PC / Mac 데스크톱 웹앱 가이드]: 크롬/엣지 주소창 우측 앱 설치 아이콘으로 독립 윈도우 창 실행 지원',
        ],
      },
      {
        category: '⚡ 주소창 없는 100% 전체화면 (Standalone) 최적화',
        items: [
          '🖥️ [Zero Browser UI]: 브라우저 상하단 주소창과 내비게이션 바가 완전히 사라져 100dvh 네이티브 앱 경험 제공',
          '🛡️ [데이터 보존 & 오프라인 캐시]: 단독 웹앱 샌드박스로 로컬 단어장, 오디오 캐시, 연속 스트릭 안정적 보존',
          '⚡ [원터치 직접 설치 트리거]: 브라우저 PWA 인스톨 이벤트(beforeinstallprompt) 감지 시 모달 내에서 원클릭으로 즉시 설치 프롬프트 호출',
        ],
      },
    ],
  },
  {
    version: '2.9.5',
    date: '2026-09',
    isLatest: false,
    tagline: '실사용률 200% 극대화를 위한 [오늘의 3분 퀘스트 & 스마트 습관 루프] 시스템 탑재',
    highlights: [
      {
        category: '🔥 매일 3분 습관 퀘스트 (Daily 3-Min Quest)',
        items: [
          '🎯 [단어 3개 + 발음 1회 + 퀴즈/게임 1회]: 부담스러운 긴 공부 대신 하루 딱 3분으로 완성하는 마이크로 습관 루프 구축',
          '🏆 [연속 달성 스트릭 & 보상 배지]: 매일 완료 시 연속 출석 스트릭 카운트 및 명예 칭호 부여',
          '⚡ [원클릭 즉시 실행]: 퀘스트 모달 내에서 단어 탐색, 발음 대결, 게임으로 즉각 전환',
        ],
      },
      {
        category: '🔔 스마트 일일 푸시 알림 & 홈 화면 PWA 가이드',
        items: [
          '⏰ [시간대별 맞춤 알림]: 오전 출근/등굣길, 점심, 저녁 취침 전 원하는 시간에 학습 리마인더 브라우저 알림 발송',
          '📱 [홈 화면 바로가기 위젯 설치 가이드]: 스마트폰 및 PC 바탕화면에 1초 만에 앱 아이콘을 추가하는 단계별 안내 제공',
        ],
      },
    ],
  },
  {
    version: '2.9.4',
    date: '2026-09',
    isLatest: false,
    tagline: '하단 영역 가림 방지 및 슬림 커스텀 스크롤바(Custom Scrollbar) 최적화',
    highlights: [
      {
        category: '✨ 모달 하단(Footer) 가림 및 잘림 현상 완벽 해결',
        items: [
          '📐 [헤더/탭 1열 슬림화]: 초·중·고 학년 4개 탭을 1열로 압축 배치하여 어휘 목록 스크롤 영역을 극대화',
          '🛡️ [하단 안전 패딩 & min-h-0]: 모달 내부 컨테이너 flex 축소 버그를 해결하고 하단 패딩(pb-4)을 주어 [닫기] 버튼과 마지막 카드가 가려지지 않도록 개선',
        ],
      },
      {
        category: '🎨 초슬림 반투명 커스텀 스크롤바(Custom Scrollbar) 적용',
        items: [
          '🖱️ [5px 슬림 스크롤바]: 답답하고 두꺼운 기본 스크롤바 대신 콘텐츠를 가리지 않는 부드러운 슬림 스크롤바 도입',
          '🌓 [다크/라이트 테마 최적화]: 테마별 배경 대비에 맞추어 스크롤바 트랙과 썸이 은은하게 표시되도록 튜닝',
        ],
      },
    ],
  },
  {
    version: '2.9.3',
    date: '2026-09',
    isLatest: false,
    tagline: '모바일 디바이스 맞춤형 화면 정리 정돈 & 툴바/모달 최적화',
    highlights: [
      {
        category: '🔘 모바일 액션 툴바 반응형 3열 그리드 개편',
        items: [
          '📱 [3열 반응형 그리드]: 모바일 화면에서 [학습옵션&도구], [공식 3,000 DB], [단어 추가] 등의 버튼이 3열로 깔끔하게 정렬',
          '📐 [터치 친화적 UI]: 좁은 스마트폰 화면에서도 글자 줄바꿈이나 깨짐 없이 편안하게 터치할 수 있도록 패딩 및 폰트 크기 최적화',
        ],
      },
      {
        category: '🎛️ [학습 옵션 & 도구] 및 [공식 3,000 DB] 모달 모바일 최적화',
        items: [
          '✨ [모바일 뷰포트 맞춤]: 모바일 88dvh 높이 제한 및 내부 스크롤로 모바일 브라우저 주소창 간섭 방지',
          '📊 [모바일 친화적 탭 & 툴바]: 3,000 DB 다운로드 버튼 2단 그리드화 및 학년 탭/단어 카드 컴팩트 렌더링',
        ],
      },
    ],
  },
  {
    version: '2.9.2',
    date: '2026-09',
    isLatest: false,
    tagline: '학습 옵션 & 도구 설정 및 공식 3,000 DB 창내 화면 정리 정돈 & UI/UX 고도화',
    highlights: [
      {
        category: '🎛️ 학습 옵션 & 도구 설정 모달 탭 분할 및 정돈',
        items: [
          '📐 [3대 세그먼트 탭 구조]: [화면 & 필터], [자동 실행], [백업 & 복원] 탭으로 분리하여 창의 복잡도를 낮추고 직관성 향상',
          '✨ [화면 & 필터]: 뜻 가리기, 교육부 태그 노출, 북마크 전용 모드 및 암기 0~2단계 카드 필터 정돈',
          '🎲 [시작 시 자동 실행]: 스위치 토글, 5대 실행 범위 선택, 1회 즉시 실행 버튼을 독립된 뷰로 쾌적하게 구성',
          '💾 [백업 & 복원]: CSV/JSON 내보내기 및 백업 파일 가져오기 카드 UI 정돈',
        ],
      },
      {
        category: '📚 공식 3,000 DB 보물창고 창내 레이아웃 정돈 & 발음 지원',
        items: [
          '🔊 [단어 발음 듣기 지원]: 3,000 어휘 목록 각 단어 옆 스피커 버튼을 통해 원어민 발음 즉시 청취',
          '📊 [DB 툴바 & 학년 탭 정돈]: 초등/중학/고등 탭과 CSV/JSON 다운로드 버튼의 시각적 통일감 강화',
          '🔍 [검색 & 일괄 추가 바 최적화]: 실시간 검색 결과 개수 및 단어장 일괄 추가 버튼 반응형 정돈',
        ],
      },
    ],
  },
  {
    version: '2.9.1',
    date: '2026-09',
    isLatest: false,
    tagline: '시작 알파벳 (A-Z) 필터: 화면 조화를 위한 접이식(Collapsible) 컴팩트 UI 개편',
    highlights: [
      {
        category: '🔤 접이식(Collapsible) 시작 알파벳 필터',
        items: [
          '📐 [화면 조화 극대화]: 기본 상태에서는 컴팩트한 1줄 상태 바로 표시되어 화면 여백과 단어/문장 카드와의 시각적 균형 유지',
          '📂 [부드러운 서랍식 확장]: [A~Z 선택 ▾] 버튼 또는 상태 배지를 클릭하면 A-Z 알파벳 칩 서랍이 부드럽게 펼쳐짐',
          '⚡ [원클릭 필터 해제 & 실시간 개수]: 특정 알파벳 선택 시 즉각 해제 (✕) 버튼 및 현재 조건에 맞는 단어/문장 개수 실시간 연동',
        ],
      },
    ],
  },
  {
    version: '2.9.0',
    date: '2026-08',
    isLatest: false,
    tagline: '마이크 발음 연습기: AI 원어민 표준 파형 vs 사용자 발음 파형 실시간 1:1 비교 & 마이크 원터치 즉시 전환',
    highlights: [
      {
        category: '🌊 AI 원어민 표준 파형 vs 내 발음 파형 1:1 정밀 대조',
        items: [
          '🤖 [AI 표준 벤치마크 파형]: 문장/단어의 음절 구조, 모음 강세(Stress) 위치, 억양 굴곡을 음향학적으로 분석하여 표준 원어민 파형을 실시간 렌더링',
          '📊 [상하 2단 대조 뷰]: 상단 AI 표준 파형과 하단 사용자 녹음 파형을 나란히 배치하여 음절별 높낮이와 길이를 직관적으로 비교',
          '🌊 [오버레이 겹침 뷰]: AI 기준 곡선 위에 내 목소리 음파를 반투명하게 겹쳐서 오차 영역(빠름/느림, 강세 불일치)을 한눈에 식별',
          '⚡ [정밀 음향 지표]: 리듬·억양 일치율(%), 강세 강조점 위치, 표준 권장 발음 속도 템포(초) 실시간 분석 출력',
        ],
      },
      {
        category: '🔇 마이크 터치 시 AI 음성 즉각 중단 & 무간섭 녹음 시작',
        items: [
          '🎙️ 마이크 아이콘 터치 시 현재 재생 중인 AI 원어민 음성 합성이 지체 없이 즉시 중단되고 마이크 녹음이 깨끗하게 시작',
          '🚫 스피커 출력이 마이크로 재유입되는 오디오 간섭 및 음성 인식 오류를 원천 차단하여 쾌적한 쉐도잉 연습 환경 보장',
        ],
      },
    ],
  },
  {
    version: '2.8.0',
    date: '2026-08',
    isLatest: false,
    tagline: '단어/문장 공부 방식: A~Z 시작 알파벳 선택 & 순차/랜덤 문제 출제 옵션 탑재',
    highlights: [
      {
        category: '🔤 시작 알파벳 A~Z 선택 & 학습 범위 지정',
        items: [
          '🎯 단어장 및 퀴즈/플래시카드 전반에 시작 알파벳(A-Z) 선택기 신설: 특정 알파벳으로 시작하는 단어/문장만 집중적으로 학습 가능',
          '⚡ 퀵 프리셋(A-E, F-J, K-O, P-T, U-Z, 전체 ALL) 지원: 원하는 알파벳 그룹을 원터치로 손쉽게 지정',
          '🔊 알파벳 버튼 탭 시 원어민 음성 즉시 발음 안내 및 실시간 필터링 반영',
        ],
      },
      {
        category: '🔄 순차 방식 vs 🎲 랜덤 방식 문제 출제 옵션',
        items: [
          '🔄 [순차 방식] 출제 모드: 사전 어순(A-Z) 및 등록 순서대로 체계적이고 안정적인 순차 학습 제공',
          '🎲 [랜덤 방식] 출제 모드: 문제 순서를 무작위로 섞어 실전 퀴즈 및 플래시카드, 단어/문장 쉐도잉에서 긴장감 있는 학습 경험 제공',
          '✨ [다시 섞기] 버튼: 랜덤 출제 모드에서 클릭 한 번으로 문제 순서를 언제든 즉시 재배치',
        ],
      },
    ],
  },
  {
    version: '2.7.0',
    date: '2026-08',
    isLatest: false,
    tagline: '옵션: 앱 시작 시 무작위(Random) 모드 자동 실행 기능 & 상단 1-클릭 랜덤 퀵 런처 탑재',
    highlights: [
      {
        category: '🎲 앱 시작 시 랜덤 모드 자동 실행 (Startup Random Launch)',
        items: [
          '⚙️ 학습 옵션 & 프로필 모달 내 [앱 시작 시 랜덤 모드 자동 실행] 토글 옵션 신설: 켜두면 앱 실행/새로고침 시 매번 다른 학습·게임 모드가 무작위로 자동 실행',
          '🎯 5대 랜덤 추첨 범위(Scope) 필터 지원: ① 전체 모드 랜덤 (20종), ② 단어·문장 게임 (13종), ③ 문장 전용 게임 (5종), ④ 퀴즈 & 플래시카드 (4종), ⑤ 일일 행운 & DB 탐색기',
          '✨ 상단 내비게이션 바 [🎲 랜덤 모드] 퀵 런처 버튼 추가: 언제든지 클릭 한 번으로 앱의 다양한 기능을 무작위로 추첨하여 즉시 실행',
          '🔔 랜덤 실행 알림 플로팅 토스트 배너: 어떤 모드가 추첨되어 열렸는지 직관적으로 안내하고 [다시 추첨] 버튼 제공',
          '🚀 단어·문장 미니게임 및 퀴즈 모드 심층 딥링크 연동: 초기 타겟 모드 전달로 화면 전환 즉시 해당 게임이 바로 플레이 가능하도록 최적화',
        ],
      },
    ],
  },
  {
    version: '2.6.0',
    date: '2026-08',
    isLatest: false,
    tagline: '문장 예문 무작위 랜덤 제공 & 오늘의 실전 추천 예문 뽑기 엔진 탑재',
    highlights: [
      {
        category: '🎲 문장 쉐도잉장 실시간 무작위(Random) 셔플 & 예문 탐색기',
        items: [
          '🎲 오늘의 실전 랜덤 예문 추천 카드: 500+ 예문 풀에서 엄선된 문장을 원클릭으로 뽑아 원어민 음성, 무한 반복 청취, 쉐도잉 테스트, AI 문맥 해설까지 즉시 학습',
          '🔀 문장 목록 무작위 셔플 정렬: [🎲 랜덤 순서] 토글 활성화 시 전체 문장을 무작위 순서로 재배열하여 고정된 어순에 의존하지 않는 실전 학습 지원',
          '🔄 실시간 재셔플(다시 섞기) 버튼: 셔플 활성 상태에서 버튼 클릭 한 번으로 문장 목록을 즉시 새로운 무작위 순서로 재배치',
          '🎮 학생 단어·문장 게임 5종 랜덤 출제 연동: 문장 조립, 청취 빈칸, 스피드 문장 퀴즈, 진위 판별, 쉐도잉 챌린지 전반에 실시간 랜덤 풀 완벽 연동',
        ],
      },
    ],
  },
  {
    version: '2.5.0',
    date: '2026-08',
    isLatest: false,
    tagline: '문장 게임 전용 500+ 고품질 다양한 실전 예문 데이터베이스 전격 탑재',
    highlights: [
      {
        category: '📚 초등·중학·고등/수능·실생활 6대 영역별 500+ 실전 예문 구축',
        items: [
          '🌟 초등 필수 실생활 예문: 학교 일과, 가족, 친구, 취미, 음식, 계절, 동물, 감정 등 자연스럽고 실용적인 기초 표현',
          '🔬 중학 교과서 핵심 문맥 예문: 과학 탐구, 역사, 예술, 글로벌 문화, 환경 보호, 기술 혁신, 우정/진로 등 풍부한 문맥',
          '🎓 고등·수능 (EBS) 심층 지문 예문: 인문학, 사회과학, 생태계, 심리학, 철학, 뇌과학, 경제 등 수능/모의고사 빈출 구문',
          '✈️ 실생활 테마 3종: 여행/공항 회화, 비즈니스/이메일 실무, 필수 원어민 관용구(Idioms) 예문 총망라',
          '🎲 문장 게임별 랜덤 셔플 & [건너뛰기] 지원: 문장 조립, 청취 빈칸, 문장 판별, 쉐도잉 챌린지 시 다채로운 예문 무작위 제공',
          '💡 문맥(Context) 설명 및 핵심 어휘 분해 완비 & 레거시 반복 템플릿 문장 완벽 정제',
        ],
      },
    ],
  },
  {
    version: '2.4.1',
    date: '2026-08',
    isLatest: false,
    tagline: '(교육부 필수 어휘) 노출 조정 옵션 신설 (기본값: OFF / 꺼짐)',
    highlights: [
      {
        category: '🎓 (교육부 필수 어휘) 노출 커스텀 옵션 (기본값: OFF)',
        items: [
          '⚙️ 학습 옵션 내 전용 토글 지원: [학습 옵션 & 도구 설정] ➔ [1. 화면 및 암기 테스트 옵션] 내 [(교육부 필수 어휘) 표시] 토글 카드 신설',
          '🔒 기본값 꺼짐(OFF) 적용: 기본 상태에서는 단어 뜻 및 예문 해석 내 redundant한 (교육부 필수 어휘) 문구를 깔끔하게 숨김 처리',
          '✨ 켜짐(ON) 시 뱃지 & 태그 활성화: 옵션을 켜면 [🎓 교육부 필수] 전용 뱃지와 교육부 필수 어휘 라벨이 활성화되어 시각적으로 직관적 확인 가능',
          '💾 로컬 스토리지 영구 저장: 사용자 설정(wordloop_show_edu_tag)을 브라우저에 보존하여 재접속 시에도 유지',
          '🔄 단어 카드, 문장 쉐도잉 카드, 교육부 3,000 DB 탐색기 전체 동기화 적용',
        ],
      },
    ],
  },
  {
    version: '2.4.0',
    date: '2026-08',
    isLatest: false,
    tagline: '쉐도잉 발음 판정 실시간 음파 파형(Audio Waveform) 및 음성 억양 진폭 시각화 탑재',
    highlights: [
      {
        category: '🌊 실시간 음파 파형(Audio Waveform) 시각화 엔진',
        items: [
          '🎙️ 실시간 Web Audio API 주파수 분석(AnalyserNode): 마이크로 발음할 때 목소리의 주파수 진폭과 음파를 실시간 그라데이션 파형 캔버스로 시각화',
          '📊 녹음 음성 파형(Amplitude Waveform) 복원 & 탐색: 내가 녹음한 음성 파일의 진폭 데이터를 50개 구간으로 추출하여 실제 음파 형태로 렌더링',
          '🎧 내 목소리 재생 시 실시간 파형 프로그레스 트래킹: [내 목소리 듣기] 시 재생 위치에 맞춰 파형 바가 초록색으로 동기화 진행',
          '💡 발음 진폭 & 연음 가이드: 파형의 높낮이(성량 및 강세/Stress)와 파형의 연속성(연음/Linking)을 직관적으로 확인하여 억양 개선 가능',
          '🔄 문장 쉐도잉 챌린지 및 발음 측정 모달 전체 연동',
        ],
      },
    ],
  },
  {
    version: '2.3.1',
    date: '2026-08',
    isLatest: false,
    tagline: '문장 오류 & 진위 판별 게임 정오답 판정 해설 및 오답/정답 문장 대조 시각화 개선',
    highlights: [
      {
        category: '🕵️ 문장 진위 판별 정오답 명확화 & 시각 대조 피드백',
        items: [
          '🎯 정상 문장(True) vs 오류 문장(False) 상태 명확화: 문제가 원래 오류가 없는 정상 문장인 경우 "오류가 없는 올바른 정상 문장"임을 명시하여 오답 판정 시 원문과 동일 문장이 출력되어 생기던 혼선 원천 차단',
          '🔍 오류 문장(False) 오답/정답 1:1 대조 박스: 제시된 오답 문장(취소선)과 실제 올바른 원문(강조)을 나란히 배치하여 왜 틀렸는지 직관적으로 확인',
          '💡 오류 발생 원인 및 단어 치환 상세 해설 제공: 어떤 단어가 잘못 바뀌었는지 구체적인 이유와 함께 원어민 발음 즉시 듣기 지원',
          '🏷️ 내 선택(⭕/❌) vs 실제 정답(⭕/❌) 실시간 뱃지 비교 표시',
        ],
      },
    ],
  },
  {
    version: '2.3.0',
    date: '2026-08',
    isLatest: false,
    tagline: '쉐도잉 발음 판정 사용자 발음 눈으로 직접 확인하는 시각 대조 및 음성 녹음 재생 기능 추가',
    highlights: [
      {
        category: '🎙️ 사용자 발음 시각 확인 & 정밀 대조 시스템',
        items: [
          '🗣️ 내가 실제로 말한 발음 시각화: 음성 엔진이 인식한 실제 발음 텍스트를 단어별로 토큰화하여 목표 원문과 나란히 시각적으로 대조 확인',
          '🎯 단어별 일치/오류 상태 판정: 일치 단어(초록색 ✅)와 미인식/발음 불일치 단어(빨간색 ⚠️)를 직관적으로 구분 표시',
          '🔊 단어별 원어민 표준 발음 즉시 듣기: 원문 단어 칩을 클릭하면 해당 단어의 정확한 표준 발음을 즉시 재생하여 취약한 단어 집중 교정 지원',
          '📊 비주얼 뷰 & 정밀 대조표 듀얼 모드: 시각적 뱃지 뷰와 테이블 형태의 정밀 비교표를 자유롭게 전환하여 발음 정확도 분석',
        ],
      },
      {
        category: '🎧 내 실제 목소리 녹음 & 즉시 다시 듣기',
        items: [
          'MediaRecorder를 통한 사용자 실제 목소리 캡처 및 [내 목소리 다시 듣기] 원터치 재생 지원',
          '원어민 표준 음성과 내 실제 발음 음성을 번갈아 들으며 억양 및 발음 차이를 귀로도 정밀하게 비교',
          '실시간 음성 인식 중(Live Transcript) 말하는 단어가 실시간으로 화면에 떠오르는 라이브 자막 피드백 제공',
        ],
      },
      {
        category: '💡 문장별 발음 & 연음 핵심 가이드 가이드 탑재',
        items: [
          '문장에 포함된 주요 발음 규칙(TH 발음, R/L 구별, V/F 마찰음, -tion 접미사, 자음+모음 연음 규칙)을 한눈에 확인할 수 있는 발음 팁 토글 지원',
        ],
      },
    ],
  },
  {
    version: '2.2.0',
    date: '2026-08',
    isLatest: false,
    tagline: '신규 문장 학습 게임 5종 전격 출시 & 게임 천국 단어/문장 듀얼 허브 개편',
    highlights: [
      {
        category: '💬 신규 문장 게임 5종 완벽 탑재',
        items: [
          '🧩 문장 어순 블록 조립: 흩어진 단어 청크 블록을 어순에 맞게 클릭/탭하여 완성도 높은 영어 문장을 완성하는 어순 빌더 게임',
          '🎧 리스닝 청취 빈칸 채우기: 원어민 음성을 듣고 문맥상 핵심 빈칸에 알맞은 단어를 고르는 인터랙티브 받아쓰기 챌린지',
          '⚡ 스피드 문장 완성 퀴즈: 30초 타임어택 동안 제시된 한글 뜻에 맞는 정확한 영어 문장을 연속으로 맞추는 순발력 퀴즈',
          '🕵️‍♂️ 문장 오류 & 진위 판별: 제시된 문장의 문법/어휘 오류 및 한글 번역 일치 여부를 O/X로 판별하는 에러 헌터 챌린지',
          '🎙️ 쉐도잉 발음 판정 챌린지: 원어민 소리를 듣고 마이크로 직접 따라 말하면 실시간으로 단어별 정확도 및 별점 점수를 채점해주는 AI 스피킹 트레이너',
        ],
      },
      {
        category: '🎮 게임 천국 단어(8종) / 문장(5종) 듀얼 탭 허브 개편',
        items: [
          '게임 천국 메인 화면에서 [단어 게임 (8종)]과 [문장 게임 (5종)]을 상단 탭으로 손쉽게 전환할 수 있는 직관적인 듀얼 카탈로그 허브 구현',
          '모든 문장 게임에서 초등/중학/고등·수능/전체 학년별 교육과정 문장과 사용자 커스텀 문장을 완벽하게 연동',
          '각 게임별 최고 점수 로컬스토리지 자동 기록 및 학습 숙련도(0/1/2단계) 실시간 반영',
        ],
      },
      {
        category: '✏️ 스펠링 완성 퀴즈 가독성 및 UI 시각성 대폭 향상',
        items: [
          '스펠링 완성 퀴즈 조립 슬롯과 하단 알파벳 후보 블록의 크기 및 폰트를 대폭 확대하여 모바일과 태블릿에서 터치 및 시인성 극대화',
          '하단에 해당 단어의 실제 활용 예문(Example Sentence)과 한국어 해석을 돋보이게 표시하여 단어 문맥 학습 효과 증대',
        ],
      },
    ],
  },
  {
    version: '2.1.0',
    date: '2026-08',
    isLatest: false,
    tagline: '태블릿(iPad/Galaxy Tab) 뷰 상단 네비게이션 메뉴 및 모바일 퀵바 UI 정돈',
    highlights: [
      {
        category: '📱 태블릿 뷰(768px~1024px) 상단 네비게이션 최적화',
        items: [
          '태블릿 화면(iPad, 안드로이드 태블릿, 서피스 등)에서 7개 탭 메뉴가 한 줄에 완벽히 정렬되도록 패딩, 폰트 스케일 및 레이블을 컴팩트 반응형으로 전면 정돈',
          '화면 너비에 따라 보조 수식어(1·2·5, /카드, 초·중·고 등)를 지능적으로 토글하여 줄바꿈이나 버튼 찌그러짐 현상 원천 차단',
          '우측 상단 1인 프로필, API Key, 패치노트, 다크모드 아이콘의 마진과 배치를 정밀하게 재배열하여 깔끔하고 세련된 상단바 디자인 완성',
          '모바일 하단 네비게이션 퀵바에 통계 탭을 포함한 7개 핵심 메뉴를 균형 잡힌 아이콘 그리드로 정돈하여 엄지손가락 한 번으로 쾌적하게 이동 가능',
        ],
      },
    ],
  },
  {
    version: '2.0.9',
    date: '2026-08',
    isLatest: false,
    tagline: '단어 짝맞추기 2번째 카드 고속 클릭 음성 재생 오류·셔플 후 내용 소실 버그 해결 & 카드 가독성 대폭 개선',
    highlights: [
      {
        category: '🃏 단어 짝맞추기 핵심 인터랙션 & 음성 재생 안정화',
        items: [
          '2번째 카드를 빠른 속도로 연속 클릭할 때 브라우저 Web Speech 엔진의 캔슬 락 현상으로 단어 발음이 재생되지 않던 문제를 비동기 안전 디스패치 방식으로 완전 해결',
          '영어 단어 카드 터치 시 및 짝맞춤 성공 시 정확하고 깨끗하게 원어민 발음이 즉각 출력되도록 음성 재생 강화',
          '셔플 기능 사용 시 React 상태 클로저 버그로 카드 내용이 사라지거나 빈 카드로 변하던 문제를 Fisher-Yates 카드 위치 스왑 알고리즘으로 전면 개편하여 완벽 해결',
          '카드 수가 10장~20장으로 늘어났을 때 고정 높이 제약으로 카드 글자가 잘리거나 보이지 않던 현상을 동적 반응형 그리드 & min-height 구조로 전면 개편하여 모든 화면에서 완벽한 가독성 확보',
        ],
      },
    ],
  },
  {
    version: '2.0.8',
    date: '2026-08',
    isLatest: false,
    tagline: '발음 & 음성 회상 정답 확인 후 다시 듣기 오류 수정 및 개별 발음/예문/한글 재생 컨트롤 탑재',
    highlights: [
      {
        category: '🎙️ 발음 & 음성 회상 학습 음성 재생 안정화',
        items: [
          '정답 확인(단어 공개) 후 다시 듣기 시 다음 단어의 음성이 나오는 현상을 완벽히 해결하고 현재 학습 단어 발음이 즉시 단독 재생되도록 수정',
          '정답 공개 전에는 단어의 영어 발음만 재생되도록 하여 한글 뜻 스포일러를 방지',
          '정답 공개 카드 내에 [단어 다시 듣기], [예문 듣기], [한글 뜻 듣기] 전용 재생 버튼을 탑재하여 세밀한 청취 복습 지원',
          '정답 공개 전 미암기/승급 선택 버튼을 감추고 정답 확인 후 평가하도록 플로우를 정돈하여 의도치 않은 다음 단어 넘어감 방지',
        ],
      },
    ],
  },
  {
    version: '2.0.7',
    date: '2026-08',
    isLatest: false,
    tagline: '퀴즈 및 단어 게임 카탈로그 메뉴 한 화면(One-Screen) 집약 개편 & UI 정돈',
    highlights: [
      {
        category: '📐 퀴즈 & 단어 게임 메뉴 한 화면(One-Screen) 최적화',
        items: [
          '8종 스마트 퀴즈 및 8종 단어 게임 선택 메뉴를 스크롤 없이 한눈에 볼 수 있도록 4열 컴팩트 그리드(2x4)로 정돈',
          '헤더 배너 및 학년별 탭의 여백과 높이를 정교하게 축소하여 모바일·태블릿·PC 모든 환경에서 첫 화면에 전체 메뉴가 한눈에 표시되도록 개선',
          '카드별 시각적 뱃지, 설명 텍스트, 학습 시작 버튼을 컴팩트하면서도 선명하게 다듬어 직관적인 탐색 경험 제공',
        ],
      },
    ],
  },
  {
    version: '2.0.6',
    date: '2026-08',
    isLatest: false,
    tagline: 'Windows 폴더 경로 공백 및 특수문자 대응 크로스 플랫폼 빌드 스크립트 안정화',
    highlights: [
      {
        category: '🪟 Windows CMD 빌드 경로 공백 및 특수문자 완전 대응',
        items: [
          '프로젝트 폴더명에 공백, 하이픈(-), 한글 등이 포함되어 있어도 오류 없이 빌드되도록 `scripts/build-web.js` 보호 러너 도입',
          '모든 Windows 배치 파일(`build-all.bat`, `build-pc.bat`, `build-android.bat`) 경로 처리 개선 및 DOS CRLF 개행 인코딩 보장',
          'Windows 환경에서 PC(Electron) 및 안드로이드(Capacitor) 원클릭 빌드 완벽 호환성 확보',
        ],
      },
    ],
  },
  {
    version: '2.0.5',
    date: '2026-08',
    isLatest: false,
    tagline: '스펠링 완성 퀴즈 예시 알파벳 블록 및 입력 슬롯 시인성·터치 크기 대폭 확대',
    highlights: [
      {
        category: '✏️ 스펠링 완성 퀴즈 블록 UI 시인성 대폭 개선',
        items: [
          '하단 선택 가능 알파벳 블록 크기를 48px~60px(글꼴 20px~24px)로 대폭 확대하여 터치 및 가독성 최적화',
          '상단 단어 조합 슬롯 크기 및 정답/오답 뱃지 크기를 균형감 있게 확대하여 시원한 입력 경험 제공',
        ],
      },
    ],
  },
  {
    version: '2.0.4',
    date: '2026-08',
    isLatest: false,
    tagline: '알파벳 방울 터뜨리기 방울 간 2D 탄성 충돌(Bubble-to-Bubble Elastic Collision) 물리 엔진 탑재',
    highlights: [
      {
        category: '🫧 방울 간 상호 탄성 충돌 피직스 구현',
        items: [
          '부유하는 방울끼리 서로 부딪히면 2D 탄성 충돌(Elastic Collision) 법칙에 따라 반사 각도와 운동량이 교환되어 튕겨 나가는 피직스 구현',
          '오답 방울 피격 등으로 가속된 방울이 다른 방울과 부딪히면 당구공처럼 연쇄 충돌(Chain Reaction)을 일으키며 에너지 전달',
          '방울 겹침 방지 밀어내기(Separation Push-Back) 및 고에너지 충돌 시 스파크(⚡) 이펙트 연출',
        ],
      },
    ],
  },
  {
    version: '2.0.3',
    date: '2026-08',
    isLatest: false,
    tagline: '알파벳 방울 터뜨리기 오답 방울 고속 탄성 튕김(Ricochet & Bounce) 피직스 탑재',
    highlights: [
      {
        category: '🎈 방울 팡 오답 방울 360도 무작위 튕김 비행',
        items: [
          '순서에 맞지 않는 오답 방울 클릭 시 사라지지 않고 360도 무작위 각도로 강력한 추진력을 받아 빠르게 튕겨 날아가는 피직스 구현',
          '벽면 탄성 충돌(Elastic Boundary Bounce) 및 공기 저항 감속을 통해 역동적으로 화면을 튕긴 후 안정적인 부유 속도로 감속',
          '오답 피격 시 붉은색 네온 링 강조 효과 및 💥 -10 파티클 연출로 생생한 물리 타격감 제공',
        ],
      },
    ],
  },
  {
    version: '2.0.2',
    date: '2026-08',
    isLatest: false,
    tagline: '영단어 크로스워드 가상 키패드 기본 접힌 상태(Collapsed by Default) 시작 적용',
    highlights: [
      {
        category: '🧩 크로스워드 가상 키패드 기본 접힘 시작',
        items: [
          '크로스워드 게임 실행 시 가상 키패드가 기본 접힌 상태(Collapsed)로 시작되어 진입 즉시 넓은 퍼즐 보드 화면 제공',
          '키패드가 필요할 경우 상단 툴바의 [키패드 펼치기] 또는 하단 키패드 바를 탭하여 언제든 즉시 활성화 가능',
        ],
      },
    ],
  },
  {
    version: '2.0.1',
    date: '2026-08',
    isLatest: false,
    tagline: '영단어 크로스워드 가상 키패드 접이식(Collapsible Accordion) UI 개편 및 로컬 상태 유지',
    highlights: [
      {
        category: '🧩 크로스워드 가상 키패드 접이식(Accordion) 개편',
        items: [
          '크로스워드 퍼즐 화면 내 가상 키패드를 원클릭으로 접고 펼칠 수 있는 접이식 아코디언 UI로 전환',
          '키패드 접힘 상태 시 화면 공간을 극대화하여 9x9 퍼즐 보드와 힌트 목록을 한눈에 편안하게 확인 가능',
          '상단 툴바 및 키패드 헤더 양방향 접기/펼치기 토글 및 상태 인디케이터(펼침/접힘) 제공',
          '사용자의 키패드 접힘/펼침 설정을 로컬 스토리지에 자동 보존하여 다음 플레이 시에도 환경 유지',
        ],
      },
    ],
  },
  {
    version: '2.0.0',
    date: '2026-08',
    isLatest: false,
    tagline: '온보딩 기반 1인 전용 단일 프로필 락(Single-User Profile Lock) 시스템 & 종합 백업/복원 탑재',
    highlights: [
      {
        category: '🔒 온보딩 기반 1인 전용 프로필 락 (Single-User Lock)',
        items: [
          '첫 실행 시 1인 전용 사용자 등록 온보딩 모달 자동 실행 (이름, 20종 맞춤 아바타, 학습 목표 학년군, 일일 목표 단어 수, 좌우명 설정)',
          '상단 네비게이션에 1인 프로필 전용 배지 및 락(🔒) 인디케이터 상시 표시',
          '학습 메인 배너 및 통계 대시보드와 사용자 프로필(아바타, 목표, 좌우명) 완전 연동',
        ],
      },
      {
        category: '💾 1인 전용 종합 데이터 백업 & 복원 & 초기화',
        items: [
          '프로필 설정 모달 내 원클릭 JSON 전체 백업 내보내기 (프로필, 단어장, 문장, 자기계발 목표, 학습 히스토리, 반복 청취 횟수 전체 포함)',
          '기기 변경 및 브라우저 초기화 시 손쉽게 데이터를 불러올 수 있는 전체 복원(JSON Import) 기능 지원',
          '데이터 완전 초기화(Reset) 및 프로필 재등록 모드 완벽 지원',
        ],
      },
    ],
  },
  {
    version: '1.9.8',
    date: '2026-08',
    isLatest: false,
    tagline: '전체 시스템 자체 검증 및 모듈별 타이머·메모리 최적화 안정화',
    highlights: [
      {
        category: '🔍 전체 시스템 자체 검증',
        items: [
          '8종 단어 게임 및 8종 퀴즈 모드의 상태 생명주기 및 의존성 전수 점검 완료',
          '방울 터뜨리기(Bubble Pop) 파티클 정리 로직 개선으로 메모리 누수 원천 차단',
          '스피드 퀴즈 타이머 재할당 최적화로 렌더링 성능 향상',
        ],
      },
    ],
  },
  {
    version: '1.9.7',
    date: '2026-08',
    isLatest: false,
    tagline: '스피드 타임어택 1번 문제 후 비정상 종료 버그 수정 및 출제 단어 무작위(Random) 적용',
    highlights: [
      {
        category: '⚡ 스피드 타임어택 조기 종료 버그 수정',
        items: [
          '문제 정답 시 단어 숙련도 업데이트로 인해 게임 상태가 초기화되던 의존성 충돌 해결',
          '25초 제한시간 동안 끊김 없이 콤보 연계 및 보너스 시간 획득 가능',
        ],
      },
      {
        category: '🎲 출제 단어 무작위(Random) 출제',
        items: [
          '첫 단어부터 전체 어휘 풀을 셔플하여 무작위로 출제되도록 변경',
        ],
      },
    ],
  },
  {
    version: '1.9.6',
    date: '2026-08',
    isLatest: false,
    tagline: '스펠링 완성 퀴즈 단어 무작위(Random) 출제 및 즉시 셔플 지원',
    highlights: [
      {
        category: '✏️ 스펠링 퀴즈 단어 랜덤 출제',
        items: [
          '기존 A-Z 고정 순서에서 벗어나 학년별 어휘 풀 전체를 무작위로 섞어 다채롭고 지루하지 않은 스펠링 학습 환경 제공',
          '퀴즈 시작 및 학년 변경 시 새로운 무작위 단어 큐가 생성되며 한 바퀴를 완주하면 자동으로 재셔플',
        ],
      },
      {
        category: '🔀 랜덤 단어 즉시 셔플 버튼',
        items: [
          '상단 툴바의 [랜덤 단어] 셔플 버튼을 통해 원하는 타이밍에 다른 단어로 즉시 건너뛰며 유연하게 학습 가능',
        ],
      },
    ],
  },
  {
    version: '1.9.5',
    date: '2026-08',
    isLatest: false,
    tagline: '단어 짝맞추기 컴포넌트 간 상태 갱신 충돌(setState-in-render) 오류 긴급 수정',
    highlights: [
      {
        category: '🛠️ React 상태 갱신 동기화 안정화',
        items: [
          '단어 짝맞추기에서 카드 일치 시 상위 컴포넌트 최고 기록(HighScore) 업데이트가 상태 리듀서 내부에서 호출되던 충돌 현상 해결',
          '리렌더링 사이클과 상태 계산을 안전하게 분리하여 런타임 콘솔 경고 및 에러 완전 제거',
        ],
      },
    ],
  },
  {
    version: '1.9.4',
    date: '2026-08',
    isLatest: false,
    tagline: '단어 짝맞추기 최초 4카드 시작, 레벨별 카드 수 증가 & 사용자 지정 고정 카드 수 기능',
    highlights: [
      {
        category: '🃏 최초 4카드 시작 & 레벨별 카드 수 증가',
        items: [
          '최초 4카드(2쌍)의 부담 없는 대형 카드로 시작하여 레벨 클리어 시마다 카드 수가 2장씩 증가 (1단계: 4장 ➔ 2단계: 6장 ➔ 3단계: 8장 ➔ ... 최대 20장)',
          '단계별 별점 평가(⭐⭐⭐), 콤보 연속 매칭 점수, 클리어 타임 기록 기능 제공',
        ],
      },
      {
        category: '📌 고정된 카드 수 사용자 지정',
        items: [
          '사용자가 직접 4장, 6장, 8장, 10장, 12장, 16장, 20장 중 원하는 카드 수를 자유롭게 지정하여 반복 학습 가능',
          '상단 [카드 수 설정] 버튼으로 레벨 모드와 고정 카드 모드를 원클릭으로 손쉽게 전환',
        ],
      },
      {
        category: '💡 힌트, 셔플 & 입체 사운드 피드백',
        items: [
          '짝이 맞는 카드 1쌍을 골드 빛으로 비춰주는 힌트(3회) 및 남은 카드 재배치 셔플 기능 탑재',
          '단어 터치 시 원어민 TTS 자동 재생 및 실시간 웹 오디오 신시사이저 효과음 연동',
        ],
      },
    ],
  },
  {
    version: '1.9.3',
    date: '2026-08',
    isLatest: false,
    tagline: '블록 팡 단어 일치 시 깜빡임/초기화 글리치 및 타이머 버그 긴급 수정',
    highlights: [
      {
        category: '🛠️ 단어 완성 시 스테이지 1 초기화 깜빡임 해결',
        items: [
          '단어 완성 후 숙련도 업데이트 시 상위 컴포넌트 리렌더링으로 initStage가 오작동하던 현상을 wordsRef 패턴으로 근본 해결',
          '단어가 바뀔 때 다른 단어나 새 보드가 0.5초간 번쩍이던 현상 완전 제거',
        ],
      },
      {
        category: '🪂 공중 낙하 타이머 및 1개씩 순차 낙하 동기화',
        items: [
          '리필 카운트다운 타이머와 1개씩 슬로우 모션 낙하 로직의 사이드 이펙트를 분리하여 안정적인 순차 낙하 보장',
        ],
      },
    ],
  },
  {
    version: '1.9.2',
    date: '2026-08',
    isLatest: false,
    tagline: '공중 낙하 1개씩 슬로우 모션 낙하 & 모바일 가득 채움 최적화',
    highlights: [
      {
        category: '🪂 공중 낙하 1개씩 슬로우 모션 동작',
        items: [
          '공중 낙하 리필 시 한꺼번에 차는 대신 위에서 1개씩 슬로우 모션으로 아래로 떨어지는 물리 애니메이션 구현',
          '1개씩 낙하할 때도 현재 필요한 목표 단어의 필수 알파벳 우선 보장',
        ],
      },
      {
        category: '📱 모바일 화면 가득 채움 & 블록 결합 몰입감 개선',
        items: [
          '단어 스펠링 결합 슬롯 및 블록 팡 아레나 그리드가 모바일 기기 화면 폭을 꽉 채우도록 반응형 레이아웃 개선',
          '단어 길이에 맞춰 슬롯이 동적으로 늘어나며 스케일 업 애니메이션 유지',
        ],
      },
    ],
  },
  {
    version: '1.9.1',
    date: '2026-08',
    isLatest: false,
    tagline: '블록팡 하단 UI 간소화 및 여백 최적화',
    highlights: [
      {
        category: '🧹 하단 중복 Q&A 모드 셀렉터 제거',
        items: [
          '블록팡 화면 하단에 표시되던 질문-답변 유형 선택기 제거 (상단 옵션 메뉴에서 통합 관리)',
          '퀵 액션 툴바 중앙 정렬 및 터치 여백 최적화로 모바일 한 화면(100dvh) 완벽 지원',
        ],
      },
    ],
  },
  {
    version: '1.9.0',
    date: '2026-08',
    isLatest: false,
    tagline: '알파벳 자동 보장 스폰(Guaranteed Spawn) & 단어 보장 재배치 시스템',
    highlights: [
      {
        category: '🔠 필수 알파벳 자동 보장 스폰',
        items: [
          '보드 전체를 검사하여 현재 필요한 알파벳이 0개일 경우, 공중 리필 시 필수 알파벳이 1개 이상 100% 강제 포함',
          '플레이어가 단어를 완성하지 못하고 막히는 상황 방지',
        ],
      },
      {
        category: '✨ 단어 알파벳 완전 보장 [재배치] 버튼',
        items: [
          '현재 목표 단어의 모든 철자가 보드에 반드시 포함되도록 새 보드를 생성하는 재배치 기능 탑재',
          '초기 5회 제공 및 스테이지 레벨업 시마다 1회씩 자동 충전',
        ],
      },
    ],
  },
  {
    version: '1.8.1',
    date: '2026-08',
    isLatest: false,
    tagline: '알파벳 블록 팡 글자 폰트 크기 및 시인성 대폭 확대',
    highlights: [
      {
        category: '🔤 그리드 단계별 대형 폰트 적용',
        items: [
          '단계별 그리드 크기(4×4, 5×5 등)에 맞춰 글자 크기를 최대 3~4배 확대하여 직관적인 터치 플레이 지원',
          '초굵은(font-black) 타이포그래피와 입체 그림자 효과로 높은 가독성 확보',
          '상단 목표 단어 스펠링 슬롯 크기 및 폰트 확대',
        ],
      },
    ],
  },
  {
    version: '1.8.0',
    date: '2026-08',
    isLatest: false,
    tagline: '알파벳 블록 팡 올 클리어(All Clear) 도전 및 단계별 공중 스폰 리필 타이머',
    highlights: [
      {
        category: '🌟 올 클리어(All Clear) 달성 지원 구조',
        items: [
          '블록 파괴 시 즉시 리필되지 않고 중력만 작용하여 빠른 단어 조합으로 보드의 모든 블록을 완전히 지우는 올 클리어 도전 가능',
          '보드 완전 제거 시 특별 보너스(+500점) 획득 및 즉시 스테이지 클리어',
        ],
      },
      {
        category: '⏱️ 단계(Stage)별 공중 스폰 리필 주기 차등화',
        items: [
          '단계가 올라갈수록 리필 주기가 빨라짐 (1단계 14초 → 2단계 12초 → 3단계 10초 → 4단계 8초 → 5단계 6초)',
          '상단 실시간 공중 낙하 카운트다운 타이머 게이지 및 보드 잔여 블록 카운터 UI 탑재',
          '필요 시 즉시 새로운 블록을 떨어뜨리는 [⚡ 즉시 리필] 기능 지원',
        ],
      },
    ],
  },
  {
    version: '1.7.0',
    date: '2026-08',
    isLatest: false,
    tagline: '알파벳 블록 팡 중력 물리 낙하 & 스테이지 가로세로 확장 시스템',
    highlights: [
      {
        category: '🧱 중력 물리 엔진 & 상단 공중 낙하 리필',
        items: [
          '알파벳 블록을 클릭하여 맞추면 기존 블록이 팡! 터져 사라지고 위의 블록들이 중력으로 아래로 낙하',
          '상단 첫 줄에 빈 공간 발생 시 새로운 알파벳 블록이 공중에서 떨어져 그리드를 지속 리필',
          '보드의 모든 블록을 제거하거나(All Clear) 스테이지 목표 점수 달성 시 클리어 & 레벨업',
        ],
      },
      {
        category: '📈 단계별 그리드 가로세로 +1 확장',
        items: [
          '스테이지가 올라갈 때마다 블록 그리드 크기가 1씩 증가 (1단계 4×4 → 2단계 5×5 → 3단계 6×6 → 4단계 7×7)',
          '아케이드 버블 팝 파티클 및 경쾌한 사운드 피드백 제공',
        ],
      },
    ],
  },
  {
    version: '1.6.0',
    date: '2026-08',
    isLatest: false,
    tagline: '5종 단어 학습 게임 모바일 원스크린(100dvh) 완벽 대응 & Q&A 3대 학습 모드',
    highlights: [
      {
        category: '🎮 5종 단어 학습 게임 모바일 원스크린(100dvh) 최적화',
        items: [
          '스마트폰 화면 크기에 맞춰 크로스워드, 단어 블록, 스와이프 매칭, 방울 팡, 리듬 노트 5종 게임 스크롤 없이 단일 뷰포트 내 완벽 배치',
          '크로스워드 퍼즐 판/힌트 탭 전환 기능 및 물리 키보드/가상 온스크린 키패드 스마트 연동',
          '영단어→뜻, 한글→영단어, 영영정의→단어 3가지 Q&A 학습 모드 전면 적용',
        ],
      },
      {
        category: '📝 자동 패치노트 & 버전 관리 시스템',
        items: [
          '주요 기능 추가 및 UI/UX 변경 특이점 발생 시 자동 버전 관리 및 인앱 패치노트 연동 시스템 탑재',
        ],
      },
    ],
  },
  {
    version: '1.5.0',
    date: '2026-08',
    tagline: '2026 대한민국 초·중·고등 교과서 필수 어휘 보물창고 탑재',
    highlights: [
      {
        category: '📚 2026 교육부 개정 교육과정 필수 어휘 (1,000~5,000+)',
        items: [
          '초등(3~6학년 800+), 중학(1~3학년 1,200+), 고등·수능/EBS(1,800+) 필수 단어 및 고빈도 실무 어휘 탑재',
          '[2026 교과서 어휘 보물창고] 프리셋 탐색기를 통한 실시간 검색 및 내 단어장 원클릭 일괄 추가 지원',
          '단어 및 문장 카드 하단 독립된 AI 실습 도구 배치로 시각성 및 접근성 대폭 강화',
        ],
      },
    ],
  },
  {
    version: '1.4.0',
    date: '2026-08',
    tagline: '개인 전용 Gemini API Key (BYOK) 모드 적용',
    highlights: [
      {
        category: '🔑 개인 단독 사용자 BYOK 시스템',
        items: [
          '개인 모바일 및 웹 환경에서 본인의 Gemini API 키를 등록하여 사용량 제약 없이 무제한 이용',
          '브라우저 이격 공간(localStorage)에 안전하게 보관되며 외부 서버에 저장되지 않음',
          '상단 네비게이션 [API Key] 모달을 통한 실시간 키 테스트 및 무료 발급 가이드 지원',
        ],
      },
    ],
  },
  {
    version: '1.3.0',
    date: '2026-08',
    tagline: '오픈 사전 결합 (1+2+5) & 3단계 암기 관리 & 오답노트',
    highlights: [
      {
        category: '📖 사전 및 학습 고도화',
        items: [
          'FreeDictionaryAPI + Wiktionary + Gemini AI 결합 상업용 오픈 사전 탑재',
          '미암기 / 학습중 / 완벽암기 3단계 암기 관리 체계 도입',
          '학습 옵션 & 도구 통합 모달 및 오답노트 전용 복습 탭 신설',
        ],
      },
    ],
  },
  {
    version: '1.2.0',
    date: '2026-08',
    tagline: 'Web Speech API 연속 루프 재생 및 발음 평가',
    highlights: [
      {
        category: '🔊 음성 학습 엔진',
        items: [
          '단어 및 예문 무한 반복 루프 재생 및 속도 조절 기능',
          '마이크 음성 인식을 통한 실시간 발음 유사도 평가 모달 탑재',
        ],
      },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-08',
    tagline: 'WordLoop 첫 릴리즈',
    highlights: [
      {
        category: '🚀 기본 기능',
        items: [
          '단어장, 문장 보관함, 자기계발 목표 설정, 퀴즈 모드 최초 릴리즈',
        ],
      },
    ],
  },
];
