# Final Delivery Report — Báo Cáo Bàn Giao Sản Phẩm Cuối (Phase 8)

- **Project ID:** `{{project_id}}`
- **Tên dự án:** `{{project_title}}`
- **Thương hiệu / Kênh (`brand_id`):** `{{brand_id}}`
- **Ngày bàn giao (UTC):** `{{delivered_at}}`
- **Người tổng hợp:** `executive-producer` (Agent 01)
- **Kết quả kiểm duyệt độc lập (`quality-controller`):** `{{qa_verdict}}` — **Tổng điểm:** `{{qa_total_score}} / 100` (`{{threshold_band}}`, Blocking Defects: `{{blocking_defects_count}}`)
- **Chính sách đăng tải:** **KHÔNG TỰ ĐỘNG ĐĂNG LÊN TIKTOK (`auto_post_to_tiktok: false`)** — Người dùng chủ động kiểm tra và tự đăng thủ công.

---

## 1. Danh Mục 10 Hạng Mục Bàn Giao Bắt Buộc (Phase 8 — §XII)

| # | Hạng mục bàn giao | Đường dẫn chính xác | Trạng thái | Ghi chú xác minh |
| ---: | --- | --- | --- | --- |
| 1 | **Video MP4 hoàn chỉnh** *(nếu đủ điều kiện QA)* | `projects/{{project_id}}/final/final.mp4` | `{{item_1_status}}` | `{{ffprobe_summary}}` (1080×1920, 30fps, H.264 `yuv420p`) |
| 2 | **File phụ đề** (`.srt` / `.json`) | `projects/{{project_id}}/final/captions.srt` | `{{item_2_status}}` | `{{captions_status_note}}` |
| 3 | **Kịch bản cuối (9 cột)** | `projects/{{project_id}}/scripts/script-final.md` | `{{item_3_status}}` | Đã chốt khớp thời lượng và brand brief |
| 4 | **Timeline & EDL** | `projects/{{project_id}}/timeline/timeline.json` | `{{item_4_status}}` | Khớp cấu trúc frame/scene thực tế |
| 5 | **Source project Remotion** | `{{remotion_composition_path}}` | `{{item_5_status}}` | Có thể tái sử dụng, không ghi đè baseline |
| 6 | **Thumbnail đề xuất** | `projects/{{project_id}}/final/publishing-suggestions.md` | `{{item_6_status}}` | Kèm khung hình gợi ý & tiêu đề ngắn |
| 7 | **Caption TikTok** | `projects/{{project_id}}/final/publishing-suggestions.md` | `{{item_7_status}}` | Soạn sẵn để người dùng tự sao chép đăng |
| 8 | **Hashtag TikTok** | `projects/{{project_id}}/final/publishing-suggestions.md` | `{{item_8_status}}` | Phân nhóm theo chủ đề, không spam |
| 9 | **Báo cáo kiểm duyệt độc lập** | `projects/{{project_id}}/reviews/qa-report.md` | `{{item_9_status}}` | Kèm `quality-score.json`, `technical-verification.json`, `final-approval.json` |
| 10 | **Danh sách vấn đề chưa giải quyết** *(nếu có)* | Xem Mục 3 bên dưới | `{{item_10_status}}` | Trung thực 100%, không che giấu hạn chế |

---

## 2. Xác Minh Kỹ Thuật & Bảo Toàn Tài Nguyên Nền

- **FFprobe Verification (`final.mp4`):**
  - Độ phân giải: `{{width}}x{{height}}` (`{{aspect_ratio}}`)
  - FPS: `{{fps}}` | Thời lượng: `{{duration_sec}}s`
  - Video Codec / Pixel Format: `{{video_codec}}` / `{{pix_fmt}}`
  - Audio Codec / Loudness: `{{audio_codec}}` / `{{lufs_measured}} LUFS` (True Peak: `{{true_peak_dbtp}} dBTP`)
  - SHA256 tệp bàn giao: `{{final_mp4_sha256}}`
- **Bảo toàn tài nguyên gốc & baseline:**
  - `out/previews/demo.mp4` không bị ghi đè: `{{baseline_intact_check}}`
  - Toàn bộ file trong `projects/{{project_id}}/input/` giữ nguyên trạng (read-only): `{{input_intact_check}}`

---

## 3. Vấn Đề Chưa Giải Quyết & Giới Hạn Trung Thực (Hạng Mục #10)

- `{{unresolved_issue_1_or_none}}`
- *(Ví dụ trung thực: nếu chưa có file voiceover tiếng Việt, ghi rõ `NOT TESTED` cho hạng mục phụ đề Whisper tiếng Việt thay vì tự tạo dữ liệu giả.)*

---

## 4. Hướng Dẫn Phản Hồi Sau Bàn Giao (Phase 9 — Continuous Improvement)

Sau khi người dùng xem `final.mp4` hoặc có phản hồi từ thương hiệu:
- Dùng `/studio-revise` nếu muốn điều chỉnh tiếp theo điểm thời gian cụ thể.
- Dùng `/studio-learn` để ghi nhận phản hồi có xác nhận vào bộ nhớ dài hạn (tách biệt rõ sở thích cá nhân `user-global` và phản hồi chiến dịch `brand-only`).
