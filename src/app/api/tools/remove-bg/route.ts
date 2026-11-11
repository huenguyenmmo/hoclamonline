import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('image') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Không tìm thấy tệp ảnh tải lên.' }, { status: 400 });
    }

    // Giới hạn 20MB
    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: 'Dung lượng ảnh vượt quá giới hạn 20MB.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    // Xử lý trực tiếp trong RAM - Zero Storage Policy (không ghi đĩa, không lưu DB)
    const scriptPath = path.join(process.cwd(), 'scripts', 'remove_bg_worker.py');

    const resultBuffer = await new Promise<Buffer>((resolve, reject) => {
      const py = spawn('python', [scriptPath], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      const chunks: Buffer[] = [];
      let errStr = '';

      py.stdout.on('data', (data: Buffer) => {
        chunks.push(data);
      });

      py.stderr.on('data', (data: Buffer) => {
        errStr += data.toString();
      });

      py.on('close', (code) => {
        if (code === 0 && chunks.length > 0) {
          resolve(Buffer.concat(chunks));
        } else {
          reject(new Error(errStr || `Xử lý tách nền AI thất bại (exit code ${code})`));
        }
      });

      py.on('error', (err) => {
        reject(err);
      });

      // Gửi buffer ảnh vào stdin
      py.stdin.write(inputBuffer);
      py.stdin.end();
    });

    // Trả về trực tiếp binary PNG stream, giải phóng bộ nhớ RAM ngay lập tức
    return new NextResponse(new Uint8Array(resultBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'X-AI-Engine': 'RMBG-1.4-ONNX-In-Memory-Zero-Storage'
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Có lỗi xảy ra trong quá trình nhận diện và tách nền AI.' },
      { status: 500 }
    );
  }
}
