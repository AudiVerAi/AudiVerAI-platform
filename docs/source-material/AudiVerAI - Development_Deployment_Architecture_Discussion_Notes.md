# AudiVerAI — Development, Deployment & Architecture Discussion Notes

**Document ID:** AVAI-ARCH-001  
**Version:** 2.0 — Revised technical discussion baseline  
**Date:** 11 October 2026  
**Status:** **PROPOSED — requires Software Architect and business-owner approval**  
**Product:** AudiVerAI — AI-Powered Audit Automation & Assurance  
**Primary domain:** `audiverai.com` (reported registered; DNS/deployment not verified)  
**Brand palette:** Azure `#00A5E9`; Navy `#1C4475`  
**Project type:** **Greenfield** — no existing Audit360/Auditrai/AudiVerAI implementation is assumed.

> **Document control:** This is an updated version of the eight-page *Development & Deployment Environment – Architecture Discussion Notes*. It preserves the original Nginx → Dockerized Node.js → MySQL architectural concept, adds AudiVerAI product requirements and AWS-oriented options, and identifies decisions still open. “Recommended” does **not** mean provisioned, running, or approved.

## 1. Purpose and scope

Establish an implementation-ready **discussion baseline** for: (a) Windows-based local development; (b) GitHub collaboration and automated delivery; (c) Ubuntu/Nginx/Node.js/Docker deployment; (d) MySQL connectivity and AWS-compatible production hosting; (e) auditable, secure multi-tenant SaaS fundamentals; and (f) architectural hooks for multi-domain audits, first-/second-/third-party governance and controlled Agentic AI.

**Out of scope for this decision document:** finished UI designs, finalized cloud cost estimates, detailed physical database DDL, all functional user stories, certification-body rulebooks, a production security certification, and claims that infrastructure is already operational.

### 1.1 Source versus enhancements

| Category | Treatment |
|---|---|
| **From original architect notes** | Ubuntu; Nginx serves compiled SPA and reverse-proxies API; Node.js backend in Docker; MySQL 8.4 proposed on Ubuntu host; `/var/www/<application-name>/`; Windows development; GitHub; environment-based configuration, HTTPS, backups and rollback. |
| **Updated AudiVerAI direction** | Product name/domain, Angular preference, multi-domain audit engine, first → second → third party progression, Phase 2 governed Agentic AI, AI evidence integrity, and new greenfield baseline. |
| **Recommended technical upgrades** | Angular 22; Node.js 24 LTS + NestJS/TypeScript; MySQL 8.4; Docker Compose locally; RDS for production where economically appropriate; S3 evidence; CI-built immutable images; monitoring, authorization, secrets and recovery controls. |
| **Still to confirm** | Actual AWS topology, database location, EC2/VPC/network plan, Ubuntu AMI/version, budget, hosting region, CI/CD ownership, frontend hosting choice, availability and recovery targets. |

## 2. Guiding decisions and principles

1. **Greenfield product:** Do not claim that a backend, database, health endpoint, repository, or deployed application already exists.
2. **Modular monolith first:** One NestJS application with separately bounded modules; extract workers/services only when justified.
3. **One shared audit engine:** Separate **audit domain** (ISO, education, etc.) from **audit party** (FIRST, SECOND, THIRD).
4. **Configuration and versioning:** Audit criteria, rules, policies, reports and approvals must be versioned; avoid hardcoded ISO clause IDs throughout the data model.
5. **Human authority:** AI may propose and prepare, but qualified/authorized professionals approve findings and conclusions; certification decisions remain with the certification body.
6. **Secure by default:** Tenant-aware backend permissions, no public evidence buckets, least-privilege credentials, auditable changes and controlled AI data access.
7. **No premature distributed architecture:** No Kubernetes or complex microservices for Phase 1 without measured need.
8. **Portable backend:** Build versioned images; separate code, secrets, data and infrastructure configuration.
9. **AWS-aligned but not AWS-assumed:** Target patterns may reuse services already operated by the business; actual account resources must be inspected before final selection.
10. **Rights-aware standards content:** Record licences and permitted uses of ISO or other protected source material; possession of a PDF alone does not authorize embedding it in a commercial AI application.

## 3. Technology baseline — proposed

| Layer | Proposed baseline | Rationale / status |
|---|---|---|
| Product frontend | **Angular 22**, TypeScript in version-compatible range | Greenfield recommendation; replaces original undecided Angular/React and earlier Angular 18 suggestion. |
| JavaScript runtime | **Node.js 24 LTS** | Runtime for backend and development tooling; use supported 24.x release. |
| API backend | **NestJS + TypeScript** | Opinionated modular organization, guards, DI and OpenAPI tooling. Express adapter is acceptable. |
| Database engine | **MySQL 8.4 LTS** | Local MySQL container; production RDS preferred, host install allowed for bounded pilot. |
| Data access | **Prisma or TypeORM — undecided** | Select one through a short proof of concept; include migration and pooling review. |
| Edge / reverse proxy | **Nginx** | Retained from architect's notes; SPA serving and `/api/` reverse proxy. |
| Local containers | **Docker Desktop + Docker Compose** | Reproducible local backend/database environment. |
| Production compute | **AWS EC2 + Docker initially** | Closely matches original proposal; evaluate ECS when scaling warrants. |
| Production relational DB | **AWS RDS MySQL 8.4 recommended** | Operational separation; only after inventory, costing and architecture approval. |
| Object evidence storage | **Amazon S3 (private)** | Durable binary files; keep metadata/authorization in relational DB. |
| Logs and metrics | **CloudWatch or approved equivalent** | Environment-aware structured logging/alerts. |
| Secrets | **AWS Secrets Manager or SSM Parameter Store** | Never commit live secrets. |
| Source / delivery | **GitHub + protected PRs + CI/CD** | Versioned artifacts, reviews and reproducible releases. |
| AI interface | **Provider-neutral AI gateway** | Supports Copilot in Phase 1, approved Agentic AI execution in Phase 2. |
| Development OS | **Windows, with Docker/WSL2 as supported** | Original notes report Windows 10; OS support and machine configuration require verification. |

**Compatibility checkpoint (11 Oct 2026):** Angular's published matrix lists Angular 22 with Node `^22.22.3 || ^24.15.0 || ^26.0.0` and TypeScript `>=6.0.0 <6.1.0`. Pin an exact compatible build toolchain in the repository and verify dependencies before installation. Source: https://angular.dev/reference/versions

**Version-check rule:** Verify availability, security maintenance and vendor compatibility again when provisioning. Ubuntu 26.04 is proposed in the original notes, not an approved production AMI or proof of runtime support. AWS documents RDS support for MySQL 8.4: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/MySQL.Concepts.VersionMgmt.html

## 4. Original architecture — retain as a valid pilot pattern

```text
Browser
   |
   v
HTTPS -> Nginx (Ubuntu / EC2)
         |-- serves compiled Angular assets
         |-- /api/v1/* -> Node.js/NestJS container
                               |
                               v
                      MySQL 8.4 on Ubuntu host
```

**Benefits:** Simple topology, economical proof-of-concept, consistent with the architect's deployment convention.  
**Limitations:** One host can be a single point of failure; DB and app resources compete; OS and MySQL backup/patching/replication require manual operations; harder separation of duties and scale.

**Decision:** Keep **option P (pilot/single-server)** documented, but do not assert it is the ideal mass-production target without risk and cost analysis.

## 5. Recommended AWS production target (initial commercial SaaS)

```text
Users / browsers
       |
       v
DNS for audiverai.com and app.audiverai.com
       |
       v
TLS / Nginx on EC2 [initially single host; HA later]
       |                               |
       | compiled Angular SPA          | /api/v1/*
       v                               v
Static app assets                NestJS Docker API
                                         |
           +-----------------------------+---------------------------+
           |                             |                           |
           v                             v                           v
 RDS MySQL 8.4 (private)     S3 private evidence             AI gateway
 Audit / users / metadata   controlled file access      external approved models
           |                             |                           |
           +-----------------------------+---------------------------+
                                         |
                    CloudWatch + secrets + backup + audit telemetry
```

### 5.1 Architectural alternatives

| Option | Use case | Strengths | Trade-offs |
|---|---|---|---|
| **P — Pilot single EC2**: Nginx, API container and host MySQL | Isolated development/demo; bounded noncritical pilot | Closest to source proposal, small operational footprint | Combined failure domain; backups/security burden; not preferred for serious multi-tenant production |
| **A — Initial production (recommended): EC2 + Nginx + Docker API + RDS + S3** | First paying customers | Clear separation of data/app, easy gradual evolution | RDS cost and infrastructure operations |
| **B — Scale target: ALB + ECS/Fargate/EC2 services + RDS + S3 + CDN/WAF** | Measured traffic/availability requirements | Horizontal scaling, rolling deployments and stronger resilience | Greater cost, complexity and operations |

**Conditional AWS fit:** The business may have EC2/RDS/S3/CloudFront capability, but the AudiVerAI account/region/subnet/security-group/resources were **not inspected**. Do not provision against assumed resource IDs, VPCs or capacity.

### 5.2 AWS security network conventions

- Place RDS in **private subnets**; disable public accessibility for production.
- Allow database port `3306` only from approved backend security groups/network paths; enforce TLS where supported and configured.
- Restrict backend container ports to loopback/internal network; expose API through Nginx or load balancer only.
- Permit `443` inbound; minimize administrative SSH and prefer IAM-authorized Session Manager where feasible.
- Configure TLS renewal/ACM according to the chosen edge design; don't assume ACM certificates can simply be installed directly on Nginx.
- Maintain encryption at rest, key-access policy, logging, secret rotation procedure and restore tests.
- Use S3 buckets with Block Public Access, service-side authorization and short-lived signed URLs only after permission checks.
- Apply AWS IAM for infrastructure access **and separate application-level tenant/RBAC policies** for customer data.

### 5.3 Application URL strategy

- `https://audiverai.com/` — marketing site (may share initial frontend deployment).
- `https://app.audiverai.com/` — authenticated SaaS application (proposed preferred separation).
- `https://app.audiverai.com/api/v1/` — API path behind Nginx for a same-origin initial deployment.
- `https://api.audiverai.com/` — optional future dedicated public API, **not required** for initial launch.
- `https://docs.audiverai.com/` — documentation when launched.

**No DNS, TLS, or live application setup is asserted.** Preserve stable canonical hostnames and version API paths early.

## 6. Local development environment

**Agreed proposed workspace:**

```text
D:\AudiVerAI\
  AudiVerAI-frontend\     # Angular workspace
  AudiVerAI-backend\      # NestJS workspace
  database\               # migrations, seed fixtures, docs
  infrastructure\         # nginx, docker, AWS templates
  ai\                     # prompts, evals, agent contracts (not a separate service yet)
  docs\                   # decisions, architecture, PRD, runbooks
  tests\                  # cross-service contract/integration tests
  compose.yaml
  .env.example
  .gitignore
  README.md
```

**Note:** Folder names above are target structure, not proof that folders already exist. A single Git repository is recommended initially; normalize how Angular/NestJS scripts are run via root-level documentation and CI.

### 6.1 Environment-readiness checklist (read-only checks first)

```powershell
node --version
npm.cmd --version
git --version
docker --version
docker compose version
docker info
Test-Path 'D:\AudiVerAI'
Get-ChildItem 'D:\AudiVerAI' -Force -ErrorAction SilentlyContinue
```

Also verify OS support lifecycle, WSL2 virtualization, available RAM/storage, GitHub authentication, firewall/port availability, and corporate security controls. Original discussion notes **reported** versions for Windows, Node, npm, Angular CLI, Git and VS Code; those measurements are **not independently validated for this AudiVerAI machine**.

### 6.2 Development run modes

- **Preferred everyday mode:** Angular dev server on Windows/WSL2, NestJS in hot reload locally or in a dev container, MySQL 8.4 in Docker. Keep DB networking local.
- **Integration parity mode:** Docker Compose starts API plus MySQL with health checks and named volume. Optionally build/serve Angular through a local Nginx container.
- **Never commit real secrets:** `.env.example` shows names/placeholders; real `.env` is ignored. Keep production values in AWS-managed stores.
- **Use database migrations:** No manual schema changes on production; seed only demo/non-sensitive data in nonproduction environments.

## 7. Backend module design — modular monolith

```text
NestJS API
  identity-and-auth/
  organizations-and-tenancy/
  audit-programmes/
  audits-and-workflows/
  criteria-packs/
  audit-party-policies/
  evidence/
  findings-and-capa/
  auditor-competence/
  reports/
  notifications/
  ai-gateway/
  admin-and-feature-entitlements/
  audit-events-and-observability/
```

### 7.1 SaaS tenant and data rules

- Every tenant-owned object carries a tenant/organization scope, or equivalent enforced relationship.
- All reads, writes, searches and background jobs apply authorization **server-side**, never trusting a client-provided tenant ID.
- Consultant multi-client access requires explicit membership and permissions; cross-organization evidence grants are separate future policies.
- Define deletion, export, retention and legal-hold behavior per data class before production.
- Append-only business audit events are desirable, but *append-only tables alone are not inherently tamper-proof*; establish permissions, retention, backups and optional tamper-evidence measures.

### 7.2 Common audit schema hooks

| Hook | Implement in Phase 1 | Later application |
|---|---|---|
| `audit_domain` | Generic domain registry; ISO active | AAA, Gender, Green, other pack types |
| `audit_party` | FIRST active; SECOND/THIRD recognized values | Supplier / certification workflows |
| `audit_owner_org`, `auditee_org`, `audit_provider_org` | Separately modeled relationships | Buyer/supplier/CB relationships |
| `criteria_pack`, `criteria_pack_version`, `criterion` | Immutable approved versions, rights metadata | Multi-framework comparisons and controlled marketplace |
| `evidence_provenance` | Stable IDs, source, version, author, timestamps and access scope | Cross-party verification and reporting |
| `assessment_rubric` | Approved, versioned evaluation rules | Different domain scoring/report models |
| `auditor_competence` | Profiles, evaluation records and reviewer decisions | Sector authorization and scheme-specific requirements |
| `workflow_policy` and `approval` | Human audit finding/report gates | Technical review/certification decision separation |
| `domain_event` and `feature_entitlement` | Stable event types, disabled future functionality | External integrations, agents and paid packs |

The common data model must **not** assume every audit has `iso_clause_number`; store `criterion_id` linked to a governed criteria version instead.

### 7.3 Standards content rights

Store metadata: framework owner, edition, source, licensing status, permitted extraction/reproduction/AI processing, effective date, locale, approver and expiry. Avoid putting unlicensed protected ISO text into product RAG indexes, distributed prompt libraries or shipped packs without appropriate rights.

## 8. AI Copilot and Phase 2 Agentic AI readiness

### 8.1 Phase 1 — human-in-the-loop Copilot

- Retrieval and drafting only from authorized material in the current workspace.
- Draft checklists/questions, suggest evidence relationships, summarize documents, propose observations.
- Return source IDs and uncertainty; forbid unsupported official conclusions.
- Record model/provider, prompt template version, run ID, permission scope, source references and reviewer actions.
- Protect against malicious prompts embedded within uploaded evidence, and test failures systematically.

### 8.2 Agentic AI Phase 1 hooks / Phase 2 activation

| Phase 1 hook (minimal contracts only) | Phase 2 use |
|---|---|
| Agent/tool catalog and version IDs | Register trusted agents and callable actions |
| Run/task/event identifiers | Durable asynchronous orchestration and recovery |
| Tool-specific permissions / tenant context | Least-privilege agent actions |
| Approval policies and pause/resume states | Authorized outbound evidence requests and workflow transitions |
| Idempotency keys and retries | Safe repeated job execution |
| Budgets, timeouts, kill switch | Limit financial/operational damage |
| Evaluation and adversarial test harness | Controlled pre-release acceptance |

**Phase 2 initial agents:** Audit Planning, Evidence Coordination and CAPA Follow-up; no need to build eight autonomous services at launch. **Never permit autonomous final audit opinions, auditor qualification/authorization or certification decisions.**

**Worker design:** Asynchronous OCR/AI processing may use SQS plus workers if real workloads require queues. Agent/tool authorization must be enforced by backend services independently of the model instructions.

## 9. Database, file handling and durability

### 9.1 Database conventions

- MySQL 8.4 schema migrations and version-controlled DDL, with production backup before significant migrations.
- UUID/ULID or another stable ID convention; index tenant + query dimensions. Standardize dates in UTC.
- Restrict DB app account privileges; separate migration privileges and database administration credentials.
- Keep runtime connection pooling bounded; measure DB max connections and long-running analytical queries.
- RDS production configuration: private connectivity, encrypted storage, backups/PITR, monitoring and tested restore; evaluate Multi-AZ based on RTO/RPO and budget.

### 9.2 Evidence storage

- Store original/derived document binaries in **private S3**, not relational BLOBs by default.
- Record checksum, MIME, size, owner, uploader, source, object version, retention class and access policy in MySQL.
- Antivirus/malware scanning, upload size limits, presigned upload/download flows and safe document parsing should be established before accepting arbitrary uploads.
- Maintain immutable traceability for released reports/approved findings as appropriate; avoid confusing file immutability with legal records retention.

## 10. Nginx and deployment conventions

### 10.1 Filesystem layout (EC2 option)

```text
/var/www/audiverai/
  frontend/         # compiled Angular assets only
  deployment/       # approved compose, nginx, non-secret config
```

The original notes place a `backend/` source folder under the server root. **Updated recommendation:** production backend source is packaged into a versioned Docker image; no requirement to copy full source into `/var/www/`. Store deployments, logs and persistent operational data outside ephemeral image layers as appropriate.

### 10.2 Request handling

```text
GET /                 -> Angular index/assets with SPA fallback rules
GET /assets/*         -> content-hashed static files with cache policy
/api/v1/*             -> reverse proxy to internal NestJS port
/health/live          -> process liveness (route and access policy TBD)
/health/ready         -> readiness (DB/dependency checks with timeouts)
```

Do not expose sensitive health/debug data publicly. Explicitly set proxy headers, timeouts, upload size limits, TLS/security headers and SPA navigation fallback. Frontend routing and API routes must not accidentally overlap.

### 10.3 Image strategy

- Multi-stage, non-root Docker builds; pin dependencies and supported image bases.
- CI produces immutable, tagged or digest-addressed images, checks for critical vulnerabilities and publishes only trusted artifacts.
- Use internal networking; do not publish backend/MySQL directly to the Internet.
- Deploy by artifact/image version, not by `git pull` and `npm install` on the live production host.

## 11. GitHub and CI/CD workflow

**Recommended one-repository workflow:**

```text
feature/* -> Pull request -> lint/unit/security checks -> review
         -> protected main -> tagged release -> build image/assets
         -> staging deployment and integration checks
         -> approved production release -> observability + rollback
```

- Protect the primary branch and require review/status checks.
- Enforce `.gitignore` for secrets, user uploads, DB dumps, logs and local Docker volumes.
- Use dependency lockfiles, SAST, secret scanning, dependency/image scans and SBOM where feasible.
- Prefer short-lived federated GitHub Actions OIDC credentials for AWS instead of storing long-lived AWS keys.
- Use environment-separated credentials, resources and approvals (`development`, `staging`, `production`).
- Document rollback of application **and** compatibility/rollback strategy for schema changes; a container rollback does not undo a destructive DB migration.

## 12. Security, governance and operational controls

| Area | Minimum expectation |
|---|---|
| Authentication | OIDC/OAuth-based solution, MFA for administrators, strong session management |
| Authorization | Tenant-aware backend RBAC and object-level checks; least privilege |
| Confidentiality | Per-tenant evidence access policies and protected exports |
| AI safety | Prompt-injection controls, allowlisted tools, approved actions and trace logs |
| Auditability | Actor, UTC timestamp, before/after references, approval evidence and retained logs |
| Privacy | Data classification, purpose restriction, retention/deletion and export workflows |
| Availability | Health checks, monitored alerts, backup/restore drills and incident response |
| Secure supply chain | Reviewed PRs, pinned dependencies, secrets scans, signed/trusted releases as feasible |
| Regulatory/licensing | Respect external standards IP rights; evaluate cross-border data restrictions as markets expand |

**Business/technical controls to be specified before production:** availability SLO, RPO/RTO, minimum log retention, backup retention, incident escalation owners, encryption key ownership, DPA/terms and vulnerability response windows.

## 13. Deployment phases and architecture gates

| Stage | Scope | Exit evidence |
|---|---|---|
| **M0 Environment** | Workstation, Docker, CLI, folder and Git setup | Captured version outputs and successful Docker/CLI checks |
| **M1 Skeleton** | Angular SPA, NestJS API, local MySQL | Local frontend, migration, `/health` response and basic API contract tests |
| **M2 Core SaaS** | Auth, organizations, tenancy, audit core, ISO criteria packs, evidence | Cross-tenant denial tests, sample end-to-end first-party audit |
| **M3 AI Copilot** | Authorized retrieval, evidence citations, governed AI suggestions | Evaluation tests, reviewer controls, adversarial cases |
| **M4 Pilot** | Controlled AWS staging/production, backups, monitoring | Real auditor pilots, restore drill, reviewed security findings |
| **Phase 2** | Second party + governed Agentic AI | Cross-organization permissions, agent tool/approval tests |
| **Phase 3** | Third-party certification-body features | Qualified CB design-partner and scheme governance validation |
| **Cross-domain releases** | AAA, Gender, Green and others | Domain-expert criteria validation and lawful use |

Time estimates are deliberately excluded until effort, staffing, requirements and AWS constraints are known.

## 14. Architecture decision register (ADR)

| ID | Decision | Status |
|---|---|---|
| ADR-001 | Greenfield SaaS, no existing codebase | **Confirmed by project owner** |
| ADR-002 | Brand AudiVerAI; primary domain audiverai.com | **Brand/domain reported**; DNS unverified |
| ADR-003 | Frozen colors `#00A5E9`, `#1C4475` | **Confirmed by project owner** |
| ADR-004 | Angular 22 rather than Angular 18 | **Recommended — approval pending** |
| ADR-005 | Node.js 24 LTS + NestJS/TypeScript | **Recommended — approval pending** |
| ADR-006 | MySQL 8.4 engine | **Proposed / aligned with original** |
| ADR-007 | Nginx + Docker backend | **Retain architect's pattern — approval pending** |
| ADR-008 | Local Docker Compose database | **Recommended — approval pending** |
| ADR-009 | AWS EC2 for initial application host | **Recommended — AWS inventory pending** |
| ADR-010 | Production RDS MySQL instead of host DB | **Recommended — decision pending** |
| ADR-011 | S3 for private evidence storage | **Recommended — approval pending** |
| ADR-012 | GitHub monorepo + CI/CD | **Recommended — approval pending** |
| ADR-013 | Multi-tenant modular monolith | **Recommended foundational decision** |
| ADR-014 | First → Second → Third audit-party strategy | **Agreed product direction** |
| ADR-015 | ISO first, configurable future audit domains | **Agreed product direction** |
| ADR-016 | AI Copilot Phase 1; Agentic AI Phase 2 | **Agreed product direction** |
| ADR-017 | Ubuntu 26.04 server image | **From architect's draft — verify before approval** |
| ADR-018 | API framework ORM, region, backups, cost ceilings | **Open** |

## 15. Open questions for Software Architect and AWS owner

1. Which AWS **account, region, VPC, subnet architecture and security groups** are approved for AudiVerAI?
2. Is the intended AudiVerAI environment a **new isolated workload** or will it reuse approved existing EC2/RDS/S3/CloudFront capacity?
3. What is the expected **pilot load, first-year tenant/customer count and evidence-storage volume**?
4. What are the budget ceiling and accepted **uptime, recovery time (RTO) and recovery point (RPO)**?
5. Is initial **MySQL-on-EC2** genuinely required, or can AudiVerAI begin production on RDS 8.4?
6. Which Ubuntu AMI/version is approved and supported by the organization's hardening/patch process?
7. Confirm Angular 22, Node 24, NestJS, and choice of ORM, auth system and testing frameworks.
8. Will public marketing website and Angular SaaS app share the same EC2/Nginx initially, or use CloudFront/S3 for static delivery?
9. Where will container images live (e.g. **ECR**) and which GitHub workflows/approval roles deploy them?
10. Who owns standards-content licence clearance, AI model/provider contracts and customer-data rules?
11. Confirm AWS cost monitoring, backups, restore drill schedule and security incident responsibility.
12. Who approves the technical design and authorizes M0/M1 commencement?

## 16. Immediate actions and approval gates

**Gate A0 — Decision/Inventory (read-only):** Validate toolchain and current AWS inventory; document approved architecture option, cost, region, threat model and unresolved risks. **No cloud provisioning or code changes required yet.**

**Gate A1 — Foundation approval:** Approve ADRs 004–013 and security standards; nominate owners; approve repo conventions and AWS environment mapping.

**Gate A2 — Development bootstrap:** Create `D:\AudiVerAI`, GitHub repository, Angular/NestJS scaffolds, local Compose services, initial migrations, minimal app/API, and health checks under review.

**Gate A3 — Technical validation:** CI passes, cross-tenant and auth tests pass, local/CI builds reproduce, backup and restore work, and approved staging deploy succeeds.

### Approval record

| Role | Approval / name / date |
|---|---|
| Product owner | Pending |
| Software architect | Pending |
| AWS/infrastructure owner | Pending |
| Security/privacy reviewer | Pending |
| Development lead | Pending |

---

## Appendix A — Change log versus original discussion notes

| Original section | Revision in v2.0 |
|---|---|
| Purpose/architecture | Preserved architect's proposed flow and draft status; specified greenfield AudiVerAI scope |
| Production environment | Added EC2 vs RDS vs future ECS choices and AWS network/security controls |
| Server folders | Preserved compiled frontend; changed backend to image-based deployment instead of mandatory source copy |
| Frontend | Selected **recommended** Angular 22 for approval; official compatibility reference |
| Backend | Added Node.js 24 LTS + recommended NestJS and API versioning |
| Database | Retained MySQL 8.4 but recommends managed RDS for production; local container for dev |
| Development environment | Preserved Windows context, marked previously reported tool versions as unverified |
| GitHub | Added protected PR workflow, CI/CD, trusted artifacts and staging |
| Deployment principles | Added monitoring, secrets, tenancy, evidence storage, recovery, deployment safety |
| Confirmed/pending points | Classified statements as owner-confirmed, architect-draft, recommended or open |
| New sections | Audit-domain/party hooks, AI/Agentic readiness, security, ADR register and phase gates |

## Appendix B — External technical references (verification links)

- Angular version compatibility: https://angular.dev/reference/versions
- Angular version support: https://angular.dev/reference/releases
- AWS RDS MySQL version management: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/MySQL.Concepts.VersionMgmt.html
- AWS RDS feature compatibility: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/MySQL.Concepts.FeatureSupport.html

*End of document — proposed architecture baseline; no implementation or AWS provisioning is implied.*
