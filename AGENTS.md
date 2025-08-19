# Agents Guide - Reminders Client

## Build/Test Commands
- `bun run dev` - Start development server on port 3000
- `bun run build` - Build for production (includes TypeScript check)
- `bun run test` - Run all Vitest tests
- `bun run lint` - Lint with Biome
- `bun run format` - Format with Biome
- `bun run check` - Full Biome check (lint + format)

## Code Style & Conventions
- **Formatter**: Biome with tab indentation, double quotes
- **Imports**: Auto-organized, use `@/` alias for src paths
- **Components**: React functional components, default exports
- **Styling**: TailwindCSS classes, use `cn()` utility from `@/lib/utils`
- **Routing**: TanStack Router file-based routing in `src/routes/`
- **Types**: Strict TypeScript, explicit types preferred
- **Naming**: PascalCase components, camelCase functions/variables

## Special Rules
- Use shadcn/ui components: `pnpx shadcn@latest add [component]`
- Ignore generated files: `src/routeTree.gen.ts`
- Follow React 19 patterns and hooks