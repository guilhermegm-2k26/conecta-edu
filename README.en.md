# ConectaEdu

**Open-source connector hub that lets Brazilian schools and universities
connect their systems to AI — with role-based access and privacy by
design.**

> A new project, created in December 2026. This is v0.1: a working
> starting point, looking for contributors and pilot schools.

## The problem

In many Brazilian schools and universities, the information a student
needs is scattered: a grade in one portal, a deadline on a wall, an exam
in an email. Coordinators, teachers and students waste time hunting for
data instead of teaching and learning — and students suffer most, often
not knowing what is missing or how they are doing.

## What ConectaEdu does

ConectaEdu is an MCP (Model Context Protocol) server that connects the
system a school **already uses** to an AI assistant (Claude). Each person
asks in natural language and only sees what they are allowed to see:

- **Coordinators** — "how are the 3rd-year classes doing?", "which exams
  are scheduled this week?", "I need to correct a grade".
- **Teachers** — "which students are below average?", "what is still
  missing in my class?", "who was absent this week?".
- **Students** — "what is my math grade?", "when is the next exam?",
  "what do I still need to submit?".

The school (or its app) integrates the hub once, and each role gets this
access inside Claude.

## Privacy by design

- **The hub stores no student data.** Every query goes through the
  institution's system in real time; nothing is saved here.
- **Role-based access.** Students see only their own data. Teachers see
  the classes they teach. Grade corrections are for teachers and
  coordinators only — and are written to an audit log.
- **Built with Brazil's LGPD (data-protection law) in mind.** Data
  minimization, educational purpose, audited writes. See
  `docs/privacidade-lgpd.md` (in Portuguese).

## Quickstart (demo)

```bash
npm install
npm run build
npm test

CONECTA_EDU_ROLE=aluno npm start        # as a student
CONECTA_EDU_ROLE=professor npm start    # as a teacher
CONECTA_EDU_ROLE=coordenador npm start  # as a coordinator
```

See `examples/claude_desktop_config.json` for Claude Desktop setup.

## Roadmap

- **v0.1 (now)** — working MCP server, 6 tools, role gating with tests,
  mock provider, integration docs.
- **Next** — example REST provider, more tools (attendance, announcements),
  integration tests, and a real pilot school.
- **We are looking for** — contributors and schools/universities willing
  to pilot it. See `CONTRIBUTING.md`.

## License

MIT — see `LICENSE`.
