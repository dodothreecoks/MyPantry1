# Development handoff

Updated 2026-12-05. The repository, current tests and deployment results take precedence over this record.

## Maintenance procedure
- Before changing code, review this document, recent commits, source, tests and deployment workflows.
- Preserve unrelated features, save compatibility and account security. Implement in source; test, then use the configured deployment workflow. Report source and production status separately.
- Update this record or a linked changelog with each release: version, changes, commit, tests, deployment result, blockers and next work.
- Never place credentials, tokens, passwords or private account data in source control. Verify integration access independently.

## Current state
Latest observed 6527d6fa3bf7047df6343cda38664ce0b8c7e9a0 blends gold branding into website surfaces. Prior commits integrate black/gold branding and opt-in usage analytics. Preserve Firebase authentication, Firestore rules, shared collections, account isolation, admin claims, protected owner and usage reporting. Test responsive UI and permissions; never expose private data in public repository documentation. Production status not verified.
