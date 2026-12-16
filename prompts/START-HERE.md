# Bắt đầu tại đây

Mở Claude Code tại thư mục gốc của dự án và gửi một yêu cầu duy nhất:

```text
/explainer-video <CHỦ ĐỀ> | <PHONG CÁCH>
```

Ví dụ:

```text
/explainer-video Vì sao giá vàng tăng? | Premium Editorial Cutout + Hand-drawn
```

Nếu không chỉ định phong cách, Claude dùng phong cách mặc định của kênh. Claude cần tạo job, nghiên cứu, viết lời dẫn, dựng storyboard, tạo/tìm nguồn asset thực, kiểm tra (validate) và render trong một lần chạy. Bạn không cần các prompt riêng cho plan, produce, review hay render.

TTS không được khởi động tự động. Để có lời dẫn đồng bộ, hãy khởi động dịch vụ VieNeu và chạy `node scripts/generate-voiceover.mjs <slug>` sau khi storyboard đã chốt; lệnh này tạo một file WAV cho mỗi scene. Nếu không, hãy render một bản preview không tiếng.


## Tạo thumbnail để xuất bản

Sau khi một job video đã sẵn sàng, chạy:

```text
/explainer-thumbnail <job-slug> youtube
```

Dùng `shorts` cho ảnh bìa dọc 9:16. Skill tạo ba concept khác biệt và chỉ render file thực tế khi có sẵn một image provider.
