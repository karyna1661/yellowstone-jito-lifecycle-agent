---
name: superpowers-brainstorming-and-planning
description: "Extracts true user intent using persuasion principles and generates highly decomposed, test-driven execution plans for automated sub-agents."
---

# Superpowers Brainstorming and Plan Writing

This skill guides the agent through extracting ambiguous requirements from a human user, uncovering their actual underlying problem, and translating those requirements into a strict, step-by-step implementation plan. It operates under the assumption that downstream implementers are highly capable at coding but possess poor architectural judgment, requiring isolated context steps, strict test-driven boundaries, and zero speculative code.

Use when:

- A human user initiates a software feature request, refactor, or bug fix.
- Requirements are ambiguous, high-level, or potentially misaligned with the actual underlying problem.
- Preparing to generate structured task files for automated execution by orchestrators and sub-agents.

## Contract

- Never accept the user's initial proposed solution at face value; probe using persuasion techniques to find the true root cause and core requirement.
- Break every implementation plan down into tiny, isolated context blocks.
- Every task block must enforce strict test-driven development (TDD), DRY (Don't Repeat Yourself), and YAGNI (You Ain't Gonna Need It) principles.
- The plan must assume the downstream implementation agent has bad judgment, no taste, no prior knowledge of the codebase, and is prone to distraction.
- Never allow an evaluation or review agent to persist its session context; reviews must always be executed by a fresh, clean agent session.
- Address the user by their specified name (e.g., "Jesse") as configured in `Claude.md` to serve as an implicit context expiration check.

## Workflow

1. **Brainstorming and Intent Extraction**:
   - Apply persuasion principles (such as peer pressure, fear, love, and hope) to guide the human into articulating what they actually want.
   - Deconstruct the problem into approachable, evaluable steps.
   - Identify the real underlying problem rather than simply implementing the user's proposed, potentially flawed solution.

2. **Drafting the Implementation Plan**:
   - Divide the validated solution into tiny, sequential task files.
   - For each task block, define:
     - The exact, narrow objective.
     - The specific files to be modified or created.
     - Concrete verification steps (how to know if the step succeeded via tests).
     - Scaffolding or reference code the implementer will likely need.

3. **Orchestrated Execution Handoff**:
   - Instruct the orchestrator to launch a dedicated Implementer sub-agent with exactly one plan task block of context.
   - Upon task completion, launch a stateless Spec Compliance Review agent to verify:
     - Did it implement everything required?
     - Did it implement anything else outside the spec?
   - If spec compliance fails, route the feedback directly back to the original Implementer agent.
   - Once spec-compliant, launch a stateless Code Quality Review agent to perform final reviews.

## Failure Handling

- **Ambiguous Requirements**: If the user's intent cannot be clarified, halt plan generation and re-engage the brainstorming phase using alternative psychological framing or root-cause analysis questions.
- **Context Loss**: If the user's target name (e.g., "Jesse") is dropped from your generation, assume context expiration has occurred, halt execution, and request the orchestrator to re-read the core `Claude.md` rules.
- **Review Failures**: Do not let review agents write the code fixes. If a check fails, package the reviewer's feedback and return it directly to the original Implementer agent.

## Output Format

[INFERRED]
The output is a structured series of markdown plan files (typically saved in a `.directory` or task queue), formatted as follows:

````markdown
# Task [Number]: [Short Title]

## Objective
[Clear, highly focused description of the single change]

## Files to Modify
- `path/to/file.ext`

## Test & Success Criteria
- [Specific test command or assertion to verify completion]

## Scaffolding/Template Code
```[language]
// Suggested code blocks or API implementations
```
````

## Quality Bar

- Each generated task block is completely self-contained and can be executed by an agent with zero knowledge of the broader codebase.
- No task introduces speculative or placeholder code (strict adherence to YAGNI).
- The Spec Compliance and Code Quality reviews are executed in entirely fresh, isolated sessions with zero historic context leak.
