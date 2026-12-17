# Universal Development Playbook
## A reusable working method for building websites, applications and software projects

**Purpose:** Keep product thinking, design, programming and testing in the right order. This playbook is project-independent and can be reused alongside a project's own Master Project document.

This is a guide, not a rigid methodology. Adapt the depth of each stage to the size and risk of the project. Do not skip the thinking; do not create paperwork for its own sake.

---

## The main rule

**First understand what we are building. Then decide how it should work and look. Only then build its internal mechanics. Finally, test the whole thing.**

Do not mix all stages into one uncontrolled stream of ideas, code changes and fixes.

The person describing the product does not need to know programming terminology. They explain the goal, real-world tasks, preferences and expected behaviour. The technical partner is responsible for translating that into requirements, design decisions, architecture, code and tests.

## The stages

### 1. Understand the purpose

Before coding, establish:
- What are we building?
- What problem does it solve?
- Who will use it?
- What should become easier or possible?
- What is outside the project's scope?

**Result:** a clear, plain-language description of the product and its boundaries.

### 2. Map the product

Identify the main sections, features, user roles and important workflows. Understand which parts depend on or exchange information with other parts.

Do not write a huge specification for every future feature. Capture the overall shape, the important dependencies and the decisions that affect the foundation.

**Result:** a simple project map and a list of major workflows.

### 3. Gather requirements

For the feature currently being considered, clarify:
- what the user needs to accomplish;
- what information must be shown or entered;
- what actions are available;
- what rules and exceptions apply;
- what should happen after each action;
- what is confirmed, proposed, unknown or still needs research.

Never silently turn an assumption into a requirement. Ask only for information that is necessary to make the next decision.

**Result:** clear, testable requirements for the current feature.

### 4. Design the experience

Decide what the user will see and how they will use it:
- screens and navigation;
- layout and visual hierarchy;
- fields, lists, cards, buttons and dialogs;
- important states such as empty, selected, loading, unavailable, error and success;
- behaviour on the devices that matter.

Use sketches or interactive prototypes when they help. Review the actual experience before committing to complex implementation.

**Result:** an agreed design for the current feature.

### 5. Build the visual prototype

Make the screen tangible and reviewable. Basic interactions can be demonstrated with temporary client-side state and clearly labelled sample data.

At this stage, do not add database, server, API or external-service dependencies merely to make a prototype appear complete. Keep sample data clearly separate from real user data.

**Result:** a visual prototype that can be reviewed and corrected.

### 6. Design the technical solution

Once the user experience and required behaviour are understood, decide how the feature will work internally:
- what data is needed and which source is authoritative;
- how records relate to one another;
- what belongs in the database and what is calculated;
- what server/API operations are required;
- what validation, permissions and security rules apply;
- how errors, retries and duplicate actions are handled;
- how this feature affects other parts of the product.

Inspect the existing code and data before changing them. Prefer a coherent system over quick isolated fixes.

**Result:** a bounded technical plan for the feature.

### 7. Implement in small complete slices

Connect the approved interface to real data and implement its behaviour in manageable pieces.

A useful slice goes all the way through the product: interface → data → rules → result. Avoid building a large backend in isolation and hoping the interface will fit it later.

Do not start unrelated future modules just because they appear on the project map.

**Result:** a working feature connected to the real system.

### 8. Test and accept

Test more than whether the code compiles:
- the normal user journey;
- empty and unusual cases;
- invalid input and failure states;
- permissions and data integrity;
- repeated clicks, retries and duplicate submissions;
- effects on connected features;
- device sizes and usability;
- regressions in existing functionality.

State honestly what was tested and what remains unverified. A feature is complete only when its agreed behaviour has been checked.

**Result:** an acceptance record, known limitations and remaining defects.

### 9. Release and maintain

Deploy only to the intended environment. Check the running application after deployment. Protect production data and services. A production release, destructive data change or external-account action requires the appropriate explicit approval.

After release, monitor problems, fix defects and improve the product using the same small-cycle process.

**Result:** a controlled release and a maintainable product.

---

## The repeatable cycle

For every meaningful feature, follow this order:

1. Understand the user need.
2. Record the requirements and unknowns.
3. Decide what the user needs to see and do.
4. Design the experience.
5. Build and review the visual prototype.
6. Design the data and technical behaviour.
7. Implement the connected functionality.
8. Test the complete workflow.
9. Record what changed and what was verified.
10. Move to the next feature.

Some work can overlap when there is a clear reason, but do not let backend implementation dictate an unreviewed user experience.

## Important principles to remember

- **Plan enough, not endlessly.** Understand the product's overall shape before building, but detail future features when they approach implementation.
- **One feature at a time.** Work in small, complete, reviewable slices.
- **Experience before mechanics.** Understand and approve what the user sees and does before building complex internal machinery for that feature.
- **Architecture before irreversible changes.** Understand data relationships and dependencies before changing databases or shared foundations.
- **One source of truth.** Avoid duplicate records and conflicting calculations across modules.
- **Separate facts from assumptions.** Mark confirmed requirements, suggestions, research tasks and open questions distinctly.
- **Test real workflows.** A successful build is not proof that the product works correctly.
- **Protect existing work.** Inspect before replacing. Never reset data or rewrite foundations casually.
- **Keep scope under control.** A future idea is not automatically today's task.
- **Document decisions.** Record important requirements, architecture choices, current status and the next concrete step.
- **Explain in plain language.** The product owner should not need to become a programmer to guide the product.
- **Be honest about progress.** Never claim something was implemented, tested, deployed or verified unless it actually was.

## How to use this with a Master Project document

Use two complementary documents:

### Universal Development Playbook
This document defines **how the work is organised**: the stages, order, repeatable feature cycle and general engineering principles. It should remain mostly the same across projects.

### Project Master Document
The project's Master Project document defines **what this particular product is**: its purpose, users, requirements, business rules, boundaries, architecture, chosen technologies, decisions and current priorities.

The Master Project may add project-specific rules or stricter safety constraints. It should not casually contradict the playbook's development discipline. If a project genuinely needs a different sequence, record the reason explicitly.

### Suggested project documentation set

Keep the documentation lightweight and useful:
- **Master Project** — purpose, scope, collaboration rules and hard boundaries.
- **Development Playbook** — this reusable process.
- **Architecture** — how the system is organised and how its parts relate.
- **Requirements** — confirmed behaviour, grouped by feature or module.
- **Decisions and Open Questions** — what has been decided and what remains unresolved.
- **Status / Continuation Report** — what exists, what was verified and the next step.
- **Ideas** — suggestions that are not yet approved requirements.

The exact filenames and folder structure may vary. The important thing is that everyone can find the current truth and distinguish it from historical notes.

---

**In one sentence:** Understand the product, map it, define the current need, design the experience, prototype it, plan the internals, implement one complete slice, test it, document it, then move on.
