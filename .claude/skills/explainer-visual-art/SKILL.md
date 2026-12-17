---
name: explainer-visual-art
description: Quy trình sản xuất hình ảnh nội bộ cho explainer-video. Tạo một bộ nhỏ, nhất quán gồm cutout tư liệu, minh họa 2D cao cấp (premium) và chú thích SVG.
---

# Explainer Visual Art — Chế độ sản xuất nhanh

Skill này được gọi bởi `explainer-video`. Chạy nó như một quy trình nội bộ duy nhất; không được yêu cầu người dùng gọi các prompt plan, produce và review riêng biệt.

## Mục tiêu

Chỉ tạo những hình ảnh cần thiết để giải thích narration. Giữ nhất quán Art Direction đã chọn: **Premium Editorial Cutout + Hand-drawn / Hybrid**.

## Quy trình tối giản

1. Đọc `docs/style-bible.md` và `assets/reference-board/README.md`. Xem xét board khi có sẵn.
2. Với mỗi cảnh, chọn chất liệu phù hợp nhất: ảnh/cutout tư liệu cho đối tượng có thật, minh họa editorial 2D cho khái niệm trừu tượng, SVG cho tuyến đường/mũi tên/bản đồ/sơ đồ.
3. Giữ một hero visual và không quá 0–2 asset phụ trợ mỗi cảnh, trừ khi cảnh đó thật sự cần nhiều hơn.
4. Tạo/tìm nguồn các file asset thật. Chỉ dùng các công cụ/provider khả dụng. Tuyệt đối không giả vờ rằng một ảnh đã tồn tại.
5. Lưu từng file trong `jobs/<slug>/assets/`. Dùng tên file chữ thường, rõ ràng.
6. Chỉ sau khi file đã tồn tại, mới thêm đường dẫn của nó vào `src` của storyboard và vào `assets/asset-manifest.csv`.
7. Ghi lại những gì đã biết: asset ID, tên file, đường dẫn public, cảnh/layer, loại nguồn, URL nguồn/provider và ghi chú về quyền sử dụng. Không được bịa ra thông tin giấy phép, kích thước hay điểm chất lượng.
8. Xem xét ảnh bằng mắt ở kích thước dự định. Sửa các lỗi hiển nhiên. Ghi `pending` nếu vẫn cần con người quyết định; điểm ở trạng thái pending không chặn bản preview cục bộ.
9. Nếu provider ảnh không khả dụng, dùng một SVG/path/shape đã đăng ký nếu nó có thể giải thích được khái niệm. Nếu không, bỏ layer ảnh không có được và báo cho skill video biết những gì không thể tạo ra.
10. **Hoàn thiện vẽ tay (bắt buộc cho minh họa SVG tự vẽ):** sau khi viết SVG minh họa sạch, chạy `node scripts/roughen-svg.mjs` để tạo bản `-rough.svg` (nét run tay + gạch bóng kiểu marker), xem lại bằng mắt rồi dùng bản `-rough` trong storyboard. Chi tiết ở `references/hand-drawn-toolkit.md`.
11. **Người không định danh** (quản lý, công nhân, người tiêu dùng, nhân viên…): dùng `node scripts/make-peep.mjs` (Open Peeps, CC0) thay vì tự vẽ hình người bằng SVG. Không dùng cho người thật có tên.

## Quy tắc hình ảnh bắt buộc

- Không được tạo một cảnh hoàn chỉnh có chữ in sẵn trong ảnh. Tạo các asset/layer riêng biệt.
- Không được dùng ảnh do AI tạo làm ảnh tư liệu thực tế.
- Không được dùng ảnh Reference Board bên ngoài trong video. Chúng chỉ là tham chiếu style.
- Tránh bộ icon chung chung, clip-art trẻ con, style 3D tùy tiện và slide dạng card.
- Không được tạo asset chỉ để lấp chỗ trống.
- Không được sửa đổi Remotion, schema storyboard hoặc TTS.
- Không được tải hoặc dùng dịch vụ tạo ảnh trả phí. Bộ công cụ vẽ tay ở `references/hand-drawn-toolkit.md` là miễn phí và chạy offline.

## Manifest và kiểm tra hợp lệ

Asset manifest là bản ghi theo dõi, không phải biểu mẫu phê duyệt thủ công. Điền các trường mà bạn thực sự biết. `status` và `review_status` có thể giữ là `pending` trong giai đoạn preview. Điểm chất lượng là tùy chọn cho đến khi hoàn tất review của con người.

Trình kiểm tra preview thông thường kiểm tra rằng mọi đường dẫn ảnh trong storyboard đều an toàn và file của nó tồn tại. Thiếu metadata tùy chọn chỉ là cảnh báo. Asset bị từ chối/cấm một cách rõ ràng và file bị thiếu là trở ngại chặn render. Việc kiểm tra nghiêm ngặt phê duyệt/điểm số chỉ dành cho một đợt audit sản xuất được yêu cầu rõ ràng.

## Sản phẩm bàn giao

Chỉ cập nhật `visual/scene-visual-plan.md` dưới dạng một bản tóm tắt ngắn (không phải báo cáo dài), cập nhật `assets/asset-manifest.csv`, và đảm bảo mọi tham chiếu ảnh trong storyboard đều trỏ tới một file có thật. Sau đó trả quyền điều khiển lại cho `explainer-video` để render.
