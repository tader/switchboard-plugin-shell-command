# Shell command

Run a fixed shell command through a connection on any Switchboard instance.

Maintained independently from [Switchboard](https://github.com/tader/switchboard).

## Installation

Open **Plugins → Community** in Switchboard and install **Shell command**. Alternatively use **Install from GitHub** with repository `tader/switchboard-plugin-shell-command` and path `plugins/shell-command`. Review the dependency preview and apply it.

Use a Switchboard version that supports isolated fixed commands. Follow the [setup guide](plugins/shell-command/docs/setup.md) to approve each command for its owner. No peer is required.

## Existing installations

Keep the data directory, secret key and connections. Follow Switchboard’s offline migration procedure. For each independently reviewed transition, set `fixedCommand.method` and `fixedCommand.field` to `command`, `enabledBy` to `enabled`, `digest` to the new package digest and `sha256` to the exact approved command digest. Never include the command text in a review file.

## Development

Use Node.js 24 or newer. Run `npm ci` and `npm run check`. The plugin describes its service. Switchboard validates the owner's policy, stores the encrypted command and runs it without invoking a plugin handler.

## Releases

Release-please opens version and changelog pull requests from Conventional Commits. Merge the release PR to publish its tag and GitHub release. Plugin manifests are updated with their package versions. Family repositories maintain an independent version for each plugin.
