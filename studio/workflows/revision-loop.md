# Quy Trình Vòng Lặp Kiểm Duyệt & Chỉnh Sửa (Revision Loop)

Áp dụng ở **PHASE 7 (INDEPENDENT REVIEW)** do `quality-controller` thực thi độc lập với `video-editor`.

## 1. Thang Điểm 100 & Ngưỡng Đánh Giá
- **0–79 (`MAJOR_REVISION`)**: Yêu cầu sửa lớn (`FAIL`).
- **80–89 (`REVISION_REQUIRED`)**: Yêu cầu chỉnh sửa (`FAIL`).
- **90–94 (`NEARLY_READY`)**: Gần đạt, ưu tiên tối ưu (`CONDITIONAL_OPTIMIZE`).
- **95–100 (`ELIGIBLE_FOR_USER_APPROVAL`)**: Đủ điều kiện trình người dùng duyệt (`PASS`).

## 2. 9 Lỗi Nghiêm Trọng (Zero-Tolerance Veto)
Nếu xuất hiện bất kỳ lỗi nào dưới đây thì **không bao giờ được `PASS`**, bất kể điểm tổng:
`WRONG_BRAND_INFO`, `WRONG_PROMO_OR_FACT`, `PII_LEAK`, `MISSING_MANDATORY_ASSET`, `CORRUPTED_AUDIO`, `UNPLAYABLE_VIDEO`, `SEVERE_SUBTITLE_ERROR`, `UNAUTHORIZED_ASSET`, `WRONG_OUTPUT_FORMAT`.

## 3. Giới Hạn Tối Đa 3 Vòng Sửa Tự Động
1. `quality-controller` ghi `revision-requests.json` đủ 9 trường cho mỗi lỗi (`issue_id`, `severity`, `timestamp_start`, `timestamp_end`, `description`, `evidence`, `responsible_agent`, `fix_instructions`, `verification_condition`).
2. `executive-producer` điều phối `task-board.mjs update-status --status REVISION_REQUIRED` tới đúng agent chịu trách nhiệm (vòng 1 → 2 → 3).
3. Nếu vòng sửa thứ 4 phát sinh mà không có `--user-override`, `task-board.mjs` chặn tự động để tránh vòng lặp vô hạn và báo cáo trung thực cho người dùng quyết định.
4. Sau khi sửa xong, `quality-controller` kiểm tra lại cả phần đã sửa lẫn các phần bị ảnh hưởng (SHA256 + PyAV frame diff + contact sheet).
