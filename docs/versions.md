# Versions

The app uses [semantic versioning](https://semver.org). The whole repo has one version for now. The iPhone app gets its own when there is one.

Pull request titles decide the next number:

| Title starts with | What changes | Example |
| --- | --- | --- |
| `fix:` | The last number | 0.3.1 to 0.3.2 |
| `feat:` | The middle number | 0.3.2 to 0.4.0 |
| `feat!:` | The first number, once it's past 1.0.0 | 1.4.0 to 2.0.0 |
| `chore:`, `docs:`, `test:`, `refactor:` | Nothing | |

release-please keeps one release pull request open and adds to it each time something's merged. The number only changes when I merge that one, so a few small pull requests can go out as one version. Pull requests are squashed when they're merged, so the title is what it reads.

The first version is 0.1.0. Set release-please up so that's where it starts, and so a `feat!:` before 1.0.0 moves the middle number, not the first.

The MVP stays at 0.x. **1.0.0 is the first version with the proper design.** After that, a big change is one where people have to do something, or something they relied on is gone.

`CHANGELOG.md` is made from the pull requests, so don't edit it by hand. This page is for people. Add an entry each time the middle or first number changes, with a picture of the app at 390 px wide in `docs/versions/`.

## 0.1.0

What's new:

Picture:

What I learnt using it:
