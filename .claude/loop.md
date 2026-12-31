Follow the standing rules in CLAUDE.md. Reread that file if you can't see them.

1. Run `node --env-file=.env.local scripts/agent-messages.mjs check`.
2. If any messages are open, take the first one that isn't waiting for Bhaskar. Fix it,
   verify it on the live site, reply to Gundya and close it. Then check again and take the
   next one.
3. If you started a fix earlier and didn't finish it, finish that first.
4. If nothing can be worked on, say so in one line with the open count and what is waiting
   for Bhaskar, then end. The loop will wake you again.
