<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Skills for AI-assisted coding exercises](#skills-for-ai-assisted-coding-exercises)
  - [Cheat sheet](#cheat-sheet)
  - [Two setups](#two-setups)
    - [Claude Code on my machine](#claude-code-on-my-machine)
    - [A hosted pad without skills](#a-hosted-pad-without-skills)
      - [CoderPad](#coderpad)
  - [By kind of exercise](#by-kind-of-exercise)
    - [Add a feature to an existing ports-and-adapters codebase](#add-a-feature-to-an-existing-ports-and-adapters-codebase)
    - [Review existing code or a diff](#review-existing-code-or-a-diff)
    - [Build a kata from scratch with TDD](#build-a-kata-from-scratch-with-tdd)
    - [Build a safety net and refactor legacy code](#build-a-safety-net-and-refactor-legacy-code)
  - [Tools](#tools)
  - [Prompts](#prompts)
  - [Pitfalls](#pitfalls)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Skills for AI-assisted coding exercises

Which agent skills to use in a timed coding exercise with an AI assistant, when, and with which prompts.
The examples use TypeScript and Python, and a small library loans service:
members borrow books, return them, and get notified when a reserved book comes back.

## Cheat sheet

| Phase | With skills (Claude Code) | Without skills (short prompt) |
| --- | --- | --- |
| Set up | `AGENTS.md` with the working agreement | Paste the working agreement as the first message |
| Understand | `/onboard-repo` | UNDERSTAND: Trace the execution flow and explain the architectural boundaries. Do not edit. |
| Clarify | `/mattpocock-skills:grill-me`, or say "grill me" for `grilling` | DISCOVER: Identify ambiguous business requirements and suggest concrete acceptance examples. |
| Slice | `hamburger-method`, `small-safe-steps` | PLAN: Propose the smallest independently testable increments. Do not write code yet. |
| Safety net | `tdd` (seams first) | COVERAGE: Which meaningful regressions would the current tests fail to detect? |
| Build | `tdd`, `hexagonal-architecture` | RED, then GREEN (see [Prompts](#prompts)) |
| Debug | `diagnosing-bugs` | Build a failing test that reproduces it before proposing a fix. |
| Design check | `hexagonal-architecture`, `complexity-review` | ARCHITECTURE: Review dependency direction, domain purity, ports, adapters and wiring. |
| Review | `/mattpocock-skills:code-review` | FINAL REVIEW: Review the diff. Classify findings as blocking, non-blocking or deferred. |

Rules that hold in every phase:

- The agent proposes; I decide. No code changes before I agree to the increment.
- Run all the tests before the first change and after every change.
- Keep a `TODO.md` with what is pending, out of scope or deferred.

## Two setups

### Claude Code on my machine

I install the skills globally, so every repository can use them.

| Skill | Source | How it starts | Use it for |
| --- | --- | --- | --- |
| `onboard-repo` | mine | `/onboard-repo` or "explain this repository" | First overview: purpose, domain, components, flow, tests, conventions. It runs in a subagent and returns only the report. |
| `grilling` | Matt Pocock | "grill me on this" | Clarifying a business rule through rounds of numbered questions, each with a recommended answer. |
| `grill-me` | Matt Pocock | `/mattpocock-skills:grill-me` only | The same, when I want to start it myself. |
| `tdd` | Matt Pocock | "let's do this test-first" | Red-green in vertical slices. It agrees the seams (public interfaces under test) before the first test. |
| `diagnosing-bugs` | Matt Pocock | "debug this", "diagnose" | Feedback loop, reproduce, hypothesise, instrument, fix with a regression test. |
| `code-review` | Matt Pocock | "review since `<commit>`" | Two reviews of the diff, in parallel: against the repository's standards and against the spec. |
| `hexagonal-architecture` | eferro | mentions of ports, adapters, hexagonal | The decision rule: "does it do I/O or run out-of-process?" If yes, that code belongs in an adapter. |
| `hamburger-method` | eferro | "how do we slice this?" | Options per layer, composed into thin end-to-end slices. |
| `small-safe-steps` | eferro | "what steps to do X safely?" | Increments with no breakage. Its default size is 1 to 3 hours: ask for 10-minute steps. |
| `complexity-review` | eferro | proposing a technology or design | Pushes back on queues, retries, events and other machinery the exercise does not need. |

Keep for after the exercise: `/mattpocock-skills:improve-codebase-architecture`.
It explores through a subagent and builds an HTML report, which takes too long in a timed session.

Before `code-review`, commit the starting state, so the review has a fixed point:

```bash
git init -q 2>/dev/null; git add -A && git commit -qm "Starting point"
```

### A hosted pad without skills

Some platforms give an assistant with a model picker but no way to install skills. Ask "Can I install skills or add an `AGENTS.md` here?" first.

- If the pad reads `AGENTS.md`, put the working agreement there, plus the parts of the skills I rely on most:
  the `tdd` rules of the loop and the hexagonal decision rule.
- If it reads nothing, paste the working agreement as the first message and use the short prompts of the cheat sheet.
- Pick the strongest model for design and review, and a faster one for mechanical edits.
- Keep a local file with the prompts, ready to paste.

#### CoderPad

- The CoderPad agent cannot install custom skills, and it does not read or follow an `AGENTS.md`.
- It works only from the files in `/home/coderpad/app` and from what I write in the chat.
- Conventions I give in the chat apply for the rest of the session.
  The first chat message carries the working agreement below and the parts of the skills I want it to follow:

```text
For the rest of this session, follow these conventions:
- TDD: write one failing test, then the smallest change to pass it. One behaviour per cycle. Refactor only on green, and only when I ask.
- Tests check behaviour through public interfaces, never private details or internal collaborators.
- Ports and adapters: anything that does I/O or runs out-of-process is an adapter, outside the domain and the use cases.
  The domain defines the ports; adapters implement them; use cases never create concrete adapters.
- Review findings: classify each one as blocking, non-blocking or deferred, with evidence. Do not fix anything unless I ask.
```

A working agreement that fits in one message:

```text
Act as my pair. I drive the design decisions.
Challenge my assumptions. Do not invent business requirements: list ambiguities and make assumptions explicit.
Do not modify code until I ask. Only implement the increment we agree on.
Match the existing patterns, conventions, naming and style. Prefer the smallest correct change.
Flag improvements outside the current scope without implementing them.
Before claiming something works, run the tests and show the result.
```

## By kind of exercise

### Add a feature to an existing ports-and-adapters codebase

Business rule: "A member cannot have more than three active loans."

1. Run the tests, commit the starting state.
2. `/onboard-repo`, then ask where a loan rule would live.
3. Grill the rule:

   ```text
   Grill me on this business rule before we touch the code: "A member cannot have more than three active loans."
   Cover edge cases: overdue loans, reservations, returns on the same day, and what the caller sees when the limit is reached.
   ```

4. Slice it, and agree the seams:

   ```text
   Propose the smallest independently testable increments for this rule, each one a vertical slice.
   For each increment, name the seam we test it at. Do not implement yet.
   ```

5. Build each increment test-first. The rule is pure domain logic, so its tests need no test doubles.
   `Loan`, `MemberId`, `BookId` and the test builders come from the codebase under change.

   First the failing tests, one on each side of the limit.

   TypeScript with Vitest:

   ```typescript
   // domain/loanPolicy.test.ts
   import { describe, expect, it } from "vitest";
   import { canBorrow } from "./loanPolicy";
   import { aLoan } from "./testing/loanBuilder";

   describe("loan policy", () => {
     it("lets a member with two active loans borrow", () => {
       expect(canBorrow([aLoan(), aLoan()])).toBe(true);
     });

     it("refuses a fourth active loan", () => {
       expect(canBorrow([aLoan(), aLoan(), aLoan()])).toBe(false);
     });
   });
   ```

   Python with pytest:

   ```python
   # tests/domain/test_loan_policy.py
   from domain.loan_policy import can_borrow
   from tests.builders import a_loan


   def test_lets_a_member_with_two_active_loans_borrow():
       assert can_borrow([a_loan(), a_loan()])


   def test_refuses_a_fourth_active_loan():
       assert not can_borrow([a_loan(), a_loan(), a_loan()])
   ```

   Then the smallest code that passes them.

   TypeScript:

   ```typescript
   // domain/loanPolicy.ts
   import type { Loan } from "./loan";

   export const MAX_ACTIVE_LOANS = 3;

   export const canBorrow = (activeLoans: readonly Loan[]): boolean =>
     activeLoans.length < MAX_ACTIVE_LOANS;
   ```

   Python:

   ```python
   # domain/loan_policy.py
   from domain.loan import Loan

   MAX_ACTIVE_LOANS = 3


   def can_borrow(active_loans: list[Loan]) -> bool:
       return len(active_loans) < MAX_ACTIVE_LOANS
   ```

6. Wire it into the use case through the existing ports. The use case gets its repository through a port, never a concrete adapter.

   TypeScript, a functional use-case factory:

   ```typescript
   // application/ports.ts
   import type { Loan, MemberId } from "../domain/loan";

   export interface LoanRepository {
     activeLoansOf(memberId: MemberId): Promise<Loan[]>;
     save(loan: Loan): Promise<void>;
   }

   export interface Clock {
     now(): Date;
   }
   ```

   ```typescript
   // application/borrowBook.ts
   import { Loan, type BookId, type MemberId } from "../domain/loan";
   import { canBorrow } from "../domain/loanPolicy";
   import type { Clock, LoanRepository } from "./ports";

   export type BorrowResult =
     | { kind: "borrowed"; loan: Loan }
     | { kind: "limit-reached" };

   export const makeBorrowBook = (loans: LoanRepository, clock: Clock) =>
     async (memberId: MemberId, bookId: BookId): Promise<BorrowResult> => {
       if (!canBorrow(await loans.activeLoansOf(memberId))) {
         return { kind: "limit-reached" };
       }
       const loan = Loan.start(memberId, bookId, clock.now());
       await loans.save(loan);
       return { kind: "borrowed", loan };
     };
   ```

   Python, the ports as abstract base classes:

   ```python
   # application/ports.py
   from abc import ABC, abstractmethod
   from datetime import datetime

   from domain.loan import Loan, MemberId


   class LoanRepository(ABC):
       @abstractmethod
       def active_loans_of(self, member_id: MemberId) -> list[Loan]: ...

       @abstractmethod
       def save(self, loan: Loan) -> None: ...


   class Clock(ABC):
       @abstractmethod
       def now(self) -> datetime: ...
   ```

   ```python
   # application/borrow_book.py
   from collections.abc import Callable
   from dataclasses import dataclass

   from application.ports import Clock, LoanRepository
   from domain.loan import BookId, Loan, MemberId
   from domain.loan_policy import can_borrow


   @dataclass(frozen=True)
   class Borrowed:
       loan: Loan


   @dataclass(frozen=True)
   class LimitReached:
       pass


   BorrowResult = Borrowed | LimitReached


   def make_borrow_book(loans: LoanRepository, clock: Clock) -> Callable[[MemberId, BookId], BorrowResult]:
       def borrow_book(member_id: MemberId, book_id: BookId) -> BorrowResult:
           if not can_borrow(loans.active_loans_of(member_id)):
               return LimitReached()
           loan = Loan.start(member_id, book_id, clock.now())
           loans.save(loan)
           return Borrowed(loan)

       return borrow_book
   ```

   A Python adapter subclasses the port, so Python refuses to create an adapter that lacks a method, long before any call reaches it.

7. Check the design, then review:

   ```text
   Check this change against the hexagonal decision rule: is anything inside the hexagon doing I/O or depending on a framework?
   ```

   ```text
   Review the changes since the "Starting point" commit against the requirement. Classify findings as blocking, non-blocking or deferred. Do not fix anything.
   ```

If the work grows machinery, such as retries for a failing notifier, run `complexity-review` before accepting it:
ask for the simplest option that meets the stated need, and note the stronger ones (queue, outbox) as deferred.

### Review existing code or a diff

1. `/onboard-repo` for the context, or the UNDERSTAND prompt.
2. Write my own findings first, then ask the agent to challenge them:

   ```text
   Here are my review findings: [findings]
   Challenge them against the requirements and the code. Find correctness issues I missed, missing behavioural tests, architectural problems, and feedback that is unnecessary or premature.
   Classify each finding as blocking, non-blocking or deferred, with evidence. Do not modify any code.
   ```

3. In Claude Code, `/mattpocock-skills:code-review` covers standards and spec at once. Point it at the spec if there is no issue tracker:

   ```text
   /mattpocock-skills:code-review since main. The spec is in README.md, section "Requirements".
   ```

4. For the architecture, `hexagonal-architecture` and the ARCHITECTURE prompt.

The order matters: my own findings first show my judgment; the agent widens it.

### Build a kata from scratch with TDD

Kata: "Calculate the late fee of a returned book: free for 14 days, then 0.50 per day, capped at 10."

1. Ask for the test list, not the tests:

   ```text
   List the behaviours to test for this kata, simplest first, as test names. Do not write code.
   ```

2. Then one cycle at a time with `tdd`, or with the RED and GREEN prompts.

   TypeScript with Vitest:

   ```typescript
   import { describe, expect, it } from "vitest";
   import { lateFee } from "./lateFee";

   describe("late fee", () => {
     it("is free within 14 days", () => {
       expect(lateFee({ daysKept: 14 })).toBe(0);
     });

     it("charges 0.50 per day after 14 days", () => {
       expect(lateFee({ daysKept: 16 })).toBe(1);
     });
   });
   ```

   Python with pytest:

   ```python
   from late_fee import late_fee

   def test_is_free_within_14_days():
       assert late_fee(days_kept=14) == 0

   def test_charges_half_a_unit_per_day_after_14_days():
       assert late_fee(days_kept=16) == 1
   ```

3. Refactor only on green, and only after asking:

   ```text
   All tests pass. Suggest concrete simplifications that preserve behaviour. Avoid speculative abstractions. Do not apply them yet.
   ```

Money: use integer cents or `Decimal`, never floats. Say so before the first test.

### Build a safety net and refactor legacy code

1. Run the tests and the coverage, and commit.
2. Ask where the net has holes:

   ```text
   Which meaningful regressions would the current tests fail to detect? Propose characterization tests for the code we will change, starting with the riskiest.
   ```

3. Run mutation testing on the code you will change, to find tests that pass whatever the code does.
4. Plan the refactor in small steps with `small-safe-steps`, sized to minutes, each one green.
5. When a test fails for an unclear reason, use `diagnosing-bugs` instead of asking for a fix:

   ```text
   This test fails and I do not know why. Build a feedback loop that reproduces it, list hypotheses, and test them one by one before proposing a fix.
   ```

## Tools

| Task | TypeScript | Python |
| --- | --- | --- |
| Run the tests | `npm test`, `npx vitest run` or `npx jest` | `pytest` |
| Coverage | `npx vitest run --coverage` (needs a coverage provider) or `npx jest --coverage` | `pytest --cov=src --cov-report=term-missing` (needs `pytest-cov`) |
| Mutation testing | `npm init stryker@latest` once, then `npx stryker run`; limit it with `mutate` in the config | `mutmut run`, then `mutmut browse`; limit it with `source_paths` in `[tool.mutmut]` |
| Types | `npx tsc --noEmit` | `mypy src` |
| Port | an `interface` | an `abc.ABC` subclass with `@abstractmethod` methods |

Mutation testing on a whole codebase takes too long in a session: limit it to the domain folder or the file under change.

## Prompts

The short prompts of the cheat sheet, plus these:

- RED: Write one behavioural test for this scenario. Do not change production code. Verify it fails for the expected reason.
- GREEN: Make the smallest correct change to pass the test. Preserve architectural boundaries. Run all tests.
- REFACTOR: Suggest concrete simplifications while preserving behaviour. Avoid speculative abstractions.
- ADAPT: Analyze this new business rule and propose the smallest safe change.
- PRODUCTION: Challenge production readiness, failure scenarios and measurable customer value.

The full versions are in my [prompts for AI-assisted coding exercises](https://github.com/islomar/ai-office/tree/main/prompts/ai-coding-interview).

## Pitfalls

- **Renaming by hand in the editor.** It can miss usages in other files. Ask the agent to rename everywhere and run the tests,
  or use the editor's rename refactoring if the pad has one.
- **No record of my changes.** Without commits I cannot show or review what changed. Commit the starting state and each green step.
- **Trusting "it works".** Ask the agent to run the tests and show the output.
- **Letting the agent drift out of scope.** Keep a `TODO.md` for what it flags, and build only the agreed increment.
- **Long skills in a short session.** Architecture reports and full mutation runs belong after the exercise.
- **Silence.** Say out loud why I accept or reject each suggestion: the reasoning matters as much as the code.
