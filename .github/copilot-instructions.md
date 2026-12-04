# DOM Breaker — Project Protection Rules

Follow `DOM BREAKER — STRICT SUPABASE TO NEON MIGRATION.md` for the complete migration requirements.

## Protected game
- Never modify gameplay mechanics.
- Never change Canvas rendering, physics, collisions, controls, levels, scoring calculations, animations, or sounds.
- Treat `game.js` gameplay logic as protected.
- Only modify authentication and leaderboard integration when explicitly authorized.

## Migration scope
- Replace Supabase Auth and database operations with Neon.
- Preserve the existing React interface.
- Preserve guest gameplay and local score storage.
- Preserve GitHub Pages deployment.
- Do not introduce unnecessary dependencies or refactor unrelated code.

## Efficiency
- Inspect only relevant files.
- Avoid repeated file reads and unnecessary repository exploration.
- Keep explanations and progress reports concise.
- Never sacrifice security or essential testing to reduce token usage.

## Approval
- Audit before implementation.
- Request approval before changing protected integration files.
- Never deploy without explicit approval.
- Report actual test results, not assumptions.