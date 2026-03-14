# Test fixtures

- **minimal.json** — Minimal Spine 3.8 skeleton (one bone, one slot). Used for parse/inspect/list/validate tests.
- **minimal.atlas** — Minimal atlas (one page, one region). Used for atlas inspect and optional `--atlas` for skeleton.

## .skel binary fixture

There is no `minimal.skel` in this repo. The Spine binary format is proprietary and non-trivial to hand-craft (varints, string table, ordered sections). **.skel testing is manual until we have a sample** exported from Spine Editor (Export → Binary). To add automated .skel tests later:

1. Export a minimal skeleton as binary from Spine (e.g. same structure as minimal.json).
2. Save it as `test/fixtures/minimal.skel`.
3. Add tests that call `loadAndParse("test/fixtures/minimal.skel")` and assert skeleton DTO shape.
