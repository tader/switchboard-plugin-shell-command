---
title: Shell commands
services: [shell-command]
---

# Shell commands

Each connection runs one command. A caller can invoke it repeatedly. Paths, headers, query strings and request bodies are never inserted into the command.

**The command has the full privileges of the Switchboard server account.** It can reach files, credentials, networks and mounted volumes. Approve only reviewed commands and trusted executables. Use absolute paths and protect every executable and input file against replacement. A process started independently may continue after revocation.

## Administrator

1. Install the plugin on the computer where the command should run. Review its fixed command permission.
2. Agree on the exact text with the local connection owner. For a harmless first test on Unix use `printf hello`. Calculate the lowercase SHA-256 digest of the UTF-8 bytes with no additional newline. For this example run `printf %s 'printf hello' | shasum -a 256`. Keep credentials out of commands and shell history.
3. Add a record to the `commands` array in `isolated-private/plugin-resources.json` inside the data directory. Keep other resource entries intact. Replace the user and digest placeholders. Restrict write access to the administrator.

```json
{
  "commands": [{
    "plugin": "shell-command",
    "source": "tader/switchboard-plugin-shell-command/plugins/shell-command",
    "name": "command",
    "repository": "tader/switchboard-plugin-shell-command",
    "user": "LOCAL_USER_ID",
    "sha256": "REVIEWED_DIGEST",
    "allowUnrestrictedProcess": true
  }]
}
```

## Connection owner

Create a **Shell command** connection with the exact approved text. Test it using a harmless command before sharing access with anyone else. Switchboard encrypts the command. The plugin cannot read it or the output. Each call checks the host policy. A different command requires a new connection.

The host uses `/bin/sh` on Unix and `cmd.exe` on Windows with a small environment. A call has 30 seconds and 1 MiB of combined output. Success returns standard output and status 200. A nonzero exit returns standard output and error with status 500. Check `X-Shell-Exit-Code` for the exit code. Avoid returning secrets. Output can be visible to authorized callers and in activity previews.

## Existing connections

Back up the instance data and key first. Keep the existing connection. An administrator can migrate eligible connections using the offline host migration tool after approving each command. Previously disabled commands require a new explicit setup. Removing a policy entry blocks further calls and interrupts the active command.
