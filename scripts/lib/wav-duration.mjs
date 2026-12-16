/** Read duration from a RIFF/WAVE buffer without requiring ffprobe. */
export function getWavDurationSeconds(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 44) return null;
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') return null;

  let offset = 12;
  let byteRate = 0;
  let dataBytes = 0;

  while (offset + 8 <= buffer.length) {
    const chunkId = buffer.toString('ascii', offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    const dataStart = offset + 8;
    const availableSize = Math.max(0, Math.min(chunkSize, buffer.length - dataStart));

    if (chunkId === 'fmt ' && availableSize >= 16) {
      byteRate = buffer.readUInt32LE(dataStart + 8);
    } else if (chunkId === 'data') {
      dataBytes += availableSize;
    }

    const next = dataStart + chunkSize + (chunkSize % 2);
    if (!Number.isSafeInteger(next) || next <= offset) break;
    offset = next;
  }

  if (byteRate <= 0 || dataBytes <= 0) return null;
  const duration = dataBytes / byteRate;
  return Number.isFinite(duration) && duration > 0 ? Number(duration.toFixed(3)) : null;
}
