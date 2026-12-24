# PowerLib starter project

1. Create a clean **WPILib 2026 Java Command Robot** project with your own project name and team number.
2. Extract this ZIP's **contents** into that project root, beside `build.gradle` and `gradlew.bat`. Merge folders and replace the stock `RobotContainer.java` and `.gitignore` when prompted. This archive is for a new project; use version control before applying it to an existing robot.
3. Double-click **Power Tool.cmd**. Power Tool is already built and includes Electron. Node, npm and an install script are not needed on this computer.
4. Open **File → Settings** to configure the robot. Use **File → Build Robot**, **Build and Deploy**, **Sim with DS**, or **Sim without DS**. Sim with DS assumes FRC Driver Station is already running.

For characterization, open **Logs → Characterize Robot** and choose **Restart as administrator** if prompted. You can also run `"Power Tool.cmd" -Administrator` from Command Prompt. For hardware and **Sim with DS**, use FRC Driver Station on the same computer and start disabled in Test mode.

The project keeps its original Gradle wrapper, `build.gradle`, WPILib preferences, team number, `Main.java` and `Robot.java`. WPILib and its Java tools are still required. The first robot build may download the vendor libraries referenced by the included dependency files.

The included `.gitignore` excludes all of `power-tool/app/`, including Electron, application archives and resources. Robot source, `vendordeps/` and auto definitions in `power-tool/generated/` can be committed normally. Each developer gets the prebuilt app by extracting the same ZIP. Git also ignores local build output and simulator settings.

Log Viewer asks you to pick a logs folder the first time you open a log. You can use the project's `logs/` folder. The ZIP includes `logs/README.md`, which Git can track. Git ignores the recordings in this folder and common robot log formats elsewhere in the project.

The ZIP also includes `integrations/mapping.json` and `integrations/wpilib.json` for **File → Settings → Integrations**. Git can track both JSON files and ignores the other contents of `integrations/`.

`AGENTS.md` gives AI coding agents instructions for this project and points them to the skills in `.agents/skills/`. `CLAUDE.md` lets Claude Code read the same file. Commit all of them, and add your team's own instructions to `AGENTS.md`.

Save in Auto Builder writes Java explicitly. Rebuild/restart simulation or deploy after saving changes. Simulation console output is in `build/power-tool/simulation.log`.

To update Power Tool later, close it and extract `Power-Tool-Windows-x64.zip` from GitHub Releases into this project root, replacing the bundled app and launcher files.

This archive contains the generic starter configuration, not a configured competition robot. Set your drivetrain dimensions, CAN IDs and other hardware settings before deploying. Bundled vendor versions are recorded in `power-tool/release.txt`.
