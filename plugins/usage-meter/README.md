# usage-meter

A Claude Code interface mod that draws a band above the prompt with three stacked rows:

```
ctx  ████████░░░░░░░░░░░░   42%  84k/200k
5h   ████░░░░░░░░░░░░░░░░   23%  resets in 2h 14m [16:45]
7d   ████████░░░░░░░░░░░░   41%  resets in 3d 5h [Fri 09:00]
```

- **ctx**: tokens in the live context window against the model's window.
- **5h / 7d**: rate-limit windows with percent used, a countdown to reset and the local reset time. Only shown on a subscription account, and only after the first response reports them.
- Rows turn red at 90% or more. The countdown refreshes every 30 seconds; the figures update after each turn.

Install it from the marketplace in this repository; see the top-level README.
