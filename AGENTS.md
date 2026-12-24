# Robot-Library

Instructions for any AI coding agent working in this repo. `CLAUDE.md` only imports this file, so
make changes here.

FRC Team 9410's robot library has three parts:

- **PowerLib:** the Java library (`frc.powerlib`) and starter robot code (`frc.robot`).
- **Power Tool:** the desktop app for configuring, tuning, building autos and viewing logs
  (Electron, React 19, MUI 9). Some older code calls it the "PowerLib Dashboard".
- **Release ZIPs:** what teams extract into a WPILib 2026 project to get both.

Everything targets WPILib 2026 (`edu.wpi.first`). Don't move anything to 2027 unless asked.

## How the parts connect

- **Saving config:** Power Tool edits the robot project's Java source directly. There is no JSON
  config or "Update Code" step anymore. The code is in `powerlib-dashboard/electron/java-config/`.
- **Live data:** the robot publishes one JSON frame at `/PowerLib/Data` every 100 ms. The format is
  in `tests/TELEMETRY-CONTRACT.md`. The robot and Power Tool sides have to change together.
- **Live tuning:** Power Tool sets `/PowerLib/Tuning/RequestedEnabled`, and the robot answers on
  `/PowerLib/Tuning/Enabled`. Edits only count while `Enabled` is true, and they're lost on restart
  unless saved to Java. The robot side is in the starter `PowerDashboard.java`, not in PowerLib.

## Where things are

| Path | What's in it |
|---|---|
| `templates/powerlib/` | PowerLib source. A new release overwrites it in robot projects |
| `templates/replacements/` | Starter robot code. Teams edit their copy, so changes here don't reach existing robots on their own |
| `templates/vendordeps/` | Exactly five pinned vendor files, or the ZIP build fails |
| `powerlib-dashboard/electron/` | Main process: files, Java edits, Gradle, logs. `preload.cts` exposes it as `window.powerlib` |
| `powerlib-dashboard/src/features/` | Power Tool's screens, one folder per feature |
| `powerlib-dashboard/src/networktables/` | The robot connection |
| `powerlib-dashboard/scripts/` | Power Tool checks and a fake robot for log downloads |
| `distribution/` | Files the release ZIP adds to a robot project |
| `tests/`, `docs/` | Java and release checks (see `tests/README.md`), and user guides |

## Robot code rules

- **Don't block the 20 ms loop.** Motor config writes block, so live changes go through
  `ConfigurationQueue`. Only call `getConfigurator().apply()` directly at startup.
- **Shared data is single-threaded.** `setSubsystemData` and tunable variables throw if they're used
  from another thread, including notifiers.
- **Mechanism units are rotations** and rotations per second, after gear ratios. The `units` setting
  is only a label and converts nothing.
- **Field positions are always blue-origin,** in meters. `withAlliance` picks which autos show up. It
  doesn't mirror them.
- **State handler order is priority,** and `IDLE` stays last. Each owner's state request lasts until
  that owner clears it, even across auto and teleop, so clear it in `finallyDo`.
- **Mechanisms use the `canivore` CAN bus.**
- **Renaming a telemetry key can break the Logs tab,** which finds mechanisms by key name.
- **Keep every `// POWERLIB ...` marker comment.** Power Tool uses them to find what it can edit.
  Never hand-edit `GeneratedAutos.java` or `GeneratedTunableConstants.java`.
- **Style:** short `//` comments only where they help, and plain field names instead of `m_`.
  `Swerve.java` has `m_` names because it came from CTRE's generator.

## Power Tool rules

- **The UI can't touch files or run programs.** Add a handler in `electron/main.ts`, expose it in
  `electron/preload.cts`, and add its type in `src/types/electron.d.ts`.
- **Read robot data with `useTopics`** or `useNetworkTables`. They only hold the latest value, not history.
- **Java edits go through `java-config/`.** It changes only the values that were edited, and refuses to
  save if the file changed since it was loaded. Don't write robot Java any other way.
- **There's no chart library.** Graphs are plain SVG.

### React and TypeScript (required)

- **One component per file.** The file name matches the component, with a named export and a
  `<Component>Props` type. Small private components (rows, cells) and hooks get their own files too.
- **Composition.** `<Feature>Panel.tsx` holds the state and puts small, single-job components
  together. Wrappers take `children`; use slots, not mode flags. Data logic goes in pure
  `<feature>Model.ts` or `<feature>Utils.ts` functions, which is what the checks test.
- **Reusability.** Search for an existing component before writing one. Anything used by two or more
  features goes in `src/components/` and gets its data through props. Never copy-paste JSX.
- **Size.** Over about 150 lines, a component file is probably doing too much. Over 250, split it.

Some older files don't follow these rules yet. If you're asked to change one, say so and offer to
split it. Don't make it bigger.

## Commands

From `powerlib-dashboard/`, on Windows or Mac:

```bash
npm ci
npm run dev
npm run build                              # type-check and build
npm run check:<name>                       # names are in package.json
npx electron scripts/<name>-check.cjs      # desktop UI checks, after a build
```

Power Tool looks for a robot project starting from the folder it's launched in, so `npm run dev` here
shows no robot. To use a real one, run `npm run build`, then from the robot project's folder run
`npx --prefix <path to powerlib-dashboard> electron <path to powerlib-dashboard>`.

The `.ps1` scripts only work on Windows for now. They need PowerShell 7, the WPILib 2026 JDK and
cached vendor dependencies.

## Which checks to run

| If you changed | Run |
|---|---|
| Any Power Tool TypeScript | `npm run build`, plus that feature's `check:<name>` and UI check |
| `electron/java-config/` | `node scripts/java-config-check.mjs`, `tests/source-config-checks.ps1`, `tests/app-generation-check.ps1` |
| The Autos tab | `npm run check:autos` (needs `tests/generated-robot-check.ps1` run first) |
| PowerLib Java | `tests/run-library-checks.ps1`, then `tests/generated-robot-check.ps1` |
| Starter robot code | `tests/generated-robot-check.ps1`, plus `tests/state-machine-check.ps1` for state changes |
| Telemetry names or format | `tests/run-library-checks.ps1`, then `check:telemetry`, `check:dashboard` and `check:logs` |
| Characterization | `tests/characterization-check.ps1`, `node scripts/characterization-check.mjs` |
| Release scripts, vendor files or skills | `release.ps1`, then `python tests/project-zip-check.py` |

If you can't run a check on this computer, say which one you skipped. The checks don't prove that
anything works on a real robot, so say when a change still needs testing on one.

## Skills

Skills are step-by-step instructions for specific jobs. If your task matches one, read its `SKILL.md`
first and follow it, even if your tool didn't list it for you. Add a row here when you add a skill.

| Skill | Use it when |
|---|---|
| `.agents/skills/powerlib-sim/SKILL.md` | Setting up or changing MapleSim simulation in a robot project |

The release ZIP copies `.agents/` into robot projects. They get their own `AGENTS.md`, from
`distribution/project-overlay/`, so add new skills to the table there too.

## Git and pull requests

- Never commit to `main` directly or merge a PR. The lead reviews and merges.
- Only change dependencies (`package.json`, `package-lock.json`, `templates/vendordeps/`) when asked.
- Update the guide in `docs/` when you change something users see.

**Planned, not in use yet:** every change starts from a GitHub issue, on a branch off `main` named
`feature/<issue-number>-<short-name>`, with one PR per branch and `Closes #<issue-number>` in its
description. Don't flag missing issues or branch names for now.
