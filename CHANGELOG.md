# Change Log

All notable changes to the "branch-reviewer" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [0.0.4]

- The autostash question no longer disables the review's buttons while
  it waits. A question that hid itself in the notification center
  previously left Resume and every other action unusable; asking again
  now works, and late answers to superseded questions are ignored.

## [0.0.3]

- Editors compare files the reviewed commit changed against its parent
  through VS Code's quick diff, so gutter marks open a peek of the
  change with revert and navigation actions, and stay current while
  editing.
- Files Changed uses git's decoration colors like the Explorer, which
  fixes labels and badges that rendered uncolored, and marks folders
  that hold changes with a dot.
- Diffs opened while a commit is paused for editing no longer show
  stale contents after HEAD moves.

## [0.0.2]

- Approving an unsigned commit signs it first, replaying the rest of the
  branch onto the signed commit before the base is fast-forwarded.
- Changed files and folders use clearly green (added) and yellow
  (modified) label colors in every theme.

## [0.0.1]

- Initial release: commit-by-commit branch review with approve, reword,
  edit, quit and abort, a Files Changed explorer with change colors and
  filtering, gutter change marks, conflict handling, autostash, outside
  change detection, status bar progress and logging.
