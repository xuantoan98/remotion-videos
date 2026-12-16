# Quy trình đơn giản — Chủ đề + Style → MP4

Người dùng đưa ra một chủ đề và một visual style tùy chọn. Claude hoàn thành toàn bộ quy trình trong một lượt chạy.

```text
TOPIC + STYLE
    ↓
CREATE JOB
    ↓
RESEARCH + VOICEOVER SCRIPT
    ↓
LAYERED STORYBOARD
    ↓
CREATE / SOURCE REAL ASSETS
    ↓
CHECK FILES + STORYBOARD
    ↓
RENDER MP4 (silent if no audio file)
```

## Đầu vào của người dùng

Ví dụ trong Claude Code:

```text
/explainer-video Thuế Mỹ ảnh hưởng đến Việt Nam như thế nào? | Premium Editorial Cutout + Hand-drawn
```

Style là tùy chọn. Nếu bỏ trống, dùng style mặc định của kênh. Người dùng không cần gửi các prompt riêng cho từng bước lập kế hoạch, sản xuất, review, kiểm tra và render.

## Quy tắc sản xuất mặc định

- Dùng thời lượng, ngôn ngữ, kích thước khung hình và đối tượng khán giả mặc định trong `config/channel-profile.json`.
- Giữ một bảng ghi nguồn nghiên cứu ngắn gọn và kịch bản thuyết minh.
- Dùng một hero visual và 0–2 hình ảnh hỗ trợ cho mỗi scene, trừ khi thực sự cần nhiều hơn.
- Tạo/lưu file ảnh thực tế trước khi tham chiếu chúng trong storyboard.
- Nếu không có công cụ tạo ảnh, dùng các component SVG/path/shape đã đăng ký khi phù hợp; tuyệt đối không tạo đường dẫn placeholder bị hỏng.
- Asset manifest ghi lại nguồn gốc (provenance). Metadata đang chờ (pending) chỉ cảnh báo, không chặn bản preview. File bị thiếu, đường dẫn không an toàn và asset bị đánh dấu rõ ràng là bị cấm/bị từ chối sẽ chặn việc render.
- Việc tạo TTS phải được thực hiện rõ ràng (explicit). Để có lời thuyết minh đồng bộ, khởi động VieNeu và chạy `node scripts/generate-voiceover.mjs <slug>`; lệnh này tạo một file WAV cho mỗi scene. Nếu không có audio theo từng scene, render bản preview không tiếng hoặc dùng một track đầy đủ kiểu legacy kèm cảnh báo về độ trôi (drift).

## Các lệnh (thường do Claude chạy)

```bash
node scripts/create-job.mjs "<topic>" --style "<style>"
node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
node scripts/validate-assets.mjs <slug>
node scripts/render-video.mjs <slug>
```

Kiểm tra nghiêm ngặt tùy chọn: `node scripts/validate-assets.mjs <slug> --strict`.
Yêu cầu audio tùy chọn: `node scripts/render-video.mjs <slug> --require-audio`.


## Đồng bộ giọng đọc và hình ảnh

Với video hoàn chỉnh có giọng đọc, dùng lời thuyết minh của scene làm đầu vào TTS nguyên văn. Khởi động dịch vụ VieNeu cục bộ hiện có, chạy `node scripts/generate-voiceover.mjs <slug>`, sau đó chạy `node scripts/render-video.mjs <slug>`. Trình tạo (generator) tạo một file WAV cho mỗi scene và ghi lại thời lượng đã đo. Remotion xác định ranh giới scene từ các thời lượng đó và co giãn thời gian các tín hiệu hình ảnh (visual cue) của từng scene theo thời lượng đã đo. Không được tạo một file WAV dài toàn bộ cho job mới; chế độ legacy đó không thể biết chính xác ranh giới scene.
