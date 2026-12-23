# Help

[Back to the README](../README.md)

## If something goes wrong

- **Claude says the board can't run here.** The session is missing the tools that make a claude.ai page, or Claude can't
  write files there. Use the Code tab of Claude's desktop app, which has both. Claude gives you the board as text in the
  meantime.
- **The page says "The board couldn't load".** You are looking at a copy that isn't the claude.ai artifact, or you
  aren't signed in to the account that owns it. Open the claude.ai link Claude gave you.
- **The page says the board is empty.** The page was published but its lines weren't written. Tell Claude: "fill the
  board".
- **You sent replies and nothing happened.** The ring may not have reached Claude. Say "check the board" in its chat.
- **A line is out of date.** Tell Claude what changed. It reads the real source again and corrects the line.

## Adding the connector by hand

The connector's address is `https://bridge.hermitsh.ai/mcp`. It needs no sign-in.

**Add it in Claude.** In a browser, open [Claude's connectors page](https://claude.ai/customize/connectors). In the
Claude desktop app, choose Customize, then Connectors. Choose Add, then Add custom connector. Paste the address, give it
any name, and confirm.

On a free Claude plan you can add one custom connector. On a Team or Enterprise plan, an owner adds it for the
organization, then each person connects it. An owner also removes it.

**Not in the phone app yet?** Sign out of the app and in again.

To try the card first, open https://bridge.hermitsh.ai/preview. Everything else about adding it is at
https://bridge.hermitsh.ai/help.

## Removing the connector

To remove it, open [your connectors](https://claude.ai/customize/connectors/yours) in Claude and choose Bridge, or the
name you gave it. Open its three-dot menu, choose Remove, and confirm.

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
