# Brand Compliance Report — Báo Cáo Kiểm Tra Tuân Thủ Thương Hiệu & Brief

- **Project ID:** `{{project_id}}`
- **Phụ trách kiểm duyệt độc lập:** `quality-controller` (Agent 08)
- **Hồ sơ thương hiệu đối chiếu (`brand_id`):** `{{brand_id}}` (`studio/brands/{{brand_id}}.json`)
- **Brief gốc đối chiếu:** `projects/{{project_id}}/brief/production-brief.md`
- **Thời điểm kiểm tra (UTC):** `{{checked_at}}`
- **Kết quả tuân thủ thương hiệu:** **`{{compliance_verdict}}`** *(`PASS` | `FAIL`)*

---

## 1. Đối Chiếu Yêu Cầu Bắt Buộc & Điều Khoản Cấm Theo Brand Profile

| # | Quy tắc thương hiệu / Brief | Nguồn quy tắc | Trạng thái (`PASS`/`FAIL`/`N/A`) | Bằng chứng kiểm tra thực tế |
| ---: | --- | --- | :---: | --- |
| 1 | Tông màu & nhận diện hình ảnh đúng bảng màu đã duyệt | `visual_identity.palette` | `{{chk_1}}` | `{{ev_1}}` |
| 2 | Typography tiếng Việt đúng font, không cắt dấu, đúng safe zones | `visual_identity.typography` | `{{chk_2}}` | `{{ev_2}}` |
| 3 | Tông giọng & phong cách truyền thông khớp định hướng brief | `voice_and_style.tone_keywords` | `{{chk_3}}` | `{{ev_3}}` |
| 4 | Không nhắc thương hiệu khác / đối thủ khi brief cấm | `campaign_rules.prohibitions` | `{{chk_4}}` | `{{ev_4}}` |
| 5 | Không đưa chủ đề ngoài phạm vi / không liên quan brief | `campaign_rules.prohibitions` | `{{chk_5}}` | `{{ev_5}}` |
| 6 | Không tự tạo thông tin ưu đãi, khuyến mãi hoặc số liệu chưa xác minh | `campaign_rules.prohibitions` | `{{chk_6}}` | `{{ev_6}}` |
| 7 | Không tự sửa đổi, bóp méo hoặc thay thế logo chính thức | `visual_identity.logo_rules` | `{{chk_7}}` | `{{ev_7}}` |
| 8 | Không bịa thành tích cá nhân, lượt quyên góp hoặc số tiền đóng góp | `campaign_rules.prohibitions` | `{{chk_8}}` | `{{ev_8}}` |
| 9 | Quyền sử dụng toàn bộ footage, nhạc, ảnh, SFX đã được xác minh | `analysis/asset-manifest.json` | `{{chk_9}}` | `{{ev_9}}` |
| 10 | Không rò rỉ dữ liệu cá nhân (PII), bí mật hoặc thông tin nhạy cảm | `ORIGINAL_REQUEST.md §XVIII` | `{{chk_10}}` | `{{ev_10}}` |

---

## 2. Kiểm Tra Cách Ly Thương Hiệu (Brand Isolation Audit — §XIV & §XV)

- [ ] Quy tắc riêng của chiến dịch `{{brand_id}}` **chỉ** áp dụng trong phạm vi dự án `{{project_id}}`.
- [ ] Xác nhận không có quy tắc chiến dịch nào bị ghi nhầm vào `studio/memory/user-preferences.md` hoặc `studio/brands/creator-default.json`.
- [ ] Mọi phản hồi của thương hiệu (nếu có) được phân loại `scope: "brand-only"` với đúng `brand_id`.

---

## 3. Vi Phạm Phát Hiện & Tác Động Phủ Quyết (Nếu Có)

- **Lỗi nghiêm trọng liên quan thương hiệu (`WRONG_BRAND_INFO` / `WRONG_PROMO_OR_FACT` / `UNAUTHORIZED_ASSET` / `PII_LEAK`):** `{{brand_blocking_defects_or_none}}`
- **Yêu cầu khắc phục (nếu `FAIL`):** Liên kết trực tiếp tới mã lỗi `ISS-xxx` trong `reviews/revision-requests.json` và `reviews/qa-report.md`.
