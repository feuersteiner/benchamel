# ADR 0001: Bun as the runtime for services

**Status:** accepted, 2023-06-12

We run services and tooling on Bun instead of Node. Startup time matters for edge functions, Bun's test runner removes a dependency, and one runtime across services keeps the Docker images small. Native Node modules are not allowed in services.
