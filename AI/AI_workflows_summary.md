<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [AI workflows summary](#ai-workflows-summary)
  - [Eduardo Ferro: building got cheap, complexity didn't](#eduardo-ferro-building-got-cheap-complexity-didnt)
    - [Timeline](#timeline)
    - [Where the ideas go](#where-the-ideas-go)
  - [Matt Pocock: real-world feature build with Claude Code](#matt-pocock-real-world-feature-build-with-claude-code)
    - [Flow](#flow)
    - [Skill renames](#skill-renames)
    - [Other skills he uses](#other-skills-he-uses)
  - [540: from human in the loop to unattended development](#540-from-human-in-the-loop-to-unattended-development)
    - [Who does each phase](#who-does-each-phase)
    - [How trust grew, one bottleneck at a time](#how-trust-grew-one-bottleneck-at-a-time)
    - [The `/implement` workflow](#the-implement-workflow)
    - [The orchestrator](#the-orchestrator)
    - [PR scoring](#pr-scoring)
    - [Open problems](#open-problems)
  - [Side by side](#side-by-side)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# AI workflows summary

Diagrams of three agent-assisted workflows.
The first two come from [AI workflows and frameworks](AI_workflows_and_frameworks.md), the third from a talk by 540.

## Eduardo Ferro: building got cheap, complexity didn't

Source: [notes](AI_workflows_and_frameworks.md#eduardo-ferro-building-got-cheap-complexity-didnt) and [blog post](https://www.eferro.net/2026/11/building-got-cheap-complexity-didnt.html).
One feature, one week of calendar time.
Phases 1 to 3 fit in one Claude Code session of under an hour.

### Timeline

```mermaid
flowchart TD
    subgraph session["One Claude Code session (under 1 hour)"]
        direction LR
        D["1. Diverge<br/><code>/grill-me</code><br/>25 questions, one at a time<br/><b>21 min</b>"]
        C["2. Converge<br/><code>/complexity-review</code><br/>+ <code>/hamburger-method</code><br/><b>17 min</b>"]
        R["3. Record<br/>1 Jira card: slice 1 only<br/>+ postponed decisions table<br/><b>16 min</b>"]
        D --> C --> R
    end
    subgraph build["Slice 1 in production ~38 h later"]
        direction LR
        E["4. Make the change easy<br/><code>/thin-wrappers</code><br/>+ <code>/hexagonal-architecture</code><br/>no new behaviour<br/><b>~1 day</b>"]
        H["5. Make the easy change<br/><code>/small-safe-steps</code>, TDD<br/>+ <code>/mutation-testing</code><br/>each push deployed<br/><b>~1.5 days</b>"]
        E --> H
    end
    P["6. Learn in production<br/>beta with real users<br/><b>days 3-5</b>"]
    R --> E
    H --> P
```

### Where the ideas go

The divergent phase keeps its ideas.
Each one becomes a row in the task: the postponed decision, the agreed design, and the trigger that says when to build it.
Production decides which trigger fires next.

```mermaid
flowchart TD
    I["Many ideas<br/>(Diverge)"] --> F{"Needed for<br/>slice 1?"}
    F -->|yes| S["Slice 1<br/>(Jira card)"]
    F -->|no| T["Postponed decisions table<br/>decision + agreed design + trigger<br/>(16 rows)"]
    S --> PROD["Production"]
    PROD -->|"trigger fires"| T
    T -->|"pick the row"| NEXT["Next slice"]
    NEXT --> PROD
```

## Matt Pocock: real-world feature build with Claude Code

Source: [notes](AI_workflows_and_frameworks.md#real-world-feature-build-with-claude-code-every-step-explained-matt-pocock) and [video](https://www.aihero.dev/real-world-feature-build-with-claude-code).
The human works the day shift.
An AFK (Away From Keyboard) agent works the night shift.

### Flow

```mermaid
flowchart TD
    subgraph day["Day shift: human in the loop"]
        G["<code>/grill-me</code><br/>~20 min conversation"] --> DM["<code>/domain-modeling</code><br/>updates GLOSSARY.md"]
        DM --> SZ{"Small change?"}
        SZ -->|yes| IMP["<code>/implement</code>"]
        SZ -->|no| SPEC["<code>/to-spec</code><br/>(PRD, not reviewed)"]
        SPEC --> TK["<code>/to-tickets</code><br/>vertical slices, user stories"]
        TK --> GH[("GitHub issues<br/>with blocking links")]
    end
    subgraph night["Night shift: AFK agent"]
        LOOP["<code>pnpm sandcastle</code><br/>Ralph loop, one at a time<br/>max 100 iterations"]
        LOOP --> COMMITS["Commits, no push<br/>(example: 5 iterations, 8 commits, ~1.5 h)"]
    end
    GH --> LOOP
    COMMITS --> QA["Prompt: QA plan from last commits<br/>saved as a GitHub issue<br/>marked human-only"]
    QA --> MAN["Manual QA by the human"]
    MAN -->|"found something wrong:<br/>new GitHub issue"| GH
```

### Skill renames

| Used in the video | Current name   |
| ----------------- | -------------- |
| `/write-a-prd`    | `/to-spec` (after `/to-prd`) |
| `/prd-to-issues`  | `/to-tickets` (after `/to-issues`, merged with `/to-plan`) |
| `/ubiquitous-language` | `/domain-modeling` |

### Other skills he uses

Listed in [5 Agent Skills I Use Every Day](https://www.aihero.dev/5-agent-skills-i-use-every-day), outside the flow above:

- [`/tdd`](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd)
- [`/improve-codebase-architecture`](https://github.com/mattpocock/skills/tree/main/skills/engineering/improve-codebase-architecture)

## 540: from human in the loop to unattended development

Source: [notes](notes-from-talks-and-workshops/540-del-humano-en-el-bucle-al-desarrollo-desatendido.md) and [event](https://luma.com/346v8275?tk=CyFOc2).
540 is a software studio.
Their goal: stop reading the generated code and still sleep well at night.
Trust comes from engineering: deterministic checks around the agents.
Each automation step removed one bottleneck and exposed the next one.

Same team, same product, similar redesign:

| Month    | PRs | Average PR lifetime | PRs read by a human |
| -------- | --- | ------------------- | ------------------- |
| Nov 2025 | 187 | 5.6 h               | All                 |
| Aug 2026 | 513 | 5.6 h               | About 10%           |

PR lifetime stayed flat because the client requires one extra human approval before merge.

### Who does each phase

```mermaid
flowchart LR
    DIS["Discovery"] --> SPEC["Specification<br/><code>/grill-me</code>, <code>/to-spec</code>,<br/><code>/to-tickets</code>"]
    SPEC --> DES["Design"]
    DES --> IMP["Implementation"]
    IMP --> VER["Verification"]
    VER --> DEL["Delivery<br/>CI/CD"]
    DEL --> OPS["Measure and operate<br/>Sentry loop, success metrics in Slack"]
    OPS --> DIS

    classDef human fill:#fde2e1,stroke:#d33
    classDef unattended fill:#dcf5dc,stroke:#2a2
    classDef auto fill:#e3ecfb,stroke:#36c
    class DIS,SPEC,DES,OPS human
    class IMP,VER unattended
    class DEL auto
```

Red: humans decide, assisted by agents.
Green: unattended, no human input.
Blue: automated before AI.

### How trust grew, one bottleneck at a time

```mermaid
flowchart TD
    A["Jun 2025: rules<br/>CLAUDE.md, ESLint, Prettier,<br/>3 test levels, decision records"]
    B["Commands, then skills<br/>atomic steps: read ticket, commit, PR"]
    C["Mar 2026: <code>/implement</code> skill<br/>chains ticket to draft PR<br/>in one chat session"]
    D["May 2026: deterministic guardrails<br/>hooks, lints, checks"]
    E["Jun 2026: <code>/implement</code> workflow<br/>script with subagents, typed outputs"]
    F["Orchestrator<br/>unattended, on each dev's machine"]
    A -->|"bottleneck: human launches<br/>skill after skill"| B
    B --> C
    C -->|"bottleneck: agent skips steps,<br/>loses context, pushes to main"| D
    D --> E
    E -->|"bottleneck: humans chasing<br/>agents across terminals"| F
```

### The `/implement` workflow

A script, not a prompt: it runs every step every time.
Each subagent returns typed output, so the script can branch on it.

```mermaid
flowchart TD
    AN["Analysis<br/>plan, acceptance criteria,<br/>verifiable?, blocking questions"]
    AN --> BQ{"Blocking<br/>questions?"}
    BQ -->|yes| STOP["Stop and notify a human"]
    BQ -->|no| PAR
    subgraph PAR["In parallel"]
        direction LR
        PR1["Plan review"]
        BR["Git branch"]
        PF["Preflight<br/>push permission, simulator"]
    end
    PAR --> IM["Implementation"]
    IM --> CK{"Tests, linters,<br/>type check pass?"}
    CK -->|no| IM
    CK -->|yes| RV["Review"]
    RV -->|"findings"| IM
    RV -->|"clean"| VE["Verification<br/>simulator screenshot or video<br/>per acceptance criterion"]
    VE --> DPR["Draft PR + Slack notice"]
```

Each phase can use a different model.
Example: Opus for analysis and implementation, Haiku for the branch, Sonnet for preflight.
They have no evals, so they compare models by hand.

### The orchestrator

A state machine with a heartbeat.
It wakes up every 2 minutes and picks the next action.
Closing work comes before starting new work.

```mermaid
flowchart TD
    T["Ticket in Jira<br/>assigned + personal label,<br/>repository prefix in the title"]
    T --> HB(("Heartbeat<br/>every 2 min"))
    HB --> RT["Route to the repository"]
    RT --> GATE{"Completeness gate<br/>LLM checks the ticket"}
    GATE -->|incomplete| ASK
    GATE -->|ready| WT["Create worktree"]
    WT --> WF["Run <code>/implement</code> workflow"]
    WF -->|"blocking question"| ASK["Notify human<br/>Slack or Mac app"]
    ASK -->|"decision as a comment"| HB
    WF --> DPR["Draft PR"]
    DPR --> WATCH["Watch CI and conflicts<br/>rerun flaky tests, rebase"]
    WATCH --> SC["PR scoring<br/>configurable per repository"]
    SC --> MG["Merge<br/>human, or automatic for trivial changes"]
    MG --> CL["Close ticket"]
    CL -->|"unblocks the next ticket"| HB
```

### PR scoring

Every PR starts at 10.
Each finding subtracts points by dimension and severity.
Dimensions: code quality, security, business alignment, tests, architecture.
From about 8.5 the result matches what the team wants.
Don't aim for 10: the agent keeps finding things.
They tuned the weights by reading code and comparing it with the score.

### Open problems

- Weekly limits of the provider accounts: they are adding Codex and other providers.
- Machine limits: 3 native mobile builds at a time.
- CI cost went up 10x.
- Getting context on one ticket is still hard.
- Humans still feed discovery and specs.
- Learning from runs is manual: they collect logs and fix the orchestrator case by case.

## Side by side

| Aspect | Eduardo Ferro | Matt Pocock | 540 |
| ------ | ------------- | ----------- | --- |
| Design start | `grill-me` | `/grill-me` + `/domain-modeling` | `grill-me`, `to-spec`, `to-tickets` |
| Scope control | `complexity-review`, `hamburger-method`, postponed decisions with triggers | `/to-tickets` vertical slices | Small tickets with verifiable acceptance criteria |
| Artifact | 1 Jira card for slice 1 | PRD + GitHub issues | Spec + Jira tickets with a repository prefix |
| Before the feature | Refactor first: make the change easy | Not a separate step | Not a separate step |
| Implementation | Human-guided small safe steps, each deployed | AFK Ralph loop, serial | Unattended `/implement` workflow run by an orchestrator |
| Verification | TDD, mutation testing, production beta | Agent-written QA plan, manual QA | Review loop, PR scoring, screenshots or video per criterion |
| Feedback loop | Production fires triggers in the decisions table | QA findings become new GitHub issues | Manual: logs collected, orchestrator fixed case by case |
