# 🖥️ AI Agent 기반 이커머스 업무 자동화 플랫폼

기업의 주문·반품·환불·정산 데이터를 통합하고, 규칙 기반 비즈니스 로직과 AI Agent를 결합해 <Br> 
업무 탐지부터 분석·승인·실행까지자동화하는 **기업용 업무 자동화 플랫폼**입니다.

> 단순한 AI 분석 및 추천을 넘어, 기업의 업무 정책에 따라 AI가 필요한 데이터를 조회하고 <Br>
처리안을 작성하며, 운영자의 승인 이후 시스템이 업무를 실행하는 구조를 목표로 합니다.

> 검증 및 시연에는 합성 주문 데이터와 테스트용 외부 시스템을 사용합니다.
 
> **개발 진행 중 · 2026.12 ~ 현재**

<br>

### 📌 업무 자동화 흐름

```mermaid
flowchart TD
    Source["외부 쇼핑몰 · ERP · 자체 주문 시스템"]
    Connector["API · 파일 연동 · RPA"]
    Data["주문 데이터 수집 및 표준화"]
    Batch["Spring Batch · 규칙 기반 예외 탐지"]
    Check{"예외 조건 충족 여부"}
    Queue["예외 건 저장 · SQS 분석 요청"]
    Agent["AI Agent · Tool Calling"]
    Plan["근거 기반 분석 및 처리안 작성"]
    Review{"운영자 검토 및 승인"}
    Execute["업무 실행 · 권한 및 멱등성 검증"]
    Audit["실행 결과 및 감사 로그 저장"]
    End["처리 종료"]

    Source --> Connector --> Data --> Batch --> Check
    Check -->|"정상"| End
    Check -->|"예외 발견"| Queue
    Queue --> Agent --> Plan --> Review
    Review -->|"수정 요청"| Agent
    Review -->|"반려"| Audit
    Review -->|"승인"| Execute --> Audit
```

### 📌 주요 기능
> 실제 환불 및 외부 시스템 변경은 운영자의 승인과 서버의 비즈니스 규칙 검증을 거쳐 실행하도록 설계합니다.

| 구분 | 구현 목표 |
| :---: | :--- |
| **데이터 통합** | 외부 주문 데이터 수집, 채널별 데이터 표준화 및 중복 적재 방지 |
| **주문 운영 서비스** | 주문·반품·환불·결제 조회, 예외 탐지, 업무 정책 및 운영 이력 관리 |
| **AI Agent 서비스** | 비동기 요청 수신, 도구 선택, 근거 수집, 원인 분석 및 실행 계획 작성 |
| **업무 자동화** | 운영자 승인 이후 환불 처리 및 외부 시스템 반영 |
| **Skill · Workflow** | 업무별 실행 절차, 사용 가능 도구, 프롬프트 및 승인 조건 관리 |
| **운영자 화면** | 업무 현황 조회, 자연어 업무 요청, AI 처리안 검토·승인·반려 |
| **AI Governance** | 역할별 접근 제어, 도구 실행 권한, 개인정보 마스킹 및 감사 로그 |

<br>

### 📌 담당 핵심 파트

> 기업의 기존 업무 시스템과 연동할 수 있는 데이터 통합 구조를 설계하고, 규칙 기반 비즈니스 로직과 <Br>
> AI Agent를 결합한 하이브리드 업무 자동화 아키텍처를 구축하는 것을 목표로 합니다.

#### 1) 서비스와 데이터 경계 분리

- **주문 운영 서비스** — 주문·반품·환불·정산 데이터, 업무 정책, 운영자 검토 및 실행 이력 관리
- **AI Agent 서비스** — 분석 작업, 업무 Skill, 도구 호출, 실행 계획 및 처리 상태 관리
- **데이터 접근** — 단일 PostgreSQL 인스턴스에서 서비스별 스키마와 접속 계정을 분리
- **서비스 연동** — 내부 REST API 및 Amazon SQS를 활용한 서비스 간 통신 구조 설계

#### 2) 다채널 데이터 수집 및 표준화

- **API 연동** — 공식 API를 활용한 외부 쇼핑몰 및 ERP 데이터 수집
- **RPA 연동** — 공식 API가 없는 시스템을 대상으로 승인된 환경에서 브라우저 자동화 적용
- **데이터 표준화** — 채널마다 다른 주문 번호, 상품 정보, 금액 및 주문 상태를 공통 데이터 모델로 변환
- **중복 방지** — 외부 주문 식별자 기반 중복 적재 방지 및 수집 실패 이력 관리

#### 3) 규칙 기반 처리와 AI Agent의 하이브리드 구조

- **Rule-Based Processing** — 금액 계산, 기한 비교, 환불 누락 및 정산 불일치 등 명확한 규칙은 Java 비즈니스 로직으로 처리
- **Spring Batch** — 대량 주문 데이터를 청크 단위로 검사하고 예외 후보 등록
- **AI Agent** — 예외 원인 분석, 추가 근거 수집 및 상황별 처리안 작성
- **역할 분리** — 확정적인 업무 규칙과 유연한 AI 추론을 분리해 정확성·처리 비용·운영 안정성을 고려

#### 4) Amazon SQS 비동기 처리와 멱등성

- **비동기 처리** — 예외 탐지와 AI 분석을 분리해 분석 지연이 주문 검사에 영향을 주지 않도록 설계
- **메시지 발행** — Transactional Outbox를 활용한 업무 데이터 저장과 메시지 발행 간 정합성 확보 예정
- **멱등 처리** — 동일 메시지가 재전달되더라도 분석 결과 및 업무 실행이 중복되지 않도록 설계
- **실패 처리** — 재시도 정책과 DLQ를 활용한 실패 요청 격리 및 복구 검증 예정

#### 5) Spring AI 기반 업무 수행형 Agent

- **Tool Calling** — LLM이 업무에 필요한 도구를 선택하면 Agent 서비스가 해당 데이터를 조회하고 결과를 전달
- **근거 기반 분석** — 주문·반품·결제·환불 이력과 기업별 정책을 바탕으로 원인 분석 및 처리안 생성
- **Skill 관리** — 업무 목적, 사용 가능 도구, 필수 검증 절차 및 승인 조건을 재사용 가능한 단위로 관리
- **Workflow** — 고정된 업무 규칙과 상황에 따른 유연한 도구 선택을 결합
- **모델 연동** — 로컬 LLM 기반 개발 및 OpenAI API 연동 검증 예정

#### 6) 운영자 승인 및 업무 실행

- **Human-in-the-Loop** — AI가 작성한 처리안에 대해 운영자가 검토·수정·승인·반려
- **실행 제어** — 서버에서 승인 상태, 업무 정책, 접근 권한 및 데이터 변경 여부를 검증한 이후 실행
- **Action Executor** — 승인된 요청을 대상으로 환불 처리 및 외부 시스템 연동
- **실행 이력** — 분석 근거, 승인자, 실행 결과 및 실패 원인 기록

#### 7) 기업별 업무 정책 및 AI Governance

- **정책 설정** — 기업별 환불 기한, 승인 조건, 처리 권한 및 검사 주기 관리
- **권한 제어** — Spring Security 기반 역할별 접근 제어 및 도구 실행 범위 제한
- **데이터 보호** — 외부 모델에 전달하는 데이터의 민감정보 마스킹 및 최소화
- **감사 추적** — 데이터 조회부터 AI 분석, 운영자 검토 및 실제 실행까지 업무 이력 기록

<br>

### 📌 기술 스택 및 배포
> 기술 스택에는 현재 개발 중인 기능과 향후 도입 예정인 기술이 포함되어 있습니다.

| 구분 | 기술 | 실행·배포 환경 |
| :---: | :--- | :--- |
| **Frontend** | Next.js, Axios | Docker Compose → AWS EC2 |
| **Backend** | Java 21, Spring Boot, JPA, Spring Batch | Docker Compose → Amazon ECS on EC2 |
| **AI Agent** | Spring AI, Tool Calling | 로컬 LLM → OpenAI API |
| **Integration** | REST API, Playwright, RPA | 테스트용 외부 API 및 포털 |
| **Database** | PostgreSQL, Flyway | 로컬 PostgreSQL → Neon |
| **Message Queue** | Amazon SQS, DLQ | AWS |
| **Security** | Spring Security, JWT, RBAC | 역할별 접근 및 도구 권한 제어 |
| **Container · Logs** | Docker, Amazon ECR, CloudWatch | Docker Desktop → AWS |
| **Test · CI/CD** | JUnit, GitHub Actions | 통합 테스트 및 자동 빌드·배포 |

<Br>

### 📌 서비스 아키텍처

> 주문 운영 서비스와 AI Agent 서비스를 독립적으로 배포하고, 서비스별 데이터 접근 범위를 분리합니다. <br>
최종 배포는 **Amazon ECS on EC2 기반의 독립적인 서비스 운영 구조**를 목표로 합니다.

```mermaid
flowchart TB
    External["외부 쇼핑몰 · ERP"]
    Model["Local LLM · OpenAI API"]
    Queue["Amazon SQS · DLQ"]

    subgraph Host["AWS EC2 · ECS"]
        UI["Next.js 운영자 화면"]

        subgraph Order["Order Service"]
            Connector["API · RPA Connector"]
            Rule["Spring Batch · Rule Engine"]
            Approval["승인 · 권한 검증"]
            Executor["Action Executor"]

            Connector --> Rule
            Approval --> Executor
        end

        subgraph Agent["AI Agent Service"]
            Worker["SQS Worker"]
            AI["Spring AI · Agent"]
            Skill["Skill · Tool Registry"]

            Worker --> AI
            AI <--> Skill
        end
    end

    subgraph DB["PostgreSQL"]
        OrderDB["order_ops"]
        AgentDB["ai_analysis"]
    end

    External -->|"데이터 수집"| Connector
    UI -->|"조회 · 업무 요청 · 검토"| Order
    Rule -->|"분석 요청"| Queue
    Queue -->|"작업 수신"| Worker
    AI <-->|"도구 호출 및 추론"| Model
    AI -->|"업무 근거 조회"| Order
    Agent -->|"분석 결과 이벤트"| Queue
    Queue -->|"결과 반영"| Approval
    Executor -->|"승인된 업무 실행"| External
    Order <--> OrderDB
    Agent <--> AgentDB
```

### 📌 테스트 및 CI/CD
> GitHub Actions를 활용해 백엔드 테스트·빌드와 프론트엔드 린트·빌드를 자동화하고, 이후 AWS 배포 파이프라인으로 확장할 예정입니다.

| 검증 항목 | 완료 기준 |
| :--- | :--- |
| **데이터 수집 및 표준화** | 채널별 주문 데이터 변환, 중복 수집 및 실패 데이터 검증 |
| **대량 배치 및 복구** | 합성 주문 10만 건 처리 시간 측정, 실패 후 재시작 및 예외 후보 중복 방지 검증 |
| **SQS 멱등성** | 동일 분석 요청이 반복 수신되어도 중복 결과가 생성되지 않는지 검증 |
| **AI Agent** | 실제 모델의 도구 호출, 근거 수집 및 구조화된 처리안 생성 검증 |
| **승인 및 업무 실행** | 미승인 요청 차단, 승인된 요청의 실행 및 중복 환불 방지 검증 |
| **보안 및 감사** | 역할별 접근 제어, 민감정보 보호 및 실행 이력 검증 |
| **서비스 독립 배포** | AI Agent 서비스 중지 및 재배포 시에도 주문 운영 서비스 유지 |



<br>

### 📌 개발 로드맵

- [x] Phase 01. 주문 운영 서비스 및 데이터 모델 구현
- [ ] Phase 02. 다채널 데이터 수집 및 표준화
- [ ] Phase 03. Spring Batch 기반 예외 탐지
- [ ] Phase 04. Amazon SQS 비동기 처리 및 멱등성
- [ ] Phase 05. AI Agent 및 Tool Calling
- [ ] Phase 06. 운영자 승인 및 업무 실행
- [ ] Phase 07. Skill · Workflow · 기업별 정책 관리
- [ ] Phase 08. 자연어 업무 요청 및 정산 대사
- [ ] Phase 09. 보안·통합 테스트·CI/CD·AWS 배포

<details>
<summary>로컬 검증 및 시연 순서</summary>

1. Docker Desktop에서 PostgreSQL과 애플리케이션을 실행합니다.
2. 테스트용 외부 시스템으로부터 주문 데이터를 수집하고 표준화합니다.
3. Spring Batch로 환불 누락 주문을 탐지합니다.
4. SQS를 통해 AI Agent에 비동기 분석 작업을 요청합니다.
5. AI Agent가 도구를 호출하고 근거가 포함된 처리안을 생성합니다.
6. 운영자가 처리안을 검토하고 승인합니다.
7. 테스트용 환불 API를 호출하고 실행 결과 및 감사 로그를 확인합니다.

로컬 실행 명령과 환경변수 예시는 구현 진행에 따라 추가할 예정입니다.

</details>
