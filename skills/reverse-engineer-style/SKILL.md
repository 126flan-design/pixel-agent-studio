---
name: reverse-engineer-style
description: Phân tích cục bộ video mẫu (shot detection, nhịp cắt, camera movement, transition, typography/phụ đề, âm thanh/SFX, color grading, bố cục) và lưu thành style.json + SKILL.md tái sử dụng.
---

# Skill: Reverse-Engineer Phong Cách Video Mẫu (100% Offline)

Được xây dựng lại sạch cho hệ sinh thái Remotion + Pillow + Whisper.cpp CPU dựa trên phương pháp đo đạc & kiểm tra contact sheet của `kevinbadi/open-edits` (MIT License) — không dùng `install.sh`, không dùng OpenCV/yt-dlp, không gửi video ra ngoài.

## Lệnh thực thi chuẩn
```bash
python3 scripts/analyze-reference.py \
  --file <duong-dan-video-mau.mp4> \
  --slug <ten-phong-cach-kebab-case> \
  --title "<Tên Phong Cách>" \
  [--sample-fps 5] [--cut-threshold 22] [--transcribe] [--lang vi]
```

## 8 nhóm thông số được đo tự động
1. **Shot detection & thời lượng từng cảnh:** danh sách cắt cảnh, median/mean/p10/p90, cuts/phút, `% < 1s`, `% > 3s`.
2. **Nhịp dựng & visual events:** phát hiện thay đổi phần tử bên trong cảnh (`visualEventsPerMin`, `eventGapMedianSec`), độ dài đoạn tĩnh tối đa.
3. **Zoom, pan, camera movement:** phân loại theo từng cảnh (`static`, `subtle-drift`, `zoom-in`, `zoom-out`, `pan-left`, `pan-right`, `tilt-up`, `tilt-down`).
4. **Transition & motion graphics:** phân loại chuyển cảnh (`hard-cut`, `crossfade-dissolve`, `fade-to-black`, `flash-or-fade-white`, `slide-or-wipe`) và tỷ lệ motion graphics nhiều lớp.
5. **Font, màu chữ, vị trí & animation phụ đề:** đo vùng caption TikTok (`y: 58%..82%`), nhịp đổi phụ đề/phút, mapping font tiếng Việt an toàn (`Be Vietnam Pro` + `Montserrat`).
6. **Sound effects & nhịp âm thanh:** RMS dBFS, dynamic range, số khoảng lặng `> 0.35s`, điểm nổ SFX/beat transient & tỷ lệ khớp với điểm cắt cảnh (`cutToAudioTransientSyncPct`).
7. **Color grading:** 8 màu chủ đạo, độ sáng, tương phản, bão hòa, nhiệt độ màu, split-tone shadows/midtones/highlights và `remotionCssFilter`.
8. **Bố cục & sắp xếp hình ảnh:** ma trận năng lượng chi tiết 3×3 (`gridDetail3x3`), phân loại layout và kiểm tra vùng an toàn TikTok.

## Bước kiểm tra thị giác bắt buộc (không bỏ qua)
Sau khi script xuất kết quả vào `styles/<slug>/`:
1. Mở xem 3 ảnh contact sheet bằng công cụ xem ảnh:
   - `styles/<slug>/frames/hook.jpg` (3 giây đầu)
   - `styles/<slug>/frames/shots_00.jpg` (khung giữa mỗi cảnh)
   - `styles/<slug>/frames/dense_open.jpg` (nhịp mở đầu 2 fps)
2. Cập nhật nhận xét thực tế về kiểu chữ, animation phụ đề và bố cục vào `styles/<slug>/style.json` (`typographyAndCaptions.visualInspectionNotes`) và `styles/<slug>/SKILL.md`.
3. **Tuyệt đối không sao chép tài nguyên bản quyền của video mẫu** (footage, nhạc, logo, giao diện app).
