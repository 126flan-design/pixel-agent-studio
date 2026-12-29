---
name: style-driven-production
description: Dựng video TikTok mới bằng Remotion từ style.json và tài nguyên người dùng, tự render preview, đối chiếu sai lệch với video mẫu và tinh chỉnh trước khi xuất bản cuối.
---

# Skill: Dựng Video Theo Phong Cách Đã Phân Tích & Kiểm Định Preview

## Đầu vào cần có
- `styles/<slug>/style.json` và `styles/<slug>/SKILL.md` (từ `reverse-engineer-style`).
- Tài nguyên người dùng đặt trong `public/` (`audio/`, `footage/`, `images/`, `screen-recordings/`, `music/`, `sfx/`, `brand-assets/`) — **chỉ đọc, không xóa/ghi đè**.
- Phụ đề đồng bộ từng từ `out/captions/<name>/tiktok-cues.json` (từ `transcribe-vietnamese`).

## Quy trình 5 bước khép kín
1. **Dựng Composition bằng Remotion:**
   - Dùng template [`StyleDrivenVideo`](../../remotion/templates/StyleDrivenVideo.tsx) hoặc tạo scene chuyên biệt trong `remotion/compositions/` kế thừa `remotionPreset` từ `style.json`.
   - Khóa `durationInFrames` tự động khớp thời lượng voiceover thực tế.
   - Bật audio ducking tự động (`calculateAudioDuckingVolume`) khi có nhạc nền.
   - Dùng `WordSyncedCaptions` (`Montserrat`, tối đa 2 dòng, `overflow: visible`, vùng an toàn TikTok).
2. **Kiểm tra mã nguồn trước khi render:**
   ```bash
   npm run lint
   ```
3. **Render bản preview:**
   ```bash
   npx remotion render <CompositionId> out/previews/<ten>-preview.mp4
   ```
4. **So sánh tự động với video mẫu & kiểm tra từng cảnh:**
   ```bash
   node scripts/compare-preview.mjs \
     --style styles/<slug>/style.json \
     --preview out/previews/<ten>-preview.mp4
   ```
   - Đọc `comparison-report.md` và mở xem `comparison_hook.jpg` + các frame cảnh đại diện.
   - Nếu có hạng mục `FIX` (sai lệch nhịp cắt > 25%, màu/độ sáng lệch mạnh, mất dấu tiếng Việt, che mặt/safe zone, audio chưa ducking) -> chỉnh sửa và chạy lại bước 3–4.
5. **Render bản hoàn chỉnh (chỉ khi QA đã PASS):**
   ```bash
   npx remotion render <CompositionId> out/final/<ten>-final.mp4 --codec=h264 --pixel-format=yuv420p --crf=18
   ```
