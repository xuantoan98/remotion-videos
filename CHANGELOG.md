# Nhật ký thay đổi

## v0.5.1 — Sản xuất một lượt được đơn giản hóa

- Rút gọn đầu vào của người dùng thành chủ đề + phong cách hình ảnh tùy chọn.
- Thay đổi `explainer-video` để chạy nghiên cứu, kịch bản, asset hình ảnh, kiểm tra (validation) và render trong một lượt.
- Loại bỏ yêu cầu phải có prompt riêng từ người dùng cho các bước plan/produce/review của Visual Art.
- Thay đổi cổng kiểm tra asset mặc định: file bị thiếu/không an toàn và asset bị cấm rõ ràng sẽ bị chặn; metadata chưa đầy đủ và review đang chờ chỉ là cảnh báo đối với preview.
- Thêm kiểm định asset nghiêm ngặt tùy chọn (`validate-assets --strict` / `render-video --strict-assets`).
- Đặt render hình ảnh không tiếng làm mặc định khi không có file voiceover; TTS không thay đổi.
- Bắt buộc: tuyệt đối không thêm đường dẫn ảnh vào storyboard trước khi file thực tế tồn tại.
- Rút gọn hướng dẫn thử nghiệm (pilot) còn ba scene và ba lệnh.

## v0.5.0

- Thêm skill sản xuất Visual Art, prompt playbook, cổng kiểm tra asset manifest và bài thử nghiệm hình ảnh (visual pilot test).
- Tích hợp việc lập kế hoạch, sản xuất và review hình ảnh với skill video.


## v0.5.2 — Skill Explainer Thumbnail

- Thêm skill tùy chọn `explainer-thumbnail` để tạo hình ảnh xuất bản video.
- Thêm các benchmark nghiên cứu từ các kênh explainer về kinh tế, địa chính trị và tài liệu.
- Thêm ba hướng concept, quy tắc thiết kế thumbnail, template brief/review và profile xuất theo nền tảng.
- Thêm hướng dẫn dự án tùy chọn; render video thông thường không tự động tạo thumbnail.
- TTS và Remotion Core Engine giữ nguyên.

## 0.5.3 — Lời dẫn đồng bộ theo scene

- Thay đổi cách điều phối VieNeu từ một yêu cầu voiceover dài toàn bộ thành một đoạn WAV cho mỗi scene của storyboard.
- Lưu `audioDurationSec` và `audioPath` đo được trên từng scene.
- Remotion tính thời lượng scene từ đoạn audio đã đo, chèn một khoảng nghỉ ngắn 0.1 giây giữa các scene, và co giãn thời gian của layer theo thời lượng thực tế của đoạn.
- Thêm khả năng tạo tiếp (resumable) bằng hash của narration/config và một scene-audio manifest.
- Giữ hỗ trợ voiceover một track kiểu cũ (legacy) kèm cảnh báo lệch (drift) rõ ràng.
- Giữ nguyên mã nguồn Python VieNeu và skill thumbnail.
