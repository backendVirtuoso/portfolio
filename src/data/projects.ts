import type { Project } from "@/types"

export const projects: Project[] = [
  {
    id: "todak-todak",
    title: "토닥토닥 (Todak-Todak)",
    description: "하루 두 번, 따뜻한 감성의 글귀를 이메일로 전달하는 구독 서비스입니다. Passwordless Magic Link 인증, Kafka 기반 이메일 배치 발송, Claude AI 글귀 생성을 갖춘 풀스택 프로젝트입니다.",
    period: "2026.03.21 - 2026.04.10",
    team: "개인 프로젝트",
    tech: ["Spring Boot 4.0", "Java 21", "MySQL 8.0", "Redis 7", "Apache Kafka", "Claude API", "Spring Batch", "JWT", "Next.js 15", "TypeScript", "Tailwind CSS v4", "Axios", "Recharts"],
    github: "https://github.com/ha018/ongi-be",
    demo: "https://todaktodak.site/",
    category: "personal",
    details: {
      service: "매일 07:00/19:00에 위로·응원·격려·축하 등 6개 카테고리 글귀를 이메일로 발송하는 구독 서비스. Claude AI 커스텀 글귀 생성과 관리자 대시보드 포함",
      highlights: [
        "Spring Batch + Kafka(6파티션, Concurrency 3)로 인증을 마친 ACTIVE 구독자를 100명씩 청크 처리하는 이메일 비동기 발송 파이프라인 구축",
        "Passwordless Magic Link 인증: 15분 유효한 일회용 링크로 로그인하고, 30분 Access 토큰과 7일 Refresh 토큰(HttpOnly 쿠키)을 발급",
        "Claude API(claude-haiku-4-5-20251001)로 상황 설명 + 카테고리 입력 시 맞춤 글귀 AI 생성 기능 구현",
        "Axios 인터셉터로 401 응답 시 Access 토큰을 자동 갱신하고, 갱신 중 들어온 동시 요청은 대기열에 모아 새 토큰으로 재전송",
        "글귀 선택 결과를 Redis에 캐싱(12h TTL)하고, Refresh 토큰도 Redis에 저장해 갱신할 때마다 새 값으로 교체",
        "Flyway 마이그레이션으로 스키마 버전 관리(V1~V8), Docker Compose로 MySQL/Redis/Kafka 로컬 환경 원클릭 구성",
        "Recharts 기반 관리자 대시보드 — 구독자 수/발송 횟수 통계 차트, 구독자 목록·발송 이력 페이지네이션 테이블",
      ],
      images: {
        erd: "/images/projects/todak-erd.png",
        architecture: "/images/projects/todak-architecture.png",
        extra: [
          {
            title: "백엔드 구조",
            src: "/images/projects/todak-backend-structure.png",
            caption: "도메인(auth, quote, subscriber, admin)마다 controller, service, repository를 두고, 외부 시스템 연동은 infra 패키지로 모았습니다. 배치와 Kafka 컨슈머는 HTTP와 다른 진입점입니다.",
          },
          {
            title: "프론트엔드 구조",
            src: "/images/projects/todak-frontend-structure.png",
            caption: "화면은 App Router 페이지로 나누고 로그인 상태는 AuthContext 한 곳에서 관리합니다. 일반 API는 401이 오면 토큰을 갱신해 다시 보내고, 관리자 API는 토큰만 붙입니다.",
          },
          {
            title: "정기 이메일 발송 파이프라인",
            src: "/images/projects/todak-email-pipeline.png",
            caption: "배치는 메일을 직접 보내지 않고 메시지만 발행합니다. 컨슈머 3개가 나눠 보내고, 실패하면 1초 간격으로 3번 더 시도한 뒤 DLQ 토픽으로 옮깁니다.",
          },
          {
            title: "매직 링크 로그인",
            src: "/images/projects/todak-magic-link-login.png",
            caption: "링크 토큰은 MySQL에 15분 유효로 저장하고 한 번만 쓸 수 있습니다. 로그인하면 30분짜리 Access 토큰과 7일짜리 Refresh 쿠키를 받습니다.",
          },
          {
            title: "Access 토큰 자동 갱신",
            src: "/images/projects/todak-token-refresh.png",
            caption: "API가 401을 돌려주면 Axios 인터셉터가 Refresh 쿠키로 갱신하고 원래 요청을 다시 보냅니다. Refresh 토큰은 Redis에 저장한 값과 비교하고, 갱신할 때마다 새 값으로 바꿉니다.",
          },
          {
            title: "구독자 상태",
            src: "/images/projects/todak-subscriber-states.png",
            caption: "구독 신청 후 이메일 인증을 마쳐야 발송 대상이 됩니다. 이미 있는 이메일로 다시 신청하면 409로 거절합니다. PAUSED는 enum에만 있고 아직 전이 코드가 없습니다.",
          },
        ],
      },
      problems: [
        {
          title: "대량 이메일 발송 시 SMTP 서버 부하와 발송 실패 처리",
          details: [
            "구독자 전체에 순차 발송 시 SMTP 타임아웃 위험 및 단일 실패가 전체 발송 중단 유발",
            "발송 스케줄러와 실제 메일 전송 간 강결합으로 스케일아웃 불가",
          ],
        },
        {
          title: "비밀번호 없는 인증 흐름 설계",
          details: [
            "세션 기반 인증은 서버 상태 관리 필요, 소셜 로그인은 OAuth 앱 등록 복잡도 증가",
            "이메일 구독 서비스 특성상 이메일 주소만으로 간편 인증이 필요",
          ],
        },
      ],
      solutions: [
        {
          title: "Kafka 메시지 큐로 이메일 발송 파이프라인 분리",
          details: [
            "Spring Batch가 ongi.email.send 토픽에 발행, KafkaEmailConsumer(Concurrency 3)가 병렬 소비",
            "subscriberId를 키로 6파티션에 분산하고, 발송 실패 시 1초 간격으로 3회 재시도 후 DLQ 토픽으로 격리",
            "시도마다 tb_send_history에 SUCCESS/FAILED와 오류 메시지를 기록해 발송 현황을 추적",
          ],
        },
        {
          title: "Magic Link + Access/Refresh 토큰 인증 구현",
          details: [
            "ACTIVE 구독자인지 확인 → 15분 유효 토큰을 MySQL에 저장 → 링크 메일을 @Async로 발송",
            "링크 클릭 시 만료·사용 여부를 확인하고 used_at을 기록해 재사용을 막은 뒤, Access 토큰(30분)과 Refresh 쿠키(7일)를 발급",
            "Refresh 토큰은 Redis 저장값과 일치할 때만 갱신하고, 갱신할 때마다 새 토큰으로 교체(Rotation)",
            "Spring Security FilterChain에 JwtAuthFilter 추가, ADMIN 역할 분리",
          ],
        },
      ],
      results: [
        "배치(발행)와 컨슈머(발송)를 분리하고 재시도·DLQ를 두어, 한 건의 실패가 전체 발송을 멈추지 않는 구조 완성",
        "Magic Link Passwordless 인증으로 회원가입·로그인 마찰 최소화",
        "Claude AI 글귀 생성으로 서비스 차별화 — 상황 맞춤 위로·격려 메시지 생성",
        "Flyway + Docker Compose로 로컬 환경 재현성 확보",
      ],
    },
  },
  {
    id: "artwatch",
    title: "ArtWatch",
    description: "pixiv와 X의 작가 계정을 주기적으로 확인해 새로 올라온 이미지와 이어 쓴 글을 한곳에 모아 보여 주는 개인용 관리 사이트입니다. FastAPI 수집 서버와 Next.js 화면으로 구성했고 개인 PC에서 상시 실행합니다.",
    period: "2026.11.09 - 2026.11.30",
    team: "개인 프로젝트",
    tech: ["FastAPI", "Python", "SQLModel", "SQLite", "APScheduler", "Scrapling", "Next.js 16", "React 19", "TypeScript", "TanStack Query", "Tailwind CSS v4", "shadcn/ui", "GitHub Actions"],
    github: "#",
    demo: "#",
    category: "personal",
    details: {
      service: "등록한 작가 계정을 정해진 주기로 확인해 새 글을 모으고, 원본 이미지 저장까지 처리하는 1인용 관리 사이트",
      highlights: [
        "계정마다 다음 확인 시각을 DB에 저장하고 5초마다 밀린 순서대로 처리해, 재시작하거나 절전에서 깨어나도 이어서 수집",
        "플랫폼별 요청 한도와 로그인 쿠키 거부를 감지해 해당 플랫폼만 멈추고, 풀리면 밀린 계정부터 재개",
        "BaseScraper 인터페이스로 pixiv(HTTP)와 X(브라우저)의 수집 방식 차이를 숨김",
        "프로필 타임라인에 나오지 않는 X 스레드의 뒷부분을 1분에 최대 한 글씩 따로 확인해 수집하고, 화면에서 이전 글과 이어진 글로 이동",
        "썸네일과 원본 저장이 같은 내려받기 경로를 쓰고, 동시에 같은 주소를 요청해도 한 번만 받아 디스크에 캐시(최대 2GB)",
        "GitHub Actions로 push와 PR마다 백엔드 pytest와 프론트 타입 검사·린트·빌드를 실행",
      ],
      images: {
        erd: "/images/projects/artwatch-erd.png",
        architecture: "/images/projects/artwatch-architecture.png",
        extra: [
          {
            title: "백엔드 구조",
            src: "/images/projects/artwatch-backend-structure.png",
            caption: "모든 요청은 AuthMiddleware를 먼저 지납니다. 라우터는 얇게 두고 수집 순서, 요청 한도, 이미지 처리는 서비스에 모았으며, 플랫폼 차이는 BaseScraper 구현으로 감췄습니다.",
          },
          {
            title: "프론트엔드 구조",
            src: "/images/projects/artwatch-frontend-structure.png",
            caption: "화면과 컴포넌트는 서버 데이터를 직접 다루지 않고 TanStack Query 훅을 씁니다. 로그인 전에는 LoginGate가 화면을 막고, API 요청은 Next rewrites를 거쳐 FastAPI로 갑니다.",
          },
          {
            title: "계정 하나를 수집하는 흐름",
            src: "/images/projects/artwatch-collect-flow.png",
            caption: "받은 글은 실패하더라도 저장한 뒤 결과에 따라 다음 확인 시각을 정합니다. 요청 한도에 걸리거나 쿠키가 연속 2번 거부되면 그 플랫폼을 멈추고, 풀리면 밀린 순서대로 이어갑니다. X 전체 수집이 시간·페이지 한도로 멈추면 위치를 저장하고 약 5분 뒤 이어서 받습니다.",
          },
          {
            title: "X에서 이어 쓴 글 수집 흐름",
            src: "/images/projects/artwatch-thread-flow.png",
            caption: "프로필 타임라인에는 긴 스레드의 뒷부분이 나오지 않아, 수집기가 확인 시각을 예약한 글의 상세를 1분에 최대 한 개씩 엽니다. 한도나 쿠키 문제로 막히면 스레드 확인만 쉬고, 저장한 글은 화면에서 이전 글과 이어진 글로 오갑니다.",
          },
          {
            title: "이미지 보기와 원본 저장 흐름",
            src: "/images/projects/artwatch-image-flow.png",
            caption: "썸네일과 원본 저장이 같은 내려받기 경로를 씁니다. 허용한 이미지 호스트만 받고, 같은 주소를 동시에 요청해도 한 번만 내려받아 디스크에 캐시합니다.",
          },
          {
            title: "실행 환경과 CI",
            src: "/images/projects/artwatch-deployment-ci.png",
            caption: "개인 PC에서 pm2로 상시 실행합니다. FastAPI는 로컬 주소에만 열고 외부 기기는 Next를 거쳐 들어옵니다. GitHub Actions는 push와 PR마다 테스트와 빌드를 확인하며, 배포는 하지 않습니다.",
          },
        ],
      },
      problems: [
        {
          title: "중단과 요청 한도가 잦은 수집 환경",
          details: [
            "개인 PC라서 절전이나 재시작으로 수집이 끊기고, 메모리에만 둔 순서는 사라짐",
            "플랫폼마다 요청 한도와 로그인 조건이 달라, 한 곳이 막혔을 때 다른 플랫폼까지 멈추면 안 됨",
          ],
        },
        {
          title: "끝까지 읽지 못한 X 수집과 빠지는 스레드",
          details: [
            "전체 수집이 중간에 멈춰도 완료로 처리되어 오래된 글이 빠질 수 있었음",
            "프로필 타임라인에는 긴 스레드의 뒷부분이 나오지 않아 작가가 이어 쓴 그림을 놓침",
          ],
        },
        {
          title: "외부 이미지 중계의 안전성과 중복 다운로드",
          details: [
            "주소를 받아 대신 내려받는 구조는 임의 서버로 요청을 보내는 SSRF 위험이 있음",
            "같은 이미지를 동시에 요청하면 외부 서버에 중복 요청이 발생",
          ],
        },
      ],
      solutions: [
        {
          title: "DB에 저장한 확인 시각 기반 스케줄러",
          details: [
            "Account.next_check_at을 기준으로 5초마다 밀린 계정을 골라 처리하고, 다음 확인 시각에 ±10% 편차를 적용",
            "PlatformQuota에 플랫폼별 멈춤 상태를 저장하고, 오류가 이어진 계정은 간격을 최대 6시간까지 늘림",
            "중간에 끊겨도 그때까지 받은 글은 먼저 저장",
          ],
        },
        {
          title: "커서 이어받기와 스레드 확인 예약",
          details: [
            "시간·페이지 한도로 멈추면 backfill_cursor를 저장하고 약 5분 뒤 그 위치부터 이어서 수집",
            "답글이 있는 새 글, 스레드로 확인된 글, 고정글에 thread_due_at을 예약하고, 새 글은 올라온 지 하루 뒤 한 번 더 확인",
            "X 수집과 같은 슬롯을 쓰고, 상세 조회 한도에 걸리거나 쿠키가 거부되면 스레드 확인만 멈춤",
          ],
        },
        {
          title: "허용 목록과 주소별 잠금을 둔 이미지 내려받기",
          details: [
            "허용한 HTTPS 이미지 호스트만 받고 파일 크기를 100MB로 제한",
            "주소별 asyncio.Lock으로 같은 이미지의 중복 요청을 합치고, 캐시는 마지막 사용 시각 기준으로 정리",
            "원본은 임시 파일에 쓴 뒤 교체해 저장하고, JPEG와 PNG에는 출처를 메타데이터로 기록",
          ],
        },
      ],
      results: [
        "재시작과 절전 이후에도 밀린 순서대로 이어지는 수집 구조 완성",
        "중간에 멈춘 X 전체 수집을 저장한 위치부터 이어 받고, 스레드 뒷부분까지 수집",
        "FastAPI는 로컬 주소에만 열고 Next를 거쳐 접속하게 해 외부 노출을 줄임",
        "백엔드 테스트 224개와 프론트 검사를 CI에서 자동 실행",
        "SQLite 일일 백업을 최근 14개까지 보관",
      ],
    },
  },
  {
    id: "chzzk-clone",
    title: "CHZZK 클론 코딩",
    description: "CHZZK의 화면 구성을 참고해 만든 풀스택 클론 프로젝트입니다. Spring Boot가 YouTube Data API v3 데이터를 주기적으로 모아 저장하고, Next.js 15 화면은 저장된 데이터를 조회합니다.",
    period: "2026.01.07 - 2026.04.06",
    team: "개인 프로젝트",
    tech: ["Spring Boot 3.5", "Java 21", "Spring Batch", "JPA/Hibernate", "MariaDB", "YouTube Data API v3", "WebClient", "Next.js 15", "React 19", "TypeScript 5", "Tailwind CSS v4"],
    github: "#",
    demo: "https://chzzk-clone-phi.vercel.app",
    category: "personal",
    details: {
      service: "YouTube Data API v3로 채널·영상·댓글 데이터를 수집해 CHZZK 스타일 화면으로 보여 주는 풀스택 클론 서비스",
      highlights: [
        "Spring Batch와 6시간 주기 cron으로 채널 정보, 영상, 댓글을 차례로 수집하는 동기화 파이프라인 구축",
        "DB에 없는 영상만 골라 상세 정보를 50개씩 묶어 조회해 YouTube API 호출 수를 줄임",
        "영상·댓글 배치에 skip 정책(채널 10개, 영상 50개)을 두어 일부 오류가 전체 동기화를 멈추지 않게 처리",
        "IntersectionObserver만으로 무한 스크롤을 구현하고 외부 라이브러리를 쓰지 않음",
        "홈은 서버에서, 나머지 화면은 브라우저에서 API를 호출하도록 렌더링 방식을 나눔",
        "루트 레이아웃의 인라인 스크립트로 테마를 먼저 적용해 다크 모드 깜빡임을 방지",
      ],
      images: {
        erd: "/images/projects/chzzk-erd.png",
        architecture: "/images/projects/chzzk-architecture.png",
        extra: [
          {
            title: "백엔드 구조",
            src: "/images/projects/chzzk-backend-structure.png",
            caption: "HTTP 요청과 cron이 각각 컨트롤러와 스케줄러로 들어옵니다. 배치는 Reader, Processor, Writer로 나누고, YouTube 호출은 YoutubeApiClient 한 곳에 모았습니다.",
          },
          {
            title: "프론트엔드 구조",
            src: "/images/projects/chzzk-frontend-structure.png",
            caption: "MainLayout이 테마, 사이드바, 푸터 상태를 Context로 감싸고 모든 화면이 같은 틀을 씁니다. 실제 데이터 화면은 lib/api를, 카테고리와 편성표 화면은 고정 데이터를 씁니다.",
          },
          {
            title: "YouTube 데이터 동기화 전체 흐름",
            src: "/images/projects/chzzk-sync-flow.png",
            caption: "6시간마다 또는 관리 API로 시작합니다. 이미 영상 배치가 돌고 있으면 새로 시작하지 않고, 채널 정보를 먼저 갱신한 뒤 영상 배치와 댓글 배치를 차례로 실행합니다.",
          },
          {
            title: "영상 배치 처리 흐름",
            src: "/images/projects/chzzk-video-batch.png",
            caption: "채널 하나를 한 청크로 처리합니다. 최근 영상 50개 중 DB에 없는 것만 상세 정보를 묶어서 조회해 API 호출을 줄이고, 목록 조회에서 오류가 난 채널은 10개까지 건너뜁니다.",
          },
          {
            title: "댓글 배치 처리 흐름",
            src: "/images/projects/chzzk-comment-batch.png",
            caption: "영상마다 댓글 스레드를 최대 1,000개까지 읽습니다. 스레드에 담긴 답글보다 실제 답글이 많으면 전체 답글을 따로 조회하고, 그 조회가 실패하면 담긴 답글만 씁니다.",
          },
        ],
      },
      problems: [
        {
          title: "YouTube API 반복 호출로 인한 속도와 할당량 문제",
          details: [
            "재생목록, 영상 상세, 댓글 API를 차례로 호출해야 해 채널이 늘수록 호출량이 빠르게 증가",
            "이미 저장한 영상까지 다시 조회하면 할당량을 낭비",
          ],
        },
        {
          title: "일부 오류로 전체 동기화가 중단되는 문제",
          details: [
            "댓글이 꺼진 영상이나 조회에 실패한 채널 하나가 배치 전체를 실패시킬 수 있음",
            "정기 실행과 수동 실행이 겹치면 같은 데이터를 중복 처리",
          ],
        },
        {
          title: "다크 모드 화면 깜빡임(FOUC)",
          details: [
            "서버 렌더링 시점에는 사용자의 테마를 알 수 없어 흰 화면이 먼저 보임",
          ],
        },
      ],
      solutions: [
        {
          title: "새 항목만 조회하는 증분 동기화",
          details: [
            "저장된 YouTube ID를 Set으로 읽어 새 영상과 댓글만 처리",
            "영상 상세 정보는 videos.list로 50개씩 묶어 조회하고 채널마다 1초 간격을 둠",
            "YouTube ID에 UNIQUE를 두어 중복 저장을 DB에서도 방지",
          ],
        },
        {
          title: "작은 청크와 skip 정책",
          details: [
            "채널 하나, 영상 하나를 한 청크로 처리해 실패 범위를 줄이고 오류 항목은 건너뜀",
            "이미 영상 배치가 실행 중이면 cron은 건너뛰고 수동 실행 API는 409로 응답",
          ],
        },
        {
          title: "루트 레이아웃 인라인 스크립트로 테마 선적용",
          details: [
            "hydration 전에 저장된 테마를 읽어 html 클래스를 설정하고, CSS 변수로 테마를 전환",
          ],
        },
      ],
      results: [
        "6시간 주기 자동 동기화와 수동 실행 API를 갖춘 수집 파이프라인 완성",
        "채널·영상·댓글 3개 테이블과 4개 REST 컨트롤러 구성",
        "홈, 라이브, 클립, 카테고리, 채널, 검색 등 12개 라우트 구현",
      ],
    },
  },
  {
    id: "portfolio-website",
    title: "개인 포트폴리오 웹 사이트 구축",
    description: "Next.js 15와 React 19 기반의 개인 포트폴리오 웹사이트로, next-intl 다국어 지원과 정적 페이지 생성, Vercel 배포로 구성했습니다. 별도 백엔드 없이 저장소 안의 데이터 파일로 콘텐츠를 관리합니다.",
    period: "2025.11.04 - 2025.11.23",
    team: "개인 프로젝트",
    tech: ["Next.js 15.5", "React 19", "TypeScript", "Tailwind CSS", "shadcn/ui", "next-intl", "Vercel"],
    github: "https://github.com/backendVirtuoso/portfolio",
    demo: "https://hjh-portfolio.vercel.app/",
    category: "personal",
    details: {
      service: "프로젝트와 경력을 소개하는 개인 포트폴리오 웹 사이트. 화면 문구를 한국어와 영어로 제공",
      highlights: [
        "언어 2개와 프로젝트 데이터를 조합해 홈과 프로젝트 상세 페이지를 빌드 시점에 모두 생성(generateStaticParams)",
        "next-intl 미들웨어로 쿠키와 브라우저 언어를 판단하고, 한국어는 접두사 없이 영어만 /en을 붙이는 as-needed 라우팅 적용",
        "프로젝트·경력 내용은 TypeScript 데이터 파일로, 화면 문구는 메시지 JSON으로 분리해 컴포넌트 수정 없이 콘텐츠 갱신",
        "generateMetadata()로 프로젝트마다 제목과 설명 메타데이터 생성",
        "Vercel 배포에 Analytics와 Speed Insights를 연동해 방문과 성능을 측정",
      ],
      images: {
        architecture: "/images/projects/portfolio-architecture.png",
        extra: [
          {
            title: "앱 구조",
            src: "/images/projects/portfolio-app-structure.png",
            caption: "언어 라우트 아래에 홈과 프로젝트 상세가 있습니다. 화면은 섹션 컴포넌트로 나누고, 프로젝트와 경력 내용은 데이터 파일에, 화면 문구는 메시지 JSON에 분리했습니다.",
          },
          {
            title: "다국어 요청 처리 흐름",
            src: "/images/projects/portfolio-locale-request-flow.png",
            caption: "한국어는 주소에 접두사를 붙이지 않고 영어만 /en을 붙입니다. 접두사가 없으면 쿠키와 브라우저 언어로 판단해 영어 사용자를 /en으로 보냅니다.",
          },
          {
            title: "정적 페이지 생성 흐름",
            src: "/images/projects/portfolio-static-generation-flow.png",
            caption: "빌드할 때 언어 2개와 프로젝트 10개를 조합해 홈 2장과 상세 20장을 만듭니다. 새 프로젝트는 데이터 파일에 추가하고 다시 빌드하면 상세 페이지까지 생깁니다.",
          },
        ],
      },
      problems: [
        {
          title: "다국어 라우팅과 SSG 공존 문제",
          details: [
            "요청 정보로 언어를 판단하면 페이지가 동적 렌더링으로 바뀌어 정적 생성이 어려워짐",
            "언어마다 주소를 나누면서도 기본 언어인 한국어 주소는 짧게 유지해야 함",
          ],
        },
        {
          title: "콘텐츠와 화면 코드의 결합",
          details: [
            "프로젝트를 추가할 때마다 컴포넌트와 라우트를 함께 고치면 누락이 생기기 쉬움",
            "화면 문구를 두 언어로 일관되게 관리할 기준이 필요",
          ],
        },
      ],
      solutions: [
        {
          title: "next-intl 미들웨어와 언어별 정적 생성 결합",
          details: [
            "언어 결정은 미들웨어에 맡기고, 레이아웃과 페이지에서는 setRequestLocale로 언어를 고정해 정적 렌더링 유지",
            "layout의 generateStaticParams가 언어를, 상세 페이지의 generateStaticParams가 프로젝트를 만들어 조합",
            "localePrefix: as-needed로 /ko 요청은 접두사 없는 주소로 보내고, 한국어는 rewrite로 주소 유지",
          ],
        },
        {
          title: "데이터 파일과 메시지 JSON으로 콘텐츠 분리",
          details: [
            "프로젝트·경력·기술 스택을 src/data의 TypeScript 파일에서 관리",
            "화면 문구는 ko.json과 en.json에 나눠 두고 request.ts에서 언어에 맞는 파일만 로딩",
          ],
        },
      ],
      results: [
        "언어 2개와 프로젝트 10개로 홈 2장, 상세 20장을 정적으로 생성",
        "데이터 파일에 프로젝트를 추가하고 다시 빌드하면 목록과 두 언어의 상세 페이지까지 자동 반영",
        "재디자인 이전 측정 기준 Lighthouse Performance 96점(Desktop), Accessibility 100점, SEO 100점",
      ],
    },
  },
  {
    id: "youtube-clone",
    title: "Youtube 클론 코딩",
    description: "영상 업로드와 시청, 크리에이터 스튜디오, AI 제목·설명·썸네일 생성을 갖춘 유튜브 클론입니다. Next.js 15와 tRPC로 API를 구성하고, 영상 처리는 Mux 웹훅과 연동했습니다.",
    period: "2025.06.02 - 2025.06.28",
    team: "클론코딩 프로젝트",
    tech: ["Next.js 15", "React 19", "TypeScript", "tRPC", "TanStack Query", "Drizzle ORM", "PostgreSQL", "NeonDB", "Clerk", "Mux", "Upstash", "UploadThing", "OpenAI API", "Tailwind CSS", "shadcn/ui", "Vercel"],
    github: "https://github.com/backendVirtuoso/new-tube",
    demo: "https://new-tube-one-kappa.vercel.app/",
    category: "course",
    details: {
      service: "영상 업로드·시청·검색·추천, 댓글과 구독, 재생목록, 크리에이터 스튜디오를 구현한 풀스택 클론 프로젝트",
      highlights: [
        "브라우저가 Mux에 영상을 직접 올리고, 서명을 확인한 웹훅으로 처리 상태·재생 ID·자막 트랙을 저장하는 업로드 파이프라인 구현",
        "도메인별 tRPC 라우터 12개와 Drizzle 스키마 10개 테이블로 화면부터 DB까지 타입을 공유",
        "서버 컴포넌트에서 쿼리를 미리 시작하고 HydrateClient로 클라이언트에 넘겨, 구역마다 Suspense로 로딩 처리",
        "Upstash Workflow로 GPT-4o 제목·설명과 DALL·E 3 썸네일 생성을 백그라운드 작업으로 분리",
        "Clerk 인증과 사용자 웹훅 동기화, Redis 슬라이딩 윈도로 사용자마다 10초에 100번까지 API 호출 제한",
      ],
      images: {
        erd: "/images/projects/youtube-erd.png",
        architecture: "/images/projects/youtube-architecture.png",
        extra: [
          {
            title: "서버 구조",
            src: "/images/projects/youtube-backend-structure.png",
            caption: "모든 API는 Next.js 라우트 핸들러로 들어옵니다. 화면용 API는 도메인별 tRPC 라우터 12개로 나누고, 로그인이 필요한 요청은 protectedProcedure에서 사용자 확인과 호출 제한을 거칩니다.",
          },
          {
            title: "프론트엔드 구조",
            src: "/images/projects/youtube-frontend-structure.png",
            caption: "서버 컴포넌트 페이지가 데이터를 미리 요청하고, 클라이언트 섹션이 같은 쿼리를 이어받습니다. 섹션마다 Suspense와 ErrorBoundary로 로딩과 오류를 나누고, 기능은 도메인 모듈 안에 모았습니다.",
          },
          {
            title: "영상 업로드와 처리",
            src: "/images/projects/youtube-video-upload.png",
            caption: "서버는 업로드 주소만 만들고, 영상 파일은 브라우저가 Mux로 바로 올립니다. Mux가 처리 단계마다 웹훅을 보내면 서명을 확인하고 DB 상태를 갱신합니다. 처리 실패 이벤트가 오면 오류 상태를 저장합니다.",
          },
          {
            title: "AI 제목·설명·썸네일 생성 흐름",
            src: "/images/projects/youtube-ai-workflow.png",
            caption: "요청을 받은 tRPC는 작업만 등록하고 바로 응답합니다. 제목과 설명은 Mux 자막을 GPT-4o에 보내 만들고, 썸네일은 입력한 문장으로 DALL·E 3가 그립니다. 단계마다 나눠 실행하고 본인 영상인지 먼저 확인합니다.",
          },
          {
            title: "사용자 동기화와 API 인증",
            src: "/images/projects/youtube-auth-flow.png",
            caption: "로그인은 Clerk가 맡고, 사용자 정보는 웹훅으로 DB에 맞춥니다. 로그인이 필요한 API는 Clerk ID로 DB 사용자를 찾은 뒤, 사용자마다 10초에 100번까지 허용합니다. 사용자를 찾지 못하면 UNAUTHORIZED를 돌려줍니다.",
          },
          {
            title: "영상 페이지 조회 흐름",
            src: "/images/projects/youtube-watch-flow.png",
            caption: "서버가 영상, 댓글, 추천 쿼리를 미리 시작하고 화면이 결과를 이어받아 구역별로 표시합니다. 로그인한 사용자가 재생하면 조회 기록을 남기되, 같은 사람의 같은 영상은 한 번만 저장합니다.",
          },
        ],
      },
      problems: [
        {
          title: "영상 업로드와 인코딩의 서버 부담",
          details: [
            "영상 파일이 애플리케이션 서버를 거치면 전송 시간과 용량 부담이 커짐",
            "인코딩은 업로드가 끝난 뒤에도 이어지므로 처리 상태를 따로 추적해야 함",
          ],
        },
        {
          title: "목록마다 필요한 집계와 페이지 나누기",
          details: [
            "영상 목록마다 조회수·좋아요·댓글 수를 함께 보여 줘야 해 영상별로 따로 조회하면 쿼리가 늘어남",
            "무한 스크롤 중 새 영상이 추가되면 offset 방식은 항목이 겹치거나 빠질 수 있음",
          ],
        },
        {
          title: "오래 걸리는 AI 생성 작업",
          details: [
            "자막 읽기, AI 호출, 파일 저장을 한 요청에서 처리하면 응답을 오래 기다려야 함",
            "여러 외부 서비스를 순서대로 호출하므로 단계별로 나눠 처리할 필요가 있음",
          ],
        },
      ],
      solutions: [
        {
          title: "Mux 직접 업로드와 웹훅 상태 관리",
          details: [
            "tRPC는 업로드 주소만 만들고 videos에 waiting 상태를 저장, 파일은 브라우저가 Mux로 전송",
            "웹훅의 mux-signature를 확인한 뒤 생성·준비·실패·삭제·자막 이벤트별로 DB 갱신",
            "준비가 끝나면 썸네일과 미리보기를 UploadThing에 복사하고 재생 ID와 길이를 저장",
          ],
        },
        {
          title: "Drizzle 집계 서브쿼리와 커서 페이지네이션",
          details: [
            "$count 서브쿼리로 영상 목록과 조회수·반응 수를 한 쿼리에서 조회",
            "수정 시각과 id를 함께 커서로 쓰고, 한 건 더 조회해 다음 페이지 여부를 판단",
            "조회·반응·구독은 복합 기본 키로 같은 사용자의 중복 기록을 방지",
          ],
        },
        {
          title: "Upstash Workflow로 AI 작업 분리",
          details: [
            "tRPC는 작업만 등록하고 바로 응답하며, 영상 조회·AI 호출·저장을 단계로 나눠 실행",
            "Mux 자막을 GPT-4o에 보내 제목과 설명을 만들고, DALL·E 3 썸네일은 UploadThing에 저장",
            "모든 작업은 영상 소유자를 확인한 뒤 진행",
          ],
        },
      ],
      results: [
        "업로드부터 인코딩, 자막, 재생까지 이어지는 영상 처리 흐름 완성",
        "영상 파일이 애플리케이션 서버를 거치지 않는 직접 업로드 구조 구성",
        "AI 생성 작업을 요청 처리와 분리해 작업 등록 뒤 바로 응답하는 구조 구현",
        "Vercel에 배포해 운영",
      ],
    },
  },
  {
    id: "k-sketch",
    title: "K-Sketch",
    description: "여행 일정을 만들고 지도에서 경로를 확인하며 실시간으로 대화하는 여행 일정 플랫폼입니다. STOMP와 Kafka로 채팅을 처리하고, JWT와 소셜 로그인 3종을 적용한 5인 팀 프로젝트입니다.",
    period: "2024.10.21 - 2025.03.19",
    team: "5인 팀 프로젝트",
    tech: ["Spring Boot 3.3", "Java 17", "Spring Security", "MyBatis", "MySQL", "Redis", "Apache Kafka", "STOMP/WebSocket", "React 18", "Cloudtype"],
    github: "https://github.com/backendVirtuoso/K-Sketch",
    demo: "#",
    category: "team",
    details: {
      service: "여행 일정을 생성·관리하고, 공공 API 기반의 관광지·축제·숙박 정보를 탐색하며, 채팅방에서 대화할 수 있는 여행 일정 플랫폼",
      highlights: [
        "STOMP로 받은 채팅 메시지를 Kafka에 발행하고, 컨슈머가 저장과 구독자 전송을 맡는 실시간 채팅 구현",
        "채팅 메시지는 MySQL에 저장하고 Redis 목록에는 방마다 최근 100건만 유지, 채팅방 목록은 Redis hash로 관리",
        "Spring Security 필터로 JWT 무상태 인증을 구성하고 Naver·Google·Kakao 소셜 로그인 연동",
        "날짜·장소·숙박 선택을 바탕으로 AI가 날짜별 일정을 만들고 Tmap으로 경로를 표시하는 일정 작성 흐름 구성",
        "Cloudtype 기반 백엔드/프론트엔드 운영 배포 환경 구축 및 커스텀 도메인(k-sketch.site) 연결",
        "PR 템플릿 도입 및 Git Flow 브랜치 전략 수립으로 코드 리뷰 프로세스 정착에 기여",
      ],
      images: {
        erd: "/images/projects/k-sketch-erd.png",
        architecture: "/images/projects/k-sketch-architecture.png",
        extra: [
          {
            title: "백엔드 구조",
            src: "/images/projects/k-sketch-backend-structure.png",
            caption: "REST 요청은 시큐리티 필터를 지나 컨트롤러로, 채팅은 STOMP 메시지와 Kafka 토픽으로 들어옵니다. 데이터는 MyBatis 매퍼로 MySQL에 저장하고, 채팅방 목록은 Redis에 둡니다.",
          },
          {
            title: "프론트엔드 구조",
            src: "/images/projects/k-sketch-frontend-structure.png",
            caption: "화면은 React Router로 나누고, 전역 모달과 배너는 Redux, 날씨 위치는 Recoil, 서버 데이터 일부는 TanStack Query로 관리합니다. 지도와 AI 일정은 화면에서 외부 API를 직접 부릅니다.",
          },
          {
            title: "채팅 메시지 처리 흐름",
            src: "/images/projects/k-sketch-chat-message-flow.png",
            caption: "보낸 사람의 STOMP 메시지를 바로 저장하지 않고 Kafka에 발행합니다. 컨슈머가 MySQL에 저장하고 Redis 목록을 최근 100건으로 자른 뒤 채팅방 구독자에게 보냅니다. 처리 중 오류가 나면 로그만 남기고 다음 메시지로 넘어갑니다.",
          },
          {
            title: "채팅방 입장",
            src: "/images/projects/k-sketch-chat-room-enter.png",
            caption: "방에 들어가면 방 정보와 이전 메시지 조회, 웹소켓 연결을 함께 시작합니다. 방 정보는 Redis에서, 이전 메시지 100건은 MySQL에서 읽습니다. 연결이 끊기면 5초 뒤 다시 연결합니다.",
          },
          {
            title: "로그인과 JWT 인증",
            src: "/images/projects/k-sketch-login.png",
            caption: "아이디 로그인은 10시간, 소셜 로그인은 30분짜리 JWT를 발급합니다. 소셜 로그인은 처음 온 사용자를 회원으로 저장합니다. 이후 요청은 세션 없이 토큰의 서명과 만료만 확인합니다.",
          },
          {
            title: "여행 일정 생성 흐름",
            src: "/images/projects/k-sketch-trip-schedule-flow.png",
            caption: "날짜, 장소, 숙박을 고르면 브라우저가 OpenAI에 요청해 날짜별 일정을 JSON으로 받고, Tmap으로 경로를 그립니다. 순서를 고치면 경로를 다시 그리고, 저장할 때는 일정 전체를 JSON 문자열로 보냅니다.",
          },
        ],
      },
      problems: [
        {
          title: "채팅 저장과 전달이 요청 처리에 묶이는 문제",
          details: [
            "메시지를 받는 자리에서 바로 저장하면 DB 지연이 채팅 수신까지 늦출 수 있음",
            "입장할 때 이전 대화를 보여 주려면 메시지를 남기고 시간순으로 다시 읽어야 함",
          ],
        },
        {
          title: "로그인 방식마다 다른 사용자 정보",
          details: [
            "아이디 로그인과 소셜 로그인 3종의 응답 형식이 서로 다름",
            "프론트엔드와 백엔드를 따로 배포해 서버 세션 대신 도메인과 무관한 인증 방식이 필요",
          ],
        },
        {
          title: "여러 장소와 숙소의 동선 계획",
          details: [
            "날짜별 활동 시간과 숙소 위치를 함께 고려해 방문 순서를 정해야 함",
            "순서를 바꿀 때마다 지도 경로도 다시 그려야 함",
          ],
        },
      ],
      solutions: [
        {
          title: "Kafka로 채팅 수신과 저장을 분리",
          details: [
            "컨트롤러는 메시지를 Kafka 토픽(2 파티션)에 발행만 하고, KafkaConsumer가 저장과 구독자 전송을 처리",
            "컨슈머는 MySQL에 저장한 뒤 Redis 목록을 100건으로 자르고 /sub/kafkachat/room/{roomId} 구독자에게 전송",
            "화면은 이전 메시지 100건을 불러오고, 연결이 끊기면 5초 뒤 다시 연결",
          ],
        },
        {
          title: "JWT와 OAuth2 로그인 통합",
          details: [
            "제공자별 응답을 공통 인터페이스로 감싸고, 처음 로그인한 사용자를 회원으로 저장",
            "아이디 로그인은 10시간, 소셜 로그인은 30분 JWT를 발급하고 JwtFilter가 이후 요청을 인증",
            "관리자 API는 ROLE_ADMIN만 접근하도록 제한",
          ],
        },
        {
          title: "AI 일정 생성과 Tmap 경로 연동",
          details: [
            "선택한 장소·숙소 좌표와 활동 시간을 OpenAI에 보내 날짜별 일정을 JSON으로 받음",
            "Tmap 대중교통·경로 API 응답을 지도에 그리고, 드래그로 순서를 바꾸면 경로를 다시 표시",
            "일정 전체를 JSON으로 저장하고, 수정할 때는 작성자인지 확인",
          ],
        },
      ],
      results: [
        "채팅 수신과 저장을 Kafka로 분리해 저장 처리가 메시지 수신 요청을 막지 않는 구조 구성",
        "아이디 로그인과 소셜 로그인 3종을 하나의 JWT 인증 방식으로 통합",
        "일정 생성부터 경로 확인, 편집, 저장까지 이어지는 여행 계획 흐름 완성",
        "프론트엔드와 백엔드를 Cloudtype에 배포하고 커스텀 도메인으로 운영",
      ],
    },
  },
  {
    id: "old-portfolio",
    title: "(구) 개인 포트폴리오 웹 사이트 구축",
    description: "Spring Boot와 Spring Data JPA를 활용하여 OAuth2 소셜 로그인과 이메일 발송 기능을 구현한 포트폴리오 웹사이트입니다. GitHub Actions + Cloudtype 기반 CI/CD 자동 배포를 적용했습니다.",
    period: "2024.07.29 - 2024.08.18",
    team: "개인 프로젝트",
    tech: ["Spring Boot", "Spring Data JPA", "Thymeleaf", "PostgreSQL", "Spring Mail", "GitHub Actions", "Cloudtype"],
    github: "https://github.com/backendVirtuoso/portfolio-website",
    demo: "#",
    category: "personal",
    details: {
      service: "방문자에게 반응형 포트폴리오 전시 페이지와 실시간 이메일 문의 기능을 제공하는 풀스택 웹 애플리케이션",
      highlights: [
        "GitHub Actions + Cloudtype 기반 CI/CD 파이프라인 구축 (main 브랜치 push 시 자동 배포)",
        "SMTP 인증 실패 및 네트워크 오류 발생 시 사용자에게 피드백이 전달되지 않는 문제를 Try-Catch 처리와 Flash Attributes 기반 PRG(Post-Redirect-Get) 패턴으로 개선하여 Redirect 이후에도 성공/실패 메시지를 유지하도록 구현하고, 이메일 발송 성공률을 95% → 98%로 향상시키며 UX를 개선함",
        "JAR 패키징 후 실행 시 발생하던 정적 리소스(CSS/JS) 404 오류를 해결하기 위해 application.yml에 static-path-pattern 및 static-locations를 명시적으로 설정하고, Thymeleaf th:href=\"@{...}\" 문법을 적용하여 개발·운영 환경 간 리소스 경로 차이를 해소함",
        "콘텐츠 삭제 시 데이터가 물리적으로 제거되는 문제를 Soft Delete 패턴(isActive 필드)으로 개선하고, findAllByIsActive() 기반 JPA 쿼리 메서드를 도입하여 활성/비활성 데이터를 분리 관리함으로써 복구 가능 구조를 설계함",
      ],
      images: {
        erd: "/images/projects/old-portfolio-erd.jpg",
        architecture: "/images/projects/old-portfolio-architecture.jpg",
      },
      problems: [
        {
          title: "수동 빌드/배포 프로세스로 인한 생산성 저하",
          details: [
            "코드 수정 시마다 수동으로 빌드 및 배포 수행",
            "평균 10분 이상의 배포 시간 소요",
          ],
        },
        {
          title: "배포 과정의 일관성 부재",
          details: [
            "개발자마다 다른 배포 방식으로 환경 불일치 발생 가능성",
            "휴먼 에러로 인한 배포 실패 위험",
          ],
        },
        {
          title: "빠른 피드백 루프 부재",
          details: [
            "코드 변경 후 결과 확인까지 시간 지연",
            "반복적인 수정-배포 사이클에서 비효율 누적",
          ],
        },
      ],
      solutions: [
        {
          title: "GitHub Actions 워크플로우 구성",
          details: [
            "main 브랜치 푸시 시 자동으로 빌드 트리거",
            "YAML 기반 워크플로우 파일로 빌드 단계 정의",
          ],
        },
        {
          title: "Cloudtype 연동 자동 배포 파이프라인 구축",
          details: [
            "GitHub → Build → Deploy → Cloudtype 자동화",
            "Cloudflare Custom Domain 연동으로 도메인 설정",
          ],
        },
        {
          title: "빌드 캐싱 최적화",
          details: [
            "Gradle 의존성 캐싱으로 반복 빌드 시간 단축",
            "빌드 아티팩트 재사용으로 배포 속도 향상",
          ],
        },
      ],
      results: [
        "배포 소요 시간 80% 단축: 10분 → 2분 내외",
        "운영 효율성 극대화: 자동화로 개발 집중도 향상",
        "일관된 배포 품질: 휴먼 에러 제거 및 배포 프로세스 표준화",
      ],
    },
  },
  {
    id: "finance-project",
    title: "금융 프로젝트",
    description: "Spring Framework 5.x 기반의 금융기관 내부 업무 시스템입니다. MyBatis 동적 쿼리 기능을 구현했습니다.",
    period: "2024.07.04 - 2024.07.25",
    team: "6인 팀 프로젝트",
    tech: ["Vue.js", "JSP", "HTML5", "CSS3", "JavaScript", "Spring", "PostgreSQL"],
    github: "https://github.com/GSITM-Team3/financial-project",
    demo: "#",
    category: "team",
    details: {
      service: "금융기관 내부 업무 시스템에서 복합 조건 검색과 데이터 관리를 지원하는 웹 애플리케이션",
      highlights: [
        "MyBatis 동적 쿼리로 12가지 검색 조건 조합을 단일 매퍼로 처리",
        "Spring MVC 3계층 컨벤션 수립으로 팀 모듈 통합 효율화",
        "파라미터 바인딩(#{})으로 SQL Injection 원천 방지",
      ],
      problems: [
        {
          title: "12가지 검색 조건의 동적 쿼리 처리",
          details: [
            "금융 업무에서 날짜 범위 + 거래 유형 + 금액 범위 + 고객명 등 12가지 조건의 자유로운 조합 필요",
            "정적 SQL로 모든 조합(2^12 = 4,096가지)에 대응하려면 수십 개의 쿼리 작성·관리 필요",
            "애플리케이션 레벨 문자열 SQL 동적 생성 시 SQL Injection 위험성 증가",
          ],
        },
        {
          title: "팀원 간 코드 스타일/계층 구조 불일치",
          details: [
            "6인 팀에서 각자 개발한 모듈의 코드 스타일과 계층 구조가 달라 통합 시 충돌 빈번",
            "Controller에서 직접 SQL을 호출하거나 Service 없이 DAO를 직접 사용하는 코드 존재",
          ],
        },
      ],
      solutions: [
        {
          title: "MyBatis 동적 SQL 태그로 단일 XML 매퍼 처리",
          details: [
            "<if test=\"\">로 조건 존재 여부에 따른 동적 WHERE절 생성",
            "<foreach>로 IN 절 동적 구성, <choose>로 정렬 조건 분기 처리",
            "파라미터 바인딩(#{})으로 SQL Injection 원천 방지",
          ],
        },
        {
          title: "Spring MVC Controller-Service-DAO 3계층 규칙 수립",
          details: [
            "Controller(요청/응답), Service(비즈니스 로직), DAO(데이터 접근) 역할 명확 분리",
            "코드 리뷰로 계층 규칙 준수 여부 확인",
            "모듈 간 통합 시 충돌 최소화, 비즈니스 로직 재사용성 향상",
          ],
        },
      ],
      results: [
        "12가지 검색 조건의 모든 조합을 단일 XML 매퍼 파일로 관리",
        "Spring MVC 3계층 컨벤션으로 모듈 간 결합도 최소화",
        "Vue.js 프론트엔드와 RESTful API 안정적 연동",
      ],
    },
  },
  {
    id: "jeju-for-suffer",
    title: "Jeju for suffer (실시간 모니터링)",
    description: "Spring Boot 기반 제주도 해수욕장 종합 정보 플랫폼으로, 실시간 수질 데이터 시각화, 기상청 날씨 정보, 서핑 클래스 예약 시스템을 제공합니다.",
    period: "2024.06.21 - 2024.07.03",
    team: "6인 팀 프로젝트",
    tech: ["Spring Boot", "Spring Security 6", "Spring Data JPA", "H2 Database", "Thymeleaf"],
    github: "https://github.com/GSITM-Team3/spring-environment-monitoring",
    demo: "#",
    category: "team",
    details: {
      service: "제주도 18개 해수욕장의 수질 데이터, 기상 정보, 서핑 강습 예약, 커뮤니티 기능을 하나의 플랫폼에 통합한 서핑 정보 서비스",
      highlights: [
        "기상청 단기예보 API 연동을 통한 기온·풍속·파고·풍향 날씨 정보 제공",
        "게시글 검색(작성자/위치 기반) 및 페이지네이션(3건 단위) 구현",
        "WebMvcConfig를 통한 정적 리소스 매핑 및 파일 업로드 경로 설정 (최대 20MB)",
        "Notion 기반 기능 명세서 작성",
      ],
      images: {
        erd: "/images/projects/jeju-for-suffer-erd.jpg",
        architecture: "/images/projects/jeju-for-suffer-architecture.jpg",
      },
      problems: [
        {
          title: "외부 날씨 API JSON 파싱 오류",
          details: [
            "기상청 실시간 API 응답의 복잡한 JSON 중첩 구조",
            "실제 응답 구조와 DTO 매핑 로직 불일치로 예외 발생",
          ],
        },
        {
          title: "대량 게시글 조회 시 성능 저하",
          details: [
            "페이지네이션 미적용으로 전체 데이터 한 번에 로딩",
            "게시글 수 증가에 따른 응답 시간 선형 증가",
          ],
        },
        {
          title: "참조 무결성 제약 조건 처리 미흡",
          details: [
            "회원 탈퇴 시 연관 데이터(게시글, 댓글, 좋아요, 예약) 처리 문제",
            "FK 제약조건으로 인한 삭제 실패",
          ],
        },
      ],
      solutions: [
        {
          title: "응답 전문 분석 및 DTO 매핑 로직 재설계",
          details: [
            "API 문서와 실제 응답 구조 비교 분석",
            "다양한 응답 형태에 대응할 수 있는 유연한 DTO 설계",
            "예외 처리 강화로 파싱 실패 시 폴백 로직 구현",
          ],
        },
        {
          title: "JPA Pageable 적용으로 쿼리 최적화",
          details: [
            "페이지 단위 조회로 한 번에 가져오는 데이터 양 제한",
            "정렬 조건 추가로 최신 게시글 우선 표시",
          ],
        },
        {
          title: "참조 무결성 유지하면서 회원 탈퇴 처리",
          details: [
            "연관 데이터 순차 삭제 로직 구현 (좋아요 → 댓글 → 게시글 → 예약 → 회원)",
            "트랜잭션 처리로 데이터 일관성 보장",
          ],
        },
      ],
      results: [
        "데이터 파싱 오류 해결: 서비스 안정성 확보 및 날씨 정보 정상 표시",
        "대량 조회 성능 개선: 페이지네이션 적용으로 일정한 응답 속도 유지",
        "회원 관리 기능 완성: 참조 무결성 유지하면서 회원 탈퇴 처리 가능",
      ],
    },
  },
  {
    id: "traffic-safety",
    title: "React SPA \n경기도 사고 유형별 위치 조회 프로젝트",
    description: "경기도 교통사고 다발지역 정보를 조회하고 카카오맵 API로 시각화하는 React 기반 교통안전 프로젝트입니다. react-virtualized를 활용한 렌더링 최적화와 사고유형별/지역별/연도별 검색 기능을 제공합니다",
    period: "2024.05.28 - 2024.06.04",
    team: "6인 팀 프로젝트",
    tech: ["HTML5", "CSS", "JavaScript", "React"],
    github: "https://github.com/backendVirtuoso/gsitm-react-traffic-safety",
    demo: "https://backendvirtuoso.github.io/gsitm-react-traffic-safety/",
    category: "team",
    details: {
      service: "경기도 교통사고 다발지역 데이터를 지도 위에 시각화하고 사고유형/지역/연도별 필터링을 제공하는 교통안전 정보 플랫폼",
      highlights: [
        "react-virtualized로 5,000건 이상 데이터 렌더링 성능 80% 향상 (DOM 노드 5,000개→30개)",
        "카카오맵 API + MarkerClusterer로 사고 위치 시각화 및 사고유형별 마커 색상 분리",
        "useMemo + useCallback 메모이제이션으로 필터 변경 시 불필요한 재계산/리렌더링 방지",
        "GitHub Pages 배포 — 실제 접속 가능한 교통안전 정보 웹 서비스 운영",
      ],
      problems: [
        {
          title: "5,000건 데이터 동시 렌더링 시 브라우저 프리징",
          details: [
            "모든 DOM 노드를 한 번에 생성하여 브라우저 메인 스레드 블로킹",
            "초기 렌더링 시 3초 이상 프리징, 스크롤 시 프레임 드롭(10fps 이하)",
          ],
        },
        {
          title: "지도 위 대량 마커 시각화 성능 문제",
          details: [
            "5,000개 이상의 마커를 카카오맵에 동시 표시 시 렌더링 성능 급격히 저하",
            "마커가 겹쳐서 정보 식별 불가",
          ],
        },
        {
          title: "복합 필터링 상태 관리 복잡도",
          details: [
            "사고유형/지역/연도 필터 상태를 여러 컴포넌트(리스트, 지도, 통계)에서 공유 필요",
            "필터 조건 변경 시 5,000건 전체 데이터 순회로 UI 반응 지연",
          ],
        },
      ],
      solutions: [
        {
          title: "react-virtualized 가상 스크롤링 적용",
          details: [
            "화면에 보이는 20~30개 항목만 DOM에 유지, 스크롤 위치에 따라 동적 교체",
            "DOM 노드 수 5,000개→30개로 감소, 60fps 스크롤 안정 유지",
          ],
        },
        {
          title: "카카오맵 MarkerClusterer 클러스터링",
          details: [
            "줌 레벨에 따라 인접 마커를 자동 그룹핑하여 가독성 확보",
            "사고 유형별(차대차/차대사람/단독사고) 마커 색상 분리로 시각적 구분",
          ],
        },
        {
          title: "useState + useMemo 조합으로 필터 상태 관리 최적화",
          details: [
            "useMemo로 필터링 결과를 캐싱하여 동일 조건 재계산 방지",
            "useCallback으로 이벤트 핸들러 메모이제이션하여 하위 컴포넌트 불필요한 리렌더링 방지",
          ],
        },
      ],
      results: [
        "렌더링 성능 80% 향상: DOM 노드 5,000개→30개, 초기 렌더링 시간 대폭 단축",
        "카카오맵 MarkerClusterer로 5,000개 마커 가독성 확보",
        "React Hooks 기반 효율적 상태 관리 패턴 정립",
        "GitHub Pages 배포로 실제 사용 가능한 웹 서비스 운영",
      ],
    },
  },
]
