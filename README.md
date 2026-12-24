# Fix First

## Problem
Ops managers at companies with 20-150 listings miss urgent maintenance issues because reports are scattered across channels and unranked.

## What I built in 1 hour
One page that turns guest, cleaner, owner and review messages into one deduplicated list, ranked by guest impact and booking context. Each issue shows a reason, next step and original messages. Managers can assign or reorder.

- Live: https://fix-first-triage.vercel.app
- Repo: https://github.com/dvirkalandarov-oss/fix-first-triage

All data is made up. Nothing is saved after a refresh.

## How I used AI and where I checked it
- **Claude Code** challenged my framing, then wrote the code and ran the tests. I approved each step.
- **Claude Opus 5.6**, inside the app, extracts facts and merges duplicates. It never sets priority: fixed rules in `lib/rank.ts` do.
- **Checks:** code drops invented message IDs and shows messages the AI skipped. Unclear listings are flagged for a human.

## Tested with
- 15 sample messages, 8 listings. All 12 live runs of the ranked version matched an answer written beforehand.
- 15 rule tests, all passing.
- Tricks: a fake "gas leak" instruction and "URGENT!!!" on a weak hairdryer. Neither jumped the queue.

Not tested with real messages or ops managers.

## Next
- **Measure:** median time from first report to assignment for urgent issues, and how often managers override the ranking, at 14 and 60 days.
- **Next feature:** saved assignments that notify the assignee.
