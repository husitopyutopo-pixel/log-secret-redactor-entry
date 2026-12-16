# log-secret-redactor-entry

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/husitopyutopo-pixel/log-secret-redactor-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/husitopyutopo-pixel/log-secret-redactor-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Masks API keys, email addresses and 16-digit card numbers in a log file, in that exact order, leaving every other byte untouched. The three passes stay separate because order is load-bearing: a key inside an email must be masked before the email pass sees it, and a card glued to an email's tail only becomes visible once the email is gone.

The file is read and written as latin1, one character per byte. Everything the patterns can match is ASCII and every byte of a multi-byte UTF-8 character is 0x80 or above, so no match can start, end or reach inside one, and untouched bytes (CR LF endings, emoji, a missing final newline) round-trip exactly. Skipping the UTF-8 decode/encode also keeps the string one-byte for the regex engine, which measured faster on the 1.8 MB practice log. The entrypoint is plain JavaScript with a CommonJS `require`, so Node pays no module-type reparse or type-stripping cost on a timed run.

## Run it

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

Reads the single `<id>.in` file in the input directory and writes the sanitized log to `<id>.out` in the output directory.

---

<sub>Entered on [make.fun](https://make.fun/?ref=md2fpvc6&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
