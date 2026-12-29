# Quy Trình Sản Xuất Video TikTok Tự Động — 10 Giai Đoạn (Phase 0 → Phase 9)

Hệ thống **Pixel Agent Studio v1.0.0** điều phối 8 vai trò chuyên môn theo 10 giai đoạn rõ ràng, có checkpoint trước mỗi tác vụ nặng và cổng kiểm duyệt độc lập của `quality-controller`.

> **Nguyên tắc chung:** Tối đa 3 agent song song (chế độ **Gemini Only** khuyến nghị ≤ 2), tối đa **1 render nặng** và **1 tiến trình Whisper** tại một thời điểm. **Không tự động đăng lên TikTok** (`autoPostToTikTok: false`).

| Phase | Tên giai đoạn | Trưởng nhóm | Sản phẩm chính | Cổng kiểm soát |
|---|---|---|---|---|
| **PHASE 0** | **INTAKE** | `executive-producer` | `production-brief.md`, `production-plan.json`, `task-board.json`, `checkpoint.json` | Kiểm tra ID hợp lệ, tải bộ nhớ & brand profile |
| **PHASE 1** | **RESEARCH AND IDEATION** | `executive-producer` | `audience-insight.md`, `trend-report.md`, `creative-concepts.md`, `reference-analysis.json`, `asset-manifest.json`, `audio-quality-report.json` | Không bịa số liệu, không bịa footage |
| **PHASE 2** | **CREATIVE DEVELOPMENT** | `creative-writer` | `hook-candidates.json`, `retention-plan.json`, `script-final.md`, `storyboard.json`, `shot-list.csv` | `quality-controller` duyệt brief & thông tin |
| **PHASE 3** | **PRE-PRODUCTION** | `film-director` | **Nhánh A:** `filming-guide.md`, `missing-shots.md` · **Nhánh B:** `footage-analysis.json`, `selected-clips.json` | Xem phân nhánh bên dưới |
| **PHASE 4** | **PRODUCTION** | `video-editor` | `timeline-plan.json`, `edit-decision-list.json`, `timeline.json`, `captions.srt` | Khóa file đơn chủ sở hữu (`claim-lock`) |
| **PHASE 5** | **ROUGH CUT** | `video-editor` | `previews/rough-cut.mp4`, `render-report.json` | Render preview `scale=0.5`, bảo toàn baseline |
| **PHASE 6** | **POST-PRODUCTION** | `video-editor` | `previews/preview-v1.mp4`, `render-report.json` | Safe zone TikTok, dấu tiếng Việt, LUFS `-14..-16` |
| **PHASE 7** | **INDEPENDENT REVIEW** | `quality-controller` | `technical-verification.json`, `qa-contact-sheet.jpg`, `quality-score.json`, `revision-requests.json`, `final-approval.json` | Thang 100đ, 9 lỗi veto, tối đa **3 vòng sửa** |
| **PHASE 8** | **FINAL DELIVERY** | `executive-producer` | 10 hạng mục bàn giao tại `final/` | Không tự động đăng lên TikTok |
| **PHASE 9** | **CONTINUOUS IMPROVEMENT** | `executive-producer` | Cập nhật `studio/memory/` | Yêu cầu `--confirmed`, không dữ liệu giả, không secret |

## Phân nhánh Phase 3 (Pre-Production)
- **Branch A — Chưa có video thô (`raw-videos/` trống hoặc 0 clip dùng được):** Xuất `storyboard/filming-guide.md` và `analysis/missing-shots.md` (hướng dẫn quay chi tiết: cảnh quay, góc máy, thời lượng, ánh sáng, hành động, lời thoại, số take, quy ước đặt tên file). Tuyệt đối không giả vờ đã có footage.
- **Branch B — Đã có video thô (hoặc brief motion graphics thuần túy):** Đọc-chỉ video gốc, phân loại A-roll/B-roll, chọn take tốt nhất, đánh dấu cảnh thiếu và tiếp tục các tác vụ không bị chặn.

## 10 Hạng mục Bàn giao Phase 8 (Final Delivery)
1. Video MP4 hoàn chỉnh (`1080×1920`, `30 FPS`, H.264, `yuv420p`, AAC nếu có âm thanh).
2. File phụ đề (`captions.srt` / `captions.json`).
3. Kịch bản tiếng Việt cuối cùng (`script-final.md`).
4. Timeline JSON (`timeline.json`).
5. Mã nguồn Remotion có thể tái sử dụng (`src/`).
6. Frame đề xuất làm thumbnail.
7. Gợi ý caption TikTok (`publishing-suggestions.md`).
8. Gợi ý hashtag phù hợp.
9. Báo cáo kiểm duyệt độc lập (`qa-report.md`).
10. Danh sách vấn đề chưa giải quyết (nếu có).
