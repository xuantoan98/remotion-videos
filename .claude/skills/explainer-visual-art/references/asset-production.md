# Sản xuất Asset — Quy trình ngắn

Chạy phần này nội bộ như một phần của `explainer-video`. Không được yêu cầu người dùng đưa các prompt plan/produce/review riêng biệt.

## Với mỗi cảnh

1. Xác định hero visual và tối đa 0–2 yếu tố phụ trợ.
2. Chọn chất liệu:
   - Người/địa điểm/sự kiện/sản phẩm có thật: ảnh tư liệu xác thực, có nguồn truy vết được.
   - Khái niệm trừu tượng hoặc ẩn dụ: minh họa editorial 2D cao cấp (premium).
   - Bản đồ, tuyến đường, mũi tên, quy trình hoặc chú thích: SVG/vector.
3. Tái sử dụng một asset đã được phê duyệt sẵn có khi phù hợp.
4. Tạo/tải xuống file thật bằng một công cụ/provider khả dụng.
5. Xác minh file tồn tại và mở được. Chỉ khi đó mới thêm đường dẫn của nó vào storyboard và manifest.
6. Ghi lại nguồn/provider và thông tin quyền sử dụng khi đã biết. Tuyệt đối không bịa ra các chi tiết này.
7. Xem xét ảnh thật ở kích thước dự định và sửa các lỗi hiển nhiên. Trạng thái chờ con người review là chấp nhận được đối với bản preview cục bộ.

## Nếu không có provider tạo ảnh nào khả dụng

Không được dừng lại sau khi viết prompt. Dùng một SVG/path/shape đã đăng ký phù hợp cho khái niệm đơn giản. Minh họa SVG tự vẽ phải qua bước hoàn thiện vẽ tay `scripts/roughen-svg.mjs`; người không định danh dùng `scripts/make-peep.mjs` (Open Peeps, CC0). Xem `hand-drawn-toolkit.md`. Với đối tượng tư liệu, chỉ dùng ảnh nguồn khi xuất xứ và bối cảnh sử dụng của nó tương đối rõ ràng. Nếu không thể có được một ảnh bắt buộc, hãy thiết kế lại ý hình ảnh đó mà không có đường dẫn ảnh hỏng và báo cáo hạn chế này.

## Quy tắc

- Tuyệt đối không tạo ảnh cảnh hoàn chỉnh có chữ in sẵn trong ảnh.
- Tuyệt đối không trình bày ảnh do AI tạo như ảnh tư liệu.
- Tuyệt đối không dùng ảnh Reference Board làm asset sản xuất.
- Không được tạo asset trang trí không giúp giải thích narration.
- Giữ lượng asset sản xuất tương xứng: mặc định một hero visual cộng 0–2 yếu tố phụ trợ mỗi cảnh.

## Manifest

Ghi các trường đã biết vào `assets/asset-manifest.csv`: ID, tên file, đường dẫn public, cảnh/layer, nhóm asset (asset family), loại nguồn, URL nguồn/provider và ghi chú về quyền sử dụng. Để trống hoặc ghi pending cho các thông tin chưa biết; không được bịa ra điều khoản giấy phép, ghi công tác giả (attribution), kích thước hay điểm số.

## Kiểm tra hợp lệ cho preview

Trình kiểm tra thông thường chỉ chặn đường dẫn không an toàn, file bị thiếu/rỗng và asset bị từ chối/cấm một cách rõ ràng. Thiếu chi tiết trong manifest chỉ là cảnh báo. Chỉ dùng `node scripts/validate-assets.mjs <slug> --strict` cho một đợt audit phát hành tùy chọn.
