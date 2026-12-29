# Quy Trình Trích Xuất & Áp Dụng Phong Cách Từ Video Mẫu (Open Edits 9 Bước)

Chuyển thể offline từ phương pháp `reverse-engineer` của **`kevinbadi/open-edits` (MIT License)** — không chạy `install.sh`, không tự cập nhật `yt-dlp`, không dùng font chỉ có trên macOS, không dùng Whisper chỉ hỗ trợ tiếng Anh.

## 9 Bước Chuẩn
1. **Video mẫu (`input/references/<video>.mp4`)**: Đọc-chỉ, tuyệt đối không tải lên dịch vụ bên ngoài.
2. **Phân tích (`analyze-style.mjs`)**: Kiểm tra cache SHA256, chạy `scripts/analyze-reference.py` cục bộ.
3. **Trích xuất thông số (`reference-analysis.json`)**: Gắn nhãn trung thực `measured` / `estimated` / `manual_review_required` cho toàn bộ 14 đặc điểm của `film-director`.
4. **Tạo `style.json`**: Chuẩn hóa preset Remotion (`targetShotDurationSec`, `defaultTransition`, `primaryColor`, `cssColorFilter`, `cameraDriftIntensity`).
5. **Tạo hướng dẫn phong cách (`SKILL.md`)**: Tóm tắt nhịp dựng, màu sắc, bố cục và kiểm tra contact sheet (`hook.jpg`, `shots_00.jpg`, `dense_open.jpg`).
6. **Áp dụng lên footage mới**: Dùng `StyleDrivenVideo` + `remotion/templates/brandPresets.ts` mà **không sao chép footage, nhạc hoặc logo có bản quyền**.
7. **Render preview (`scale=0.5`)**: Qua `render-manager.mjs --mode preview` (tuyệt đối không ghi đè `out/previews/demo.mp4`).
8. **So sánh với video mẫu**: Chạy `node scripts/compare-preview.mjs --style <style.json> --preview <preview.mp4>` và mở xem `comparison_hook.jpg`.
9. **Tinh chỉnh & lưu preset độc lập**: Sửa sai lệch nhịp cắt / độ sáng / safe zone trước khi render Full HD `1080×1920`. Khi lưu preset qua `--save-preset`, luôn bảo vệ `styles/sample-style/`.
