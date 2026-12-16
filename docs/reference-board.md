# Reference Board — Premium Editorial Cutout + Hand-drawn

Bộ chuẩn tham chiếu hình ảnh đã tuyển chọn được lưu trong `assets/reference-board/`.

## Trạng thái board

- 16 tham chiếu hình ảnh bên ngoài đã được tuyển chọn: bốn tham chiếu cho mỗi nhóm.
- Ba frame neo (anchor frame) được trích từ video tham chiếu do người dùng cung cấp.
- Chủ sở hữu đã phê duyệt bộ được chọn **chỉ để nghiên cứu style**.
- Giấy phép của ảnh bên thứ ba chưa được xác nhận; đây không phải asset production.

## Các file

- `assets/reference-board/reference-board.html` — board hình ảnh với thumbnail, liên kết nguồn và ghi chú tuyển chọn. Mở trong trình duyệt có kết nối internet.
- `assets/reference-board/reference-manifest.json` — danh mục tham chiếu dạng máy đọc được.
- `assets/reference-board/README.md` — bản tóm tắt cho Claude đọc và các quy tắc tổng hợp.
- `assets/reference-board/target-video-anchor/` — các frame cục bộ từ video tham chiếu do chủ sở hữu dự án cung cấp.

## Cách Claude phải sử dụng board

1. Đọc `README.md` và `reference-manifest.json` trước khi lên kế hoạch asset.
2. Dùng ba anchor cục bộ từ video mục tiêu làm tham chiếu gần nhất cho phong cách được yêu cầu.
3. Chỉ dùng các ví dụ bên ngoài để học những thuộc tính thiết kế cụ thể được ghi trong danh sách `learn` của từng mục.
4. Tuân theo danh sách `avoid` của từng mục. Không được sao chép y nguyên tác phẩm, nhân vật, bố cục, logo hoặc nhãn hiệu độc quyền.
5. Coi tất cả ví dụ bên ngoài là `style-reference-only`. Việc chúng có mặt trong board này không cấp quyền sử dụng cho production hay phân phối lại.
6. Mọi asset production vẫn cần có nguồn/giấy phép, prompt/brief, nguồn gốc (provenance) và trạng thái QA hình ảnh riêng.

## Các nhóm trong board

| Nhóm | Số lượng | Bài học thiết kế chính |
|---|---:|---|
| Documentary cutout | 4 | Chủ thể ảnh chụp thật, hình bóng (silhouette), tách nền sạch và tư thế |
| Editorial illustration | 4 | Kể chuyện 2D cao cấp, thiết kế chủ thể, nét vẽ (linework) và ẩn dụ |
| Hand-drawn annotation | 4 | Sự nhất quán của nét vẽ, logic đường path, lộ trình/bản đồ và mối quan hệ với bàn tay vẽ |
| Mixed-media collage | 4 | Xếp lớp, chồng lấp, bất đối xứng, thứ bậc và cân bằng giữa ảnh chụp/đồ họa |

## Ranh giới phê duyệt

Chủ sở hữu dự án đã phê duyệt bộ được chọn để nghiên cứu hình ảnh. Đây không phải là sự phê duyệt để tái tạo các tác phẩm của bên thứ ba hoặc dùng chúng trong video được phát hành. Phải xác nhận giấy phép/sự cho phép trước bất kỳ việc sử dụng nào cho production.
