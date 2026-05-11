# Philosophy

## Why this exists

AI coding agents have collapsed the cost of producing code to near-zero. That's good. It also means the bottleneck moves from *writing code* to *knowing what code should exist and why*.

For PMs prototyping with agents, the failure mode is predictable:

1. You ask for feature A.
2. The agent builds A, plus three "helpful" additions.
3. You don't notice.
4. A week later, you ask for feature B that conflicts with one of the additions.
5. The agent rebuilds parts of A to accommodate.
6. Repeat for two months.
7. You have a working prototype that nobody — including you — can confidently explain.

That's the **vibe coding tax**. It's not a flaw of the tools. It's a flaw of working without a contract.

## The four convictions behind Vibe Check

### 1. The agent needs a contract, not just a prompt
A system prompt tells the agent *who it is*. A contract tells the agent *what it must do, what it must not do, and how to handle gray areas*. Without the contract, "be helpful" wins every time — and "helpful" leads to scope drift.

### 2. The BRD must be alive, not a deliverable
Static BRDs die the moment they're written. A living BRD is the source of truth the agent reads *every time* before acting. If a behavior isn't in the BRD, it doesn't exist. If you want it to exist, you update the BRD first.

### 3. Traceability is the unlock for AI-assisted development
The hardest question in vibe-coded prototypes is *"why does this exist?"* Requirement traceability (every behavior maps to a REQ ID, every REQ ID maps to a file) makes that question answerable in seconds. It also lets you delete confidently, because you know exactly what you're removing.

### 4. "Take what fits" beats "follow this exactly"
Every project is different. A research prototype doesn't need the same rigor as a customer-facing pilot. The kit is opinionated about *patterns*, not *specifics*. Strip the parts you don't need. Add categories that matter to you. The mechanic — agent contract + living docs + enforcement — is what's reusable. Everything else is detail.

## What this is not

- **Not a methodology.** It's not Scrum, not SAFe, not anything. It's three files and a script.
- **Not a framework.** No runtime. No dependencies in your app. Pure docs and a Node script.
- **Not a substitute for product judgment.** The agent will follow the contract. The contract is only as good as the requirements you write.
- **Not for every project.** If you're shipping production code with a team of ten, you need more than this. If you're prototyping alone with an agent, this is probably enough.

## Where it came from

Built after running an AI-prototype project where a six-step wizard quietly grew to nine steps over three weeks. None of the extra three steps had been requested. None had been documented. All seemed reasonable in isolation. Together they had broken the original intent.

The next prototype shipped with the rules in `.github/copilot-instructions.md`. The agent caught its own scope creep on day two. That was the moment Vibe Check became inevitable.
