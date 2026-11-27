# Reimbursement System

An expense reimbursement application project with a Spring Boot backend and React UI source. It models submission, manager review, finance closure, and administration, with receipt attachments and email notifications.

**Java 17 · Spring Boot · Spring Security · React · MySQL**

## Workflow

1. An administrator creates users and assigns employees to managers.
2. An employee submits a bill and can attach a receipt.
3. The assigned manager approves or rejects the submission with a comment.
4. Finance reviews approved bills and marks them closed.
5. An employee can resubmit a rejected bill.

The recorded states are `SUBMITTED`, `MANAGER_APPROVED`, `REJECTED`, and `CLOSED`. Finance closure records completion in the application; it does not transfer money through a payment service.

## Implementation

| Component | Responsibility |
| --- | --- |
| Spring Boot API | Authentication, bill workflows, receipt handling, and user administration. |
| Spring Security and JWT | Authentication filters, role-based endpoints, access tokens, and refresh flow. |
| Spring Data JPA and MySQL | Users, bills, and review comments. |
| React UI source | Employee, manager, finance, and administrator views. |
| SMTP integration | Notifications for submission and review events. |

```text
Reimbursement-system/
  pom.xml                       Backend build and dependencies
  src/main/java/                API, services, security, persistence
  src/main/resources/           Spring application configuration
  src/test/java/                Backend test sources
  frontend/src/                 React components and pages
.env.example                    Example local configuration
presentation.pdf                Project presentation
```

## Current checkout status

The repository contains backend source and a Maven build definition. The React source is present, but its `package.json`, lockfile, and HTML entry point are missing from this checkout. Restore the original frontend build files before attempting to run the full web application.

The following backend setup instructions are derived from the source configuration. They have not been validated by a fresh integration run as part of this documentation update.

## Backend setup

Prerequisites: Java 17, Maven, a local MySQL database, and an SMTP account for email notifications.

```sh
git clone https://github.com/BASKARUNIBASKARRAJU/Reimbursement-System.git
cd Reimbursement-System/Reimbursement-system
cp ../.env.example .env
```

Create a MySQL database named `reimbursement_db`. Edit the local `.env` file with your database password, a sufficiently long JWT secret, mail settings, and a seed administrator password. Also add **`SEED_ADMIN_EMAIL`**, which is required by `DataInitializer` but is currently missing from `.env.example`.

The configuration defaults to MySQL at `localhost:3306` with username `root`. Override `spring.datasource.url` and `spring.datasource.username` in your local `.env` when using another database address or account.

```sh
mvn spring-boot:run
```

Spring Boot uses port 8080 unless overridden. The frontend CORS origin defaults to `http://localhost:3000`.

On an empty user database, `DataInitializer` creates only the administrator using `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`. Create other users through the administrator workflow. The other seed-password variables in the example file are not used by the current initializer.

## Source navigation

- [Bill workflow service](Reimbursement-system/src/main/java/com/example/Reimbursement/System/service/BillService.java)
- [Bill API](Reimbursement-system/src/main/java/com/example/Reimbursement/System/controller/BillController.java)
- [Authentication API](Reimbursement-system/src/main/java/com/example/Reimbursement/System/controller/AuthController.java)
- [Administrator API](Reimbursement-system/src/main/java/com/example/Reimbursement/System/controller/AdminController.java)
- [React pages](Reimbursement-system/frontend/src/pages/)
- [Backend test sources](Reimbursement-system/src/test/java/)
- [Project presentation](presentation.pdf)

## Development priorities

- Restore the frontend package, lockfile, and entry point so the UI can be reproduced from a clean checkout.
- Bring `.env.example` into alignment with the current administrator initializer.
- Exercise the full workflow and review authorization at each receipt and bill operation before deploying with real expense data.

This repository is a project implementation, with further integration and deployment work remaining. No standalone license file is currently included.
