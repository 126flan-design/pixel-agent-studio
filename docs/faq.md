# Frequently Asked Questions (FAQ)

**Q: Is Pixel Agent Studio completely free?**
A: The source code authored by the creator is open-source under the MIT License, and Pixel Office Demo Mode needs zero paid services. However, running the 8 AI agents requires your own Antigravity/AI provider quota, and commercial companies with >3 employees require a Remotion Company License (see `THIRD_PARTY_NOTICES.md`).

**Q: Do I need a GPU or API key to try Pixel Office?**
A: No. Quick Demo runs on Python 3.9+ standard library only (`--mode demo`), CPU-only, with no API keys or npm installs.

**Q: Why are there 27 skill packages instead of 37?**
A: During consolidation into cohesive domain suites, skills were organized into 8 core bundles containing **82 sub-skills**, plus **16 `studio-*` command skills** and **3 legacy media skills** = **27 skill packages**.

**Q: Does Live Mode invent events if no agents are running?**
A: Never. Live Mode reads strictly from `pixel-office/backend/events.sqlite` and displays `No events reported yet.` when empty.

**Q: Will Pixel Agent Studio auto-post videos to TikTok or push to GitHub?**
A: No. Both `allowAutoSocialPost` and `allowAutoGitPush` are hardcoded `false`.
