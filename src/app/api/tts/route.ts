/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Chia văn bản thành các đoạn ngắn <= 160 ký tự, ngắt theo dấu câu tự nhiên
 */
function splitTextIntoSentences(text: string, maxLength = 160): string[] {
  // Loại bỏ các ký tự markdown như #, *, _, [, ], `, v.v.
  const clean = text
    .replace(/[#*_`~[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return [];

  // Tách theo các dấu kết thúc câu: chấm, chấm hỏi, chấm than, dấu phẩy lớn
  const rawParts = clean.split(/(?<=[.?!;:\n])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    if (trimmed.length > maxLength) {
      // Nếu câu quá dài, tách theo dấu phẩy
      const subParts = trimmed.split(/(?<=[,])\s+/);
      for (const sp of subParts) {
        if ((current + " " + sp).trim().length <= maxLength) {
          current = (current + " " + sp).trim();
        } else {
          if (current) chunks.push(current);
          if (sp.length <= maxLength) {
            current = sp.trim();
          } else {
            // Cắt từ từ
            const words = sp.split(" ");
            let subChunk = "";
            for (const w of words) {
              if ((subChunk + " " + w).trim().length <= maxLength) {
                subChunk = (subChunk + " " + w).trim();
              } else {
                if (subChunk) chunks.push(subChunk);
                subChunk = w;
              }
            }
            if (subChunk) current = subChunk;
          }
        }
      }
    } else if ((current + " " + trimmed).trim().length <= maxLength) {
      current = (current + " " + trimmed).trim();
    } else {
      if (current) chunks.push(current);
      current = trimmed;
    }
  }

  if (current) chunks.push(current);
  return chunks.filter((c) => c.length > 0);
}

async function fetchGoogleTtsChunk(text: string): Promise<Buffer> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Referer: "https://translate.google.com/",
    },
  });

  if (!res.ok) {
    throw new Error(`Google TTS fetch failed: ${res.status}`);
  }

  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = String(body.text || "").trim();

    if (!text) {
      return NextResponse.json({ error: "Văn bản rỗng" }, { status: 400 });
    }

    // Giới hạn độ dài bài đọc tối đa ~2500 ký tự để phản hồi nhanh
    const truncated = text.slice(0, 2500);
    const chunks = splitTextIntoSentences(truncated, 160);

    if (chunks.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy nội dung hợp lệ" }, { status: 400 });
    }

    // Tải các đoạn MP3 tuần tự để ghép thành 1 file MP3 hoàn chỉnh
    const buffers: Buffer[] = [];
    for (const chunk of chunks) {
      try {
        const buf = await fetchGoogleTtsChunk(chunk);
        buffers.push(buf);
      } catch (chunkErr) {
        console.warn("Lỗi tải đoạn TTS:", chunk, chunkErr);
      }
    }

    if (buffers.length === 0) {
      return NextResponse.json({ error: "Không thể khởi tạo âm thanh tiếng Việt" }, { status: 500 });
    }

    const fullMp3 = Buffer.concat(buffers);

    return new Response(fullMp3, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": fullMp3.length.toString(),
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  } catch (err: unknown) {
    const e = err as any;
    return NextResponse.json({ error: e?.message || "Lỗi dịch vụ đọc bài viết" }, { status: 500 });
  }
}
