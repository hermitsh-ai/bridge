# Help

[Back to the README](../README.md)

## If something goes wrong

- **Claude says the board can't run here.** The session is missing the claude.ai artifacts connector, or Claude can't
  write files there. Connect the connector, or use a session that has both. Claude gives you the board as text in the
  meantime.
- **The page says "The board couldn't load".** You are looking at a copy that isn't the claude.ai artifact, or you
  aren't signed in to the account that owns it. Open the claude.ai link Claude gave you.
- **The page says the board is empty.** The page was published but its lines weren't written. Tell Claude: "fill the
  board".
- **You sent replies and nothing happened.** The ring may not have reached Claude. Say "check the board" in its chat.
- **A line is out of date.** Tell Claude what changed. It reads the real source again and corrects the line.

## Adding the connector by hand

In Claude, open Settings, then Connectors, add a custom connector and paste `https://bridge.hermitsh.ai/mcp`. It
needs no sign-in. To try the card first, open https://bridge.hermitsh.ai/preview.

## Support

- **Questions and problems:** open an issue at https://github.com/hermitsh-ai/bridge/issues.
- **Security reports:** use "Report a vulnerability" on the repository's
  [Security tab](https://github.com/hermitsh-ai/bridge/security), which reaches the maintainers privately.
  Please don't put the details of a vulnerability in a public issue.

## More from hermitsh

[Answers Are In](https://answers.hermitsh.ai), a tap-to-answer survey for the moment Claude needs
several decisions from you. And at [hermitsh.ai](https://hermitsh.ai): Mese, Quest and SHrimp, apps for humans and AI.

## Terms and licence

The terms of use for hermitsh's apps, Bridge included: https://hermitsh.ai/terms. Privacy: https://bridge.hermitsh.ai/privacy.

MIT, copyright (c) 2026 Woods LLC. See [LICENSE](../LICENSE).

An independent app. Not made or endorsed by Anthropic. Claude is Anthropic's.
