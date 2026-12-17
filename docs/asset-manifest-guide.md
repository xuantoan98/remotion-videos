# Asset Manifest — Quy tắc đơn giản

`assets/asset-manifest.csv` là bản ghi theo dõi, không phải biểu mẫu bắt buộc phải điền đầy đủ trước khi render preview.

Điền các trường đã biết: asset ID, tên file, đường dẫn public, ID của scene/layer, loại nguồn, nhà cung cấp/URL nguồn và ghi chú bản quyền. Không được đoán bản quyền, kích thước, ghi công (attribution) hay điểm chất lượng. Các trường review để trống hoặc ở trạng thái chờ (pending) đều chấp nhận được cho bản preview cục bộ.

## Giá trị gợi ý cho asset vẽ tay offline

| Loại | `source_type` | `creator_or_provider` | `license_or_usage_status` |
|---|---|---|---|
| SVG tự vẽ đã roughen | `original_svg_illustration` | `Claude (SVG viết tay) + roughen-svg.mjs` | `Original; dùng tự do trong dự án` |
| Nhân vật Open Peeps | `open_peeps_cc0` | `Open Peeps by Pablo Stanley via @dicebear/open-peeps` | `CC0 1.0` |

## Những gì chặn render preview

- Đường dẫn ảnh không an toàn hoặc là đường dẫn từ xa (remote).
- Đường dẫn ảnh nằm ngoài thư mục asset của job hiện tại.
- File asset được tham chiếu bị thiếu hoặc rỗng.
- Asset được đánh dấu rõ ràng là bị từ chối (rejected) hoặc bị cấm (prohibited).

## Những gì chỉ cảnh báo

- Thiếu dòng trong manifest.
- Thông tin nguồn/nhà cung cấp hoặc bản quyền chưa đầy đủ.
- Chưa ghi nhận ghi công (attribution), kích thước, kênh alpha, điểm chất lượng hoặc trạng thái review.

## Kiểm tra nghiêm ngặt (strict audit)

Dùng `node scripts/validate-assets.mjs <slug> --strict` khi chuẩn bị bản giao production có thể phát hành. Chế độ strict yêu cầu trạng thái đã được duyệt (approved), điểm 90–100 và metadata nguồn/bản quyền đầy đủ.
