<!--
Sync Impact Report
- Version change: 1.0.0 -> 2.0.0
- Modified principles: IV. Frontend & Backend Separation (amended to explicitly permit browser localStorage-only persistence via a dedicated data-service layer for single-user educational demos)
- Modified sections: Architecture & Security Standards (updated Clear Layer Boundaries to accommodate localStorage-only educational demos), Governance (version 2.0.0)
- Added sections: None
- Removed sections: None
- Follow-up TODOs: None
-->
# Student Task Manager Constitution

## Core Principles

### I. Simplicity & Beginner-Friendliness
The application MUST prioritize clarity, straightforward workflows, and a gentle learning curve over clever abstractions or advanced optimizations. Setup, configuration, and core task-management flows MUST remain easy for a student or beginner developer to understand, run, and extend. Rationale: As an educational demo project, accessibility and comprehensibility are primary goals.

### II. Clean & Maintainable Code
All code MUST follow consistent formatting, clear naming conventions, and modular structure with small, single-purpose functions and modules. Duplicated logic SHOULD be refactored into shared utilities only when doing so improves clarity without introducing premature abstraction. Rationale: Clean code keeps the codebase easy to debug, modify, and teach.

### III. Responsive User Interface
The user interface MUST adapt cleanly across desktop, tablet, and mobile viewports without horizontal overflow, clipped controls, or unreadable text. Interactive elements MUST remain usable with standard keyboard and pointer inputs. Rationale: Students manage tasks across laptops and mobile devices, so usability across screen sizes is essential.

### IV. Frontend & Backend Separation
Frontend presentation logic and data-persistence/business logic MUST be strictly separated into distinct layers communicating through well-defined contracts (e.g., RESTful JSON endpoints in client-server builds, or an isolated storage/service module when running browser-only). For single-user educational demos where no backend server or database is required, persisting application state in browser `localStorage` behind a dedicated data-access layer is explicitly permitted, provided UI components never read or mutate raw storage keys directly. Rationale: Clear architectural boundaries keep code clean, testable, and beginner-friendly while avoiding unnecessary server complexity for browser-only demos.

### V. Reusable Components
UI views MUST be composed from cohesive, reusable components with well-defined props/inputs rather than copying markup and state logic across screens. Shared UI patterns (such as task cards, forms, and feedback banners) MUST be centralized so visual and behavioral updates happen in one place. Rationale: Component reuse reduces duplication, prevents visual drift, and demonstrates sound frontend engineering.

### VI. Strict Input Validation
Every user-supplied input MUST be validated on both the client side (for immediate usability feedback) and the server side (as the authoritative enforcement boundary) before processing or storage. Invalid inputs MUST be rejected with clear, user-friendly error messages specifying what needs correction. Rationale: Dual-layer validation prevents malformed data, broken UI states, and common data-integrity bugs.

### VII. Basic Security Practices
The application MUST enforce foundational web security practices appropriate for an educational project: parameterized queries or safe ORM/storage abstractions to prevent injection, proper output escaping to prevent XSS, safe handling of secrets via environment configuration rather than hardcoded credentials, and least-privilege error responses that never expose internal stack traces to end users. Rationale: Embedding baseline security habits early prevents common vulnerabilities without adding heavy enterprise complexity.

### VIII. Readable & Well-Organized Code
Project directories and files MUST follow a predictable, feature- or layer-based organization with descriptive file names, concise comments explaining non-obvious intent ("why" rather than "what"), and clear README documentation covering setup and project structure. Rationale: Well-organized repositories allow newcomers to locate any feature, route, or component within seconds.

### IX. Verification of Important Features
Core user journeys and critical backend behaviors (such as creating, viewing, updating, completing, deleting, and validating tasks) MUST have automated tests and be verified as passing before a feature is considered complete. Edge cases and validation failures MUST be explicitly covered alongside happy paths. Rationale: Testing important features guarantees reliability and gives learners confidence when refactoring.

### X. Scope Discipline & YAGNI
Features, dependencies, and architectural layers MUST NOT be added unless they directly serve the core educational demo goals. Every proposed feature or library MUST justify its complexity cost; speculative "nice-to-have" capabilities (such as complex role hierarchies, real-time sync engines, or microservices) MUST be deferred or excluded. Rationale: Avoiding unnecessary complexity keeps the project focused, finishable, and aligned with its demo purpose.

## Architecture & Security Standards

- **Clear Layer Boundaries**: UI components MUST interact with data exclusively through a documented backend API or an isolated client-side storage/service module; direct raw storage or database access inside UI components is prohibited.
- **Validation & Error Contract**: Persistence and service boundaries MUST validate inputs, enforce required fields and value constraints, and return structured, user-safe success or error outcomes.
- **Secret & Configuration Hygiene**: Configuration values and any secrets MUST be loaded from environment variables with safe example templates committed (never real credentials).
- **Usability Baseline**: Forms MUST provide accessible labels, inline validation feedback, loading/empty states, and responsive layouts across narrow and wide screens.

## Development Workflow & Quality Gates

- **Feature Gate**: Every new feature specification and implementation plan MUST verify alignment with all ten Core Principles before coding begins, explicitly justifying any perceived exception.
- **Code Review Checklist**: Before marking any task or feature complete, verify clean naming, component reuse, absence of dead/duplicate code, frontend/backend separation, and dual-layer input validation.
- **Testing Gate**: Important features and validation paths MUST have passing tests executed after the final edit before work is declared done.

## Governance

- **Supremacy**: This constitution supersedes ad-hoc conventions and informal preferences for the Student Task Manager project.
- **Amendments**: Changes to principles or governance rules require updating `.specify/memory/constitution.md`, documenting the rationale in the Sync Impact Report, and incrementing the version number according to semantic versioning (`MAJOR` for backward-incompatible removals or redefinitions, `MINOR` for new principles or materially expanded guidance, `PATCH` for clarifications and non-semantic refinements).
- **Compliance Review**: Specifications, plans, and task lists produced within `.specify/` MUST be checked against these principles during planning and convergence reviews.

**Version**: 2.0.0 | **Ratified**: 2026-11-30 | **Last Amended**: 2026-11-30
