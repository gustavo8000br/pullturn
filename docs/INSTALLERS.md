**Clean install required:** this PullTurn release changes installer filenames, data directories, Compose project/volume names, persisted keys, and the GHCR image. Remove the old installation and install from scratch; old data and Twitch authorization are not migrated. The OAuth callback remains `https://localhost:<port>/callback`.

# Download and use the installer

[Português brasileiro](pt-BR/INSTALADORES.md) · [Back to README](../README.md)

The project provides one unified installer file per supported operating system. It offers **Start / Install**, **Update**, **Uninstall**, and **Stop** in one menu. You do not need to install Node.js/npm, clone the source repository, or build the app image: the installer pulls a prebuilt GHCR image matching its release identity. The `main` image is for CI/maintainer builds, not a user installation default.

The product is branded **PullTurn**. Installer filenames, data directories, the current GHCR path, and the GitHub Releases URL retain their existing identifiers for compatibility; the repository rename is pending as a separate owner operation.

## Download a release

Download the installer from the public [GitHub Releases page](https://github.com/gustavo8000br/pullturn/releases). Choose the release for the version you want, read its notes, and download the single file for your system:

- Windows: `pullturn-setup.bat`
- macOS: `pullturn-setup.command`
- Linux: `pullturn-setup.sh`

Each release description contains the user-facing changes from the matching version sections in `CHANGELOG-<stage>.md` and `docs/pt-BR/CHANGELOG-<stage>.md`. The tag and title use the complete version identity. Only the repository owner can manually run the release workflow from `main`; it derives the version tag from that commit, builds and launches one installer on each native OS runner, then creates the tag and publishes the three installers and bilingual notes (a prerelease for `alpha`/`beta`/`rc`). A normal branch push never creates a release.

**Release status:** the latest pre-release, [`v0.4.0-916b385-beta`](https://github.com/gustavo8000br/pullturn/releases/tag/v0.4.0-916b385-beta), was published on 2026-12-24 with the three installers. It does not include work merged after that release. The first one was `v0.3.0-0d0b595-beta` (2026-11-06). The v1.0.0 beta timing is not scheduled: it depends on the launch goal in `AGENTS.md` (at least 80% of the planned features tested and functional), and FND-9's full acceptance and native Windows acceptance are still pending. GitHub Actions artifacts are temporary engineering/QA builds, not the end-user download path.

**GHCR status:** the source repository and the image package are public; an anonymous pull verified on 2026-12-23 answered for `main` and for the release tag. If an anonymous pull fails, see the [installation guide](INSTALLATION.md).

## Open the installer

### Windows

1. Install and start Docker Desktop with Linux containers.
2. Open the downloaded `.bat` file by double-clicking it or from Command Prompt/PowerShell. It supports paths containing spaces.
3. Choose **Start / Install**, **Update**, **Uninstall**, or **Stop**. On first install, choose the product language and port; the defaults are pt-BR and `3000`.

If Windows blocks the file, verify it came from the project's GitHub Releases page before allowing it through the file security controls.

### macOS

1. Install and start Docker Desktop for Mac.
2. Open the downloaded `.command` file in Finder. If macOS blocks it, verify its source and allow it through **System Settings → Privacy & Security**. You can also open Terminal in the download folder and run:

   ```sh
   chmod +x pullturn-setup.command
   ./pullturn-setup.command
   ```

3. Choose **Start / Install**, **Update**, **Uninstall**, or **Stop** from the menu.

### Linux

1. Install Docker Engine and the Docker Compose v2 plugin.
2. Open a terminal in the folder where you downloaded the `.sh` file. If it is in `Downloads`, run:

   ```sh
   sh "$HOME/Downloads/pullturn-setup.sh"
   ```

   Replace the path if you saved it elsewhere. This works even when the download does not preserve executable permission. For later launches, use `chmod +x pullturn-setup.sh` once, then `./pullturn-setup.sh`.
3. Choose **Start / Install**, **Update**, **Uninstall**, or **Stop** from the menu.

## Data choices

| Menu choice | Result |
| --- | --- |
| **Start / Install** | Creates or starts the local app. Existing installations can keep or change language and port. When this installer's image is already on the computer, nothing is downloaded; with an installer of another version it shows both versions and asks first. |
| **Stop** | After a yes, stops the bot and the database. Nothing is erased, and they stay stopped after a computer restart until **Start / Install** (or **Update**) turns them on again. |
| **Update → Keep data** | Updates the app while preserving database/secrets volumes and settings. A stopped bot is turned on at the end. |
| **Update → Erase data and install cleanly** | Requires a typed confirmation, then removes this product's data and starts a clean setup. |
| **Uninstall → Keep data** | Removes this project's containers/networks, unused product images, and embedded Compose file; keeps volumes, settings, and local certificate. Images still used elsewhere remain. |
| **Uninstall → Erase all product data** | Requires a typed confirmation, then removes this project's containers/networks, unused images, volumes, settings, secrets, and local certificate. |

## Unattended commands

The installer accepts command-line actions for scripts and managed deployments. “Silent” means **no interactive questions**; it still prints localized progress, failures, and the panel URL, and does not open a browser. An unattended install defaults to pt-BR and port `3000` unless you pass `--locale` and `--port`. Updates keep data by default. Uninstall also keeps data by default. Erasing product data always requires both `--erase-data` and `--confirm-erase`; no generic `--yes` switch bypasses this safeguard.

```sh
# Linux
sh ./pullturn-setup.sh --silent install --locale pt-BR --port 3000
sh ./pullturn-setup.sh --silent update
sh ./pullturn-setup.sh --silent stop
sh ./pullturn-setup.sh --silent uninstall --keep-data
sh ./pullturn-setup.sh --silent uninstall --erase-data --confirm-erase

# macOS
./pullturn-setup.command --silent install --locale en --port 3000
./pullturn-setup.command --silent update

# Windows PowerShell or Command Prompt
.\pullturn-setup.bat --silent install --locale en --port 3000
.\pullturn-setup.bat --silent update
```

`--silent stop` asks nothing and exits `0` when the bot is stopped (or already was), `1` on failure, and `2` for invalid options; `--locale`, `--port`, and `--erase-data` are refused. Use `--silent install` to turn it back on with the saved port and language; an installer of another version prints the version notice and goes on.

For a clean update, use `--silent update --erase-data --confirm-erase`. The confirmation flags must be explicit; invalid or contradictory options exit before changing Docker resources. `--help` lists the supported syntax.

Uninstall removes this Compose project's containers and networks, plus product images that no remaining container uses. An image shared by another container is retained. **Keep data** verifies that project volumes remain; **Erase all product data** removes only project volumes after confirmation and verifies their removal. If cleanup cannot be verified, the installer reports an incomplete uninstall instead of success. A message that no managed installation was found means nothing was removed.

The installer does not remove Docker, WSL, virtualization, system packages, or other shared host dependencies. Remove those manually through their vendors if desired. Do not use `docker compose down -v` as a normal stop or update command; it deletes saved data.

For certificate trust, Twitch setup, and full requirements, see the [installation guide](INSTALLATION.md). For daily use, see the [user guide](USER_GUIDE-en_US.md).
