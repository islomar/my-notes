<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents** *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [AI workflows and frameworks](#ai-workflows-and-frameworks)
  - [General](#general)
  - [Frameworks and workflows](#frameworks-and-workflows)
    - [From specific people](#from-specific-people)
      - [General](#general-1)
      - [Abraham Vallez](#abraham-vallez)
      - [Joe Bew](#joe-bew)
      - [Marcelo Chiaradia](#marcelo-chiaradia)
      - [Codely](#codely)
      - [Eduardo Ferro: building got cheap, complexity didn't](#eduardo-ferro-building-got-cheap-complexity-didnt)
      - [Real-world feature build with Claude Code: every step explained (Matt Pocock)](#real-world-feature-build-with-claude-code-every-step-explained-matt-pocock)
  - [Software factories](#software-factories)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# AI workflows and frameworks

Diagrams of the Eduardo Ferro, Matt Pocock and 540 workflows: [AI workflows summary](AI_workflows_summary.md).

## General

- [EP232: 6 Frequently Used Orchestration Frameworks in an AI system](https://blog.bytebytego.com/p/ep232-6-frequently-used-orchestration)
  - [6 frequently used orchestration frameworks in an AI system](https://blog.bytebytego.com/i/222756662/6-frequently-used-orchestration-frameworks-in-an-ai-system)

## Frameworks and workflows

- [Elephant-Goldfish Model (Google)](https://github.com/google/elephant-goldfish-model)
  - Open-source plugin for designing and reviewing software with agents
  - Develop ideas with context and review documents with fresh eyes. EGM is an open-source plugin for AI assistants.
  - Elephant holds your project context and drafts the specification.
    Goldfish reviewers examine the draft and referenced source material without the earlier conversation, helping expose unstated assumptions and blind spots.
    You make the architectural trade-offs and approve the specification before implementing.
<!-- vale Vale.Repetition = NO -->
- [C.R.I.I.S.P.](https://github.com/richardedens/crissp)
  - The agentic SDLC framework for Claude Code: AI colleagues build, guards prove, a person decides.
<!-- vale Vale.Repetition = YES -->
- [OpenSpec](https://github.com/Fission-AI/openspec)  
  - Spec-driven development (SDD) for AI coding assistants.
  - It has several skills, e.g. `/explore` (similar to `grill-me`, `/propose`, `/update-change`, `/apply-change`, `/verify-change` (optional), `/archive-change`
  - [Qué es y cómo funciona OpenSpec](https://www.youtube.com/watch?v=FiEVRH-189Q) (vídeo Codely)
  - More fluid and easier than Spec Kit
- [GitHub Spec Kit](https://github.github.com/spec-kit/)
  - Spec Kit gives your coding agent structured processes that keep intent and evidence ahead of implementation.
  - Start with Spec-Driven Development (SDD), bug fixing, or idea assessment.
  - Run a process step by step, automate it, or shape one of your own — including processes beyond software development.
  - Quite rigid and complex to use

### From specific people

#### General

- <https://github.com/obra/superpowers>
  - An agentic skills framework & software development methodology that works.
- Matt Pocock: [ask-matt](https://github.com/mattpocock/skills/blob/main/skills/engineering/ask-matt/SKILL.md)
  - idea → ship
- [Clone the developer](https://sundharesan11.github.io/devtwin/)
  - <https://github.com/sundharesan11/devtwin>
  - Your developer twin, for every coding agent
  - Clone the developer: project context, decisions and handoffs carried into every coding-agent session. Local-first, open source.
  - Your agents can read any codebase. devtwin gives them your taste and carries it into every project you work on.  
- <https://github.com/siarhei-belavus/agent-smitt>
  - Agent skills for taking an idea through design, specification, implementation, review, and delivery across one or several repositories.
  - This is my evolution of Matt Pocock's skills. It
- [Agentic Workflows: The workflow was already there (Joe Bew)](https://joebew42.github.io/2026/10/15/agentic-workflows-the-workflow-was-already-there/)
  - Code agnostic skills
  - As a team, we are used to pair and, lately, more and more mob programming.
    We always discuss what to do together, product manager included, and then write the specification in a pair, as a mob, or solo.

#### Abraham Vallez

- <https://github.com/abrahamvallez/bokata>
- Shape, slice and build in small steps.

```text
shape  →  feature map  →  slice            →  spec           →  plan       →  code (TDD)
pitch     features        an appetite cut     one slice:        checklist     commits
                          into bites and      concrete ACs
                          proposed slices     you approve
```

#### Joe Bew

- <https://github.com/joebew42/aido>
  - A spec-first, test-driven engineering workflow for Claude Code and GitHub Copilot CLI. Hand your coding agent the whole feature while you stay in the loop! Works with any stack.
- /aido:1-plan --> /aido:2-implement --> /aido:3-organize-commits --> /aido:4-open-pr --> /aido:5-handle-review

#### Marcelo Chiaradia

- <https://github.com/chiaradiamarcelo/claude-flow>
- Workflow:
  - **Step 0**:   EnterWorktree         (fresh branch off origin/<default>)
  - **Phase 1**:  `/intent-and-goal`      → scenarios approved → writes specification.md
  - **Phase 2**:  `/run-pipeline`         architect → test-designer → developer, per scenario, ONE AT A TIME
  - **Phase 3**:  `/run-reviewers`        (once, all changed files; relevant reviewers in parallel)
  - **Phase 4**:  triage by severity → developer fix → `/run-reviewers` again, until PASS or 2 rounds

#### Codely

- <https://github.com/CodelyTV/agent-harness>
  - Skills, plugins and hooks so your agent writes the code you expect, the way you expect.
- [Haz que los agentes programen como tú](https://www.youtube.com/watch?v=J33wzxZNrxY) (10 min. video)

#### Eduardo Ferro: building got cheap, complexity didn't

- <https://www.eferro.net/2026/11/building-got-cheap-complexity-didnt.html>
- The feature: let people read their notifications from the CLI, instead of Slack.
- **1. Diverge** (21 min.)
  - `grill-me` (mattpocock)
    - "I asked for exactly that format: one question, a few options, I pick or I write my own answer."
- **2. Converge** (17 min.)
  - (using both "complexity-review" and "hamburger-method") "find which points add a lot of complexity at the start, how we could solve them, and a much simpler approach".
  - [`complexity-review`](https://github.com/eferro/skill-factory/tree/main/output_skills/practices/complexity-review) (eferro)
  - [`hamburger-method`](https://github.com/eferro/skill-factory/tree/main/output_skills/practices/hamburger-method) (eferro)
- **3. Record** (16 min.)
  - One Jira card, slice 1 only, "and write down under what conditions we'd fill in each of the initial decisions, if that time ever comes" (postponed decisions with triggers).
  - The ideas from the divergent phase didn't go to the bin.
    They went to a table in the task: the postponed decision, the design we had already agreed on in case we build it, and the trigger that tells us it's time.
    By the end of the work the table had sixteen rows.
- **4. Make the change easy** (~1 day)
  - "Take to look at the current architecture of the service and prepare it for the feature"
    - [`thin-wrappers`](https://github.com/eferro/skill-factory/tree/main/output_skills/practices/thin-wrappers) (eferro)
    - [`hexagonal-architecture`](https://github.com/eferro/skill-factory/tree/main/output_skills/design/hexagonal-architecture) (eferro)
- **5. Make the easy change** (~1.5 days)
  - [`/small-safe-steps`](https://github.com/eferro/skill-factory/tree/main/output_skills/practices/small-safe-steps) (eferro)
  - [`/mutation-testing`](https://github.com/eferro/skill-factory/tree/main/output_skills/testing/mutation-testing)
- **6. Learn in production** (days 3-5)
  - Let production decide what's next.

![Eduardo Ferro's workflow](images/eferro-workflow.png)

#### Real-world feature build with Claude Code: every step explained (Matt Pocock)

- [Real-world feature build with Claude Code: every step explained](https://www.aihero.dev/real-world-feature-build-with-claude-code), from March 2026
  - Video, 45 minutes
- <https://www.aihero.dev/5-agent-skills-i-use-every-day>  
  - `/grill-me`
  - `/to-spec`
  - `/to-tickets`
  - [`/tdd`](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd)
  - `/improve-codebase-architecture`
    - <https://github.com/mattpocock/skills/blob/main/docs/engineering/improve-codebase-architecture.md>
    - <https://github.com/mattpocock/skills/tree/main/skills/engineering/improve-codebase-architecture>
- [5 Agent Skills I Use Every Day](https://www.aihero.dev/5-agent-skills-i-use-every-day) - March 2026
- He uses Claude talking when he wants to write more than a few words.
- A change in his [course-video-manager](https://github.com/mattpocock/course-video-manager)
- Context: Ghost lessons vs Real lessons
  - Ghost lessons do not exist on disk
  - You can convert a real lesson back to a Ghost lesson
- Goals:
  - Being able to add a real lesson directly, not having to convert it from a Ghost lesson.
  - Same for deleting: you should be able to delete a Real lesson without converting it to Ghost first.
  - Being able to create Ghost course
- Steps followed:
  - Used the VS Code terminal.
  - A decision he took: should he tackle both changes about ghost lessons and the new Ghost course together or split?
  - `/grill-me The way that we handle ghost lessons is a little bit cumbersome in places.
    It's annoying you have to create a ghost lesson you then create a real lesson, and it's also annoying that when you delete it, or delete a real lesson, you can't just delete the real lesson.
    You have to turn it into a ghost lesson first. I also want to extend the courses functionality so that it allows me to create a course without having a file path.
    This would be a kind of ghost course, a planned course that I haven't actually decided whether I'm going to build yet.
    The reason I want this is so that I can plan courses freely without needing to commit to an exact shape on the file system.
    Initiating new repositories is kind of cumbersome, and I sometimes just prefer building stuff in empty space instead of having to commit to an actual shape.
    Ghost courses would have slightly different constraints on them. Ghost courses could have real lessons.
    It's just that, when they have a real lesson inside them, then they become a real course, and you're then required to put it in the file system, I guess, or I don't know, I'm not sure about that flow.
    Maybe we can work on that together.`
    - A conversation got triggered.
    - Around 20 minutes of conversation.
    - `Can you give me the trade-offs of both of these approaches?`
    - Sometimes he drives more, sometimes it let the `grill-me` skill driving.
    - `/btw Describe what's going on with the Course Write service. Describe the shape of it, describe its capabilities.`
- When the grill-me finished, and it showed the proposed work, the agent asked Matt "Anything I'm missing or got wrong?".
  He answered with `/ubiquitous-language`, a skill to add new business domain's terms to `UBIQUITOUS_LANGUAGE.md`
  - `UBIQUITOUS_LANGUAGE.md` is a business domain's glossary file to improve the communication with the LLM.
  - Matt later replaced the skill with [`/domain-modelling`](https://github.com/mattpocock/skills/blob/main/docs/engineering/domain-modeling.md?plain=1)
    - It uses [`GLOSSARY.md`](https://github.com/mattpocock/course-video-manager/blob/main/GLOSSARY.md)
    - `/domain-modeling` builds and sharpens a project's **ubiquitous language** while you are designing.
      It challenges a term that conflicts with the glossary, asks for a precise word where you used a vague one, and tests a relationship against a concrete scenario until the boundaries are exact.
    - Type `/domain-modeling`, or the agent reaches for it automatically when a task fits
  - After finishing the grill-me and domain-modelling, he wrote: `I'm satisfied, let's /write-a-prd`
    - The agent told him something wrong and he wrote "Look harder"
    - He does NOT review the PRD
  - Then, he ran `/prd-to-issues`, to convert the previous PRD into GitHub issues
    - It generates GitHub issues: that way, when he moves to the implementation phase with an AFK agent (Away From Keyboard)
    - They have blocking relationships
    - A Ralph loop picks them up.
    - The pieces should be neither too big nor too small
  - `Let's go, let's create the issues`
    - He didn't review the GH issues created.
  - `> pnpm ralph`
    - Probably moved to [`> pnpm sandcastle`](https://github.com/mattpocock/course-video-manager/blob/main/package.json#L44)
    - It spin up his AFK agent, using his sandcastle, with a max number of iterations of 100.
      - The day shift /human) vs the night shift (AFK agent)
  - 1.5 hours later:
    - It finished after 5 iterations, with 8 commits. No `git push`
    - He takes a rough look at the implementation
    - Prompt: `Take the last five commits and create a QA plan for me. Save that QA plan in a GitHub issue.
      The QA plan should give me a step by step guide on how to test every single part of the new implementation.`
  - He found issues:
    - Another issue found: <https://github.com/mattpocock/course-video-manager/issues/649>  
  - He runs serially, one single RALPH loop at a time
    - He mentioned he was thinking about parallelizing on Ralph loops, but he likes being able to stop and doing something else during the Ralph loops.
- **Summary of the process**:
  - [`/grill-me`](https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md)
  - [`/domain-modelling`](https://github.com/mattpocock/skills/blob/main/docs/engineering/domain-modeling.md?plain=1)
  - `/implement`(if it's small, otherwise `/to-spec`+ `/to-tickets`)
  - [`/write-a-prd`](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md)
    - Later renamed to `/to-prd`, then to **`/to-spec`**
  - [`/prd-to-issues`](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-tickets/SKILL.md)
    - Later renamed to `/to-issues`; then `/to-plan` and `/to-issues` merged into **`/to-tickets`**
    - It uses vertical slicing and user stories
    - Breaking Down the Destination into a Journey
  - Prompt: `Let's go, let's create the issues`
  - [`> pnpm sandcastle`](https://github.com/mattpocock/course-video-manager/blob/main/package.json#L44)
  - Prompt: `Take the last five commits and create a QA plan for me. Save that QA plan in a GitHub issue. The QA plan should give me a step by step guide on how to test every single part of the new implementation.`
    - It created [this GH issue](https://github.com/mattpocock/course-video-manager/issues/647)
  - When manually testing it, he found something he didn't like. He wrote feedback as a GitHub issue, so that the AFK agent picked it up: <https://github.com/mattpocock/course-video-manager/issues/648>
  - Then, on the QA issue, he wrote a comment: [`AFK loops should not work on this one. This is a human-in-the-loop task only.`](https://github.com/mattpocock/course-video-manager/issues/647#issuecomment-4082252179)
- **Technical details**
  - He uses [drizzle](https://orm.drizzle.team/) as the TS ORM, with Postgres
  - He uses the [effect library](https://effect.website/)
    - `Effect` and `Layer`, in the e2e tests
    - [Effect: the unreadable library that captured my heart](https://www.youtube.com/watch?v=S2GChOwivwQ)
    - `Layer.succeed()`, `Layer.provide`, `Effect.gen()`, `Effect.provide(dbLayer)`, etc.)
  - He uses [pglite](https://pglite.dev/) in the tests
  - He shows under his Claude session the number of tokens spent and context % occupied.

## Software factories

- Let's rename it... "software gardens"?
- [Experiment from someone in LinkedIn](https://lnkd.in/p/eG5Nps8e)
- <https://github.com/Bellows-AI/bellows>
  - Software Engineering factory control plane
- <https://github.com/cbeeswax/software-factory>  
  - <https://lnkd.in/p/eEyE_Uwx>
  - Turn labelled GitHub issues into reviewed pull requests, in Claude Code or GitHub Copilot.
  - An agentic software factory: GitHub issues go in, and reviewed pull requests come out.
    Specialist agents do the work, from intake and spec to build and review.
    A small deterministic program, not an agent, decides what happens next at every step.
    A person is asked only when the stakes call for it.
- [RossumWorks](https://github.com/MeterianHQ/rossumworks)
  - <https://lnkd.in/p/e6n79UZn>
    - " In RossumWorks the work starts from an issue, not from a schedule: you add the label factory, and a worker takes it.
      The worker does not run in CI: each developer runs it on their own machine, with their own Claude subscription or Anthropic API key.
      GitHub is the only database. A status comment on the issue holds the state, like your ledger."
  - A simple AI factory using your Claude and running on GitHub
  - RossumWorks is an AI factory that runs on GitHub. The factory takes an issue, writes the change, builds it, reviews it, opens a pull request, and merges it if safe. It asks for your help when needed.
  - The factory does its work with `claude` sessions.
    The provider gives these sessions their access to Claude, and pays for them.
    The two providers are your Claude subscription and an Anthropic API key.
