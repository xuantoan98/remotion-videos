# Mã nguồn VieNeu TTS đi kèm

Dự án gốc được tải lên dưới dạng `Text-to-speed-master.zip` được đóng gói nguyên vẹn, không thay đổi, trong `app/`.

Đây là một ứng dụng web cục bộ viết bằng Python, bao bọc SDK `vieneu` (VieNeu-TTS-v2). Video kit giao tiếp với ứng dụng qua các HTTP endpoint hiện có của nó thay vì import Python SDK vào Node.js.

Xem `providers/tts/README.md` để biết cách thiết lập và tích hợp. Không được chỉnh sửa mã nguồn TTS đi kèm như một phần của quá trình sản xuất video thông thường.
