# Contributing to Pixel Agent Studio

Thank you for helping improve **Pixel Agent Studio**!

## How to Contribute
1. Fork this repository and create a branch (`feat/my-feature` or `fix/my-fix`).
2. Keep changes focused and cross-platform (Linux, macOS, Windows/WSL2 where applicable).
3. Never commit API keys, `.env`, `*.sqlite*`, `node_modules`, Whisper model binaries, or personal/client media.
4. Run all local checks before opening a PR:
   ```bash
   python3 -m unittest discover -s pixel-office/tests -v
   node studio/tools/validate-studio.mjs --json
   node studio/tools/secret-scan.mjs --json
   node --test studio/tests/studio.test.mjs
   npm run lint
   ```
5. Open a Pull Request using the PR template and note which platforms you tested vs did not test.

## License
By submitting a contribution, you agree that your original code is licensed under the repository's MIT License. Third-party assets must be clearly attributed in `THIRD_PARTY_NOTICES.md`.
