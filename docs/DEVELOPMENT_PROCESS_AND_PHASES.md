# Development Process and Project Stages

**Last updated:** 17 December 2026  
**Status:** Working process agreed with the user. This document defines how the project is organised; it does not approve implementation of every listed module.

## Purpose

The project is being developed with the user, who is defining the business needs and the desired experience rather than writing code. The user may describe requirements informally, out of order, or while discussing another topic. The development process must organise those ideas without requiring the user to know programming terminology or produce a formal specification.

The goal is to prevent requirements, visual design, server logic, database work and testing from being mixed together in one conversation or implementation step.

## Chosen approach: planned, incremental development

Use a hybrid approach:

- Do enough overall planning before implementation to understand the product's purpose, major sections, relationships and constraints.
- Do not attempt to specify every future screen and edge case in exhaustive detail before building anything.
- Develop the application in small, reviewable feature slices.
- For each slice, agree what the administrator needs to see and do, establish the visual experience, and only then connect the required data and server-side behaviour.
- Test each connected slice before treating it as complete.

This is not a strict waterfall process where the entire product must be fully designed before any code is written. It is also not unplanned trial-and-error development.

## Project-wide stages

### Stage 1 — Product framing and boundaries

Establish:
- what the application is for and who uses it;
- which business it supports and which workflows belong inside it;
- what is explicitly out of scope;
- key safety, privacy, platform and deployment boundaries.

Output: a concise, agreed description of the product and its boundaries.

### Stage 2 — Overall structure and requirements map

Identify the major sections and how they relate. Capture the main business workflows and rules at a high level. Separate:
- confirmed user requirements;
- assistant proposals;
- facts that need investigation;
- unresolved business questions;
- later ideas.

Do not force the user to decide details that are not needed yet. Detailed requirements are expanded when the relevant section approaches development.

Output: a project map, decision record and section-specific requirements documents.

### Stage 3 — Conceptual system design

Before implementing connected functionality, understand the important information and relationships shared across sections. For example, products and variants are referenced by orders; orders affect stock and financial records; delivery information belongs to an order.

Identify likely sources of truth and system boundaries. This is a conceptual design first, not permission to create tables, run migrations, connect accounts or select a particular service without review.

Output: a high-level domain/data map and architecture decisions, with unresolved technical choices clearly marked.

### Stage 4 — User experience and visual design

Design what the administrator sees and how the administrator moves through the application:
- navigation and screen hierarchy;
- page layouts and information priority;
- cards, lists, fields, buttons, dialogs and sheets;
- empty, loading, selected, disabled, error and success states where relevant;
- phone and tablet behaviour.

The user reviews the actual application screens and gives feedback in ordinary language. The assistant translates that feedback into design changes and records confirmed decisions.

Output: an agreed visual direction and screen design for the current feature slice.

### Stage 5 — Visual prototype (before backend connection)

Implement the approved screen experience so it can be opened and interacted with. Basic client-side interactions may be used to demonstrate navigation, tabs, selectors, form states, variant selection and similar behaviour.

At this stage:
- use clearly identified sample/mock data where data is needed;
- do not make the visual prototype depend on new server APIs, database writes or external integrations;
- do not present sample data as real shop data;
- do not add business calculations or persistence merely to make a mock screen look functional;
- preserve existing backend code and data; visual-first work does not mean deleting or resetting existing infrastructure.

Output: a reviewable, interactive visual screen that the user can approve before its real functionality is connected.

### Stage 6 — Technical design for the approved slice

Once the visual behaviour and required information are clear, define the implementation contract:
- data the screen needs and the authoritative source for each field;
- validation and business rules;
- database changes, if any;
- server/API operations and authorization;
- failure, retry and duplicate-action behaviour;
- links to other sections and records.

Inspect the current code, live schema, migration history and security model before changing them. Prefer existing safe structures where appropriate, but do not force a screen to fit an incorrect data model.

Output: a bounded technical implementation plan and reviewed migration/API changes where needed.

### Stage 7 — Connect and implement functionality

Connect the approved screen to real data and implement its business behaviour. Work in small vertical slices rather than building a large disconnected backend and attaching the UI at the end.

Examples:
- catalogue screen → load products → save product → edit product;
- order screen → select products → create order → apply agreed stock and financial rules;
- money screen → record an operation → calculate period totals.

Do not implement a later module just because it appears in the overall project map.

Output: a working feature slice backed by the agreed data and rules.

### Stage 8 — Testing and acceptance

Check both the screen and its real behaviour:
- visual layout on phone/tablet;
- normal user workflow;
- empty and boundary cases;
- invalid input and failure states;
- permissions and data integrity;
- repeated actions, retries and duplicate prevention;
- effects on related sections;
- regression checks for existing functionality.

A feature is not called complete merely because code compiles. Record what was actually tested and what remains unverified.

Output: acceptance record and a list of any remaining defects or limitations.

### Stage 9 — Release and ongoing improvement

Only after the relevant stage is accepted:
- prepare the intended Preview or release environment;
- verify deployment and runtime behaviour;
- obtain explicit approval before any Production change;
- monitor issues and record follow-up improvements.

Documentation-only changes do not authorise deployment. Never promote to Production without separate explicit approval.

## Repeatable cycle for each feature

The normal feature cycle is:

1. Clarify the user need and confirm the business rules needed now.
2. Record the requirement and any open questions.
3. Decide what information and actions the screen must contain.
4. Design and implement the visual prototype.
5. Review it with the user and revise until accepted.
6. Design the data/API/backend work for that slice.
7. Connect real data and implement the business logic.
8. Test the complete workflow and related side effects.
9. Update documentation and mark the actual implementation/verification state.
10. Move to the next feature slice.

Some steps may overlap when safe, but backend work must not silently become a dependency of a visual design stage.

## Current project application

The user's latest direction is:

**First understand the whole product at a sensible high level; then design and agree the visual experience; then connect server-side functionality, databases, calculations and integrations gradually.**

The immediate sequence is therefore:

1. Reconcile the project-wide purpose, boundaries, main sections and existing confirmed requirements into one clear project map.
2. Establish the cross-section concepts and dependencies that affect screen design.
3. Begin the visual foundation with the catalogue/product area, since this is the first agreed working slice.
4. Review and approve its visual design before adding new backend dependencies to that slice.
5. Repeat the same cycle for the next section.

The existing repository already contains code, APIs and database structures from earlier development. This process does not pretend the project is a blank slate. Before modifying an existing feature, inspect and document what is already present, what is safe to reuse, what is incomplete and what must remain untouched.

## Working and communication rules

- The user does not need to know or use terms such as frontend, backend, API, schema, migration or domain model. Explain technical matters in plain language when they affect a decision.
- The assistant is responsible for maintaining sequence, keeping records consistent and warning when a proposed change crosses into a later stage.
- The user owns product and business decisions. The assistant must not invent business rules to fill gaps.
- Ask only the clarification that is genuinely needed to proceed; do not turn informal discussion into a long questionnaire.
- Keep confirmed requirements, proposals, investigations and open questions separate.
- Update the relevant project documents when a decision is confirmed.
- Report actual files changed, commit, tests and deployment state. Do not claim unverified work.
- Work only in the approved development branch. Do not touch Production, MadStore or unrelated services.
- Preserve existing records, database migration history, credentials and security boundaries.
- Do not trigger Preview deployment after documentation-only or ordinary commits unless a deployment is explicitly part of an approved implementation/verification stage.
