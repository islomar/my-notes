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
  - [Side by side](#side-by-side)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# AI workflows summary

Diagrams of two agent-assisted workflows described in [AI workflows and frameworks](AI_workflows_and_frameworks.md).

## Eduardo Ferro: building got cheap, complexity didn't

Source: [notes](AI_workflows_and_frameworks.md#eduardo-ferro-building-got-cheap-complexity-didnt) and [blog post](https://www.eferro.net/2026/11/building-got-cheap-complexity-didnt.html).
One feature, one week of calendar time.
Phases 1 to 3 fit in one Claude Code session of under an hour.

### Timeline

```mermaid
flowchart LR
    subgraph session["One Claude Code session (under 1 hour)"]
        direction LR
        D["1. Diverge<br/>grill-me<br/>25 questions, one at a time<br/><b>21 min</b>"]
        C["2. Converge<br/>complexity-review<br/>+ hamburger-method<br/><b>17 min</b>"]
        R["3. Record<br/>1 Jira card: slice 1 only<br/>+ postponed decisions table<br/><b>16 min</b>"]
        D --> C --> R
    end
    subgraph build["Slice 1 in production ~38 h later"]
        direction LR
        E["4. Make the change easy<br/>thin-wrappers<br/>+ hexagonal-architecture<br/>no new behaviour<br/><b>~1 day</b>"]
        H["5. Make the easy change<br/>small-safe-steps, TDD<br/>+ mutation-testing<br/>each push deployed<br/><b>~1.5 days</b>"]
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
        G["/grill-me<br/>~20 min conversation"] --> DM["/domain-modeling<br/>updates GLOSSARY.md"]
        DM --> SZ{"Small change?"}
        SZ -->|yes| IMP["/implement"]
        SZ -->|no| SPEC["/to-spec<br/>(PRD, not reviewed)"]
        SPEC --> TK["/to-tickets<br/>vertical slices, user stories"]
        TK --> GH[("GitHub issues<br/>with blocking links")]
    end
    subgraph night["Night shift: AFK agent"]
        LOOP["pnpm sandcastle<br/>Ralph loop, one at a time<br/>max 100 iterations"]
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

## Side by side

| Aspect | Eduardo Ferro | Matt Pocock |
| ------ | ------------- | ----------- |
| Design start | `grill-me` | `/grill-me` + `/domain-modeling` |
| Scope control | `complexity-review`, `hamburger-method`, postponed decisions with triggers | `/to-tickets` vertical slices |
| Artifact | 1 Jira card for slice 1 | PRD + GitHub issues |
| Before the feature | Refactor first: make the change easy | Not a separate step |
| Implementation | Human-guided small safe steps, each deployed | AFK Ralph loop, serial |
| Verification | TDD, mutation testing, production beta | Agent-written QA plan, manual QA |
| Feedback loop | Production fires triggers in the decisions table | QA findings become new GitHub issues |
