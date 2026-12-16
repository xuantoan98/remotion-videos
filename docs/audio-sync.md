# Đồng bộ âm thanh / hình ảnh

## Vì sao cần cơ chế này

Một file `voiceover.wav` duy nhất cho toàn bộ video bắt đầu từ frame 0, trong khi mỗi scene dùng thời lượng do Claude ước tính. Nếu các ước tính này không khớp với thời gian đọc thực tế của từng đoạn, độ lệch sẽ cộng dồn và các scene về sau bị trôi (drift) khỏi lời thuyết minh.

## Mặc định mới cho video có giọng đọc

Sau khi cập nhật bộ kit này, chạy `node scripts/sync-engine.mjs --apply` một lần để `src/` của dự án Remotion nhận engine xử lý thời gian (timing engine) đã cập nhật.

Dùng một đoạn thuyết minh cho mỗi scene. `scenes[].narration` chính là văn bản được gửi nguyên văn tới VieNeu cho scene đó.

```bash
# 1. Start the existing VieNeu local service yourself.
# 2. Generate / resume the per-scene voice segments:
node scripts/generate-voiceover.mjs <slug>

# 3. Check the timeline and render:
node scripts/render-video.mjs <slug> --prepare-only
node scripts/render-video.mjs <slug>
```

Kết quả:

```text
jobs/<slug>/audio/
├── scenes/
│   ├── SC01.wav
│   ├── SC02.wav
│   └── ...
└── scene-audio-manifest.json
```

Trình tạo (generator) đo thời lượng thực tế của WAV và ghi `audioPath` và `audioDurationSec` vào từng scene trong `storyboard/video.json`. Nó xuất phần thuyết minh đã chia đoạn chính xác ra `script/voiceover-segmented.txt` và giữ nguyên file gốc `script/voiceover.txt`.

## Cách Remotion giữ đồng bộ

- Mỗi sequence của scene dùng `audioDurationSec` đã đo, không dùng `durationSec` dự kiến.
- Đoạn audio của scene bắt đầu ngay tại đầu sequence của scene đó.
- Scene tiếp theo chỉ bắt đầu sau khi đoạn audio đó kết thúc, cộng thêm một khoảng nghỉ tự nhiên 0.1 giây.
- Giá trị `startSec` và `durationSec` của layer được co giãn theo tỉ lệ `audioDurationSec / durationSec`, giữ nguyên thứ tự và nhịp độ tương đối đã lên kế hoạch trong khi khớp với độ dài đọc thực tế.
- Metadata của composition dùng cùng cách tính frame như các sequence được render.

Giữ mỗi scene là một nhịp ý nghĩa ngắn, tốt nhất là một hoặc hai câu / khoảng 5–15 giây. Nếu một scene chứa nhiều ý không liên quan, hãy tách thành nhiều scene để mỗi nhịp hình ảnh có đoạn thuyết minh riêng.

## Tiếp tục và tạo lại

Trình tạo lưu một mã hash của văn bản và một mã hash của cấu hình TTS cho mỗi đoạn. Chạy lại lệnh sẽ tái sử dụng các đoạn hợp lệ và chỉ tạo các đoạn bị thiếu hoặc đã thay đổi. Dùng `--force` để tạo lại tất cả các đoạn.

Nếu lời thuyết minh hoặc cấu hình TTS thay đổi, phải chạy lại trình tạo trước khi render. Script render kiểm tra xem audio manifest có khớp với lời thuyết minh hiện tại không và từ chối render các đoạn đã lỗi thời.

## Tương thích với phiên bản cũ (legacy)

Job cũ có một file `audio/voiceover.wav` hoặc `.mp3` vẫn render được. Renderer sẽ in cảnh báo vì track đầy đủ không chứa mốc thời gian ranh giới scene đáng tin cậy. Hãy tạo lại thành audio theo từng scene để đồng bộ chính xác.

## Phạm vi

Ứng dụng VieNeu viết bằng Python, model, các preset giọng và HTTP API cục bộ không bị sửa đổi. Chỉ phần điều phối Node.js và timeline Remotion được thay đổi.
