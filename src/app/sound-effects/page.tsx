import type { Metadata } from 'next';
import { getAllSoundEffects } from '@/lib/sfx/sfx-store';
import { SoundEffectsStudio } from '@/components/sfx/SoundEffectsStudio';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kho hiệu ứng âm thanh FREE - Nâng tầm đẳng cấp video | Học Làm Online',
  description:
    'Tuyển chọn 80 hiệu ứng âm thanh có lượt sử dụng cao nhất trên CapCut & TikTok: Đang thịnh hành, ASMR, Lướt chuyển cảnh, Meme & Điện ảnh. Nghe thử, tải MP3/WAV và AI tìm âm thanh.',
  keywords: [
    'kho hiệu ứng âm thanh free',
    'sound effects studio',
    'hiệu ứng âm thanh dựng video',
    'tải sfx miễn phí',
    'âm thanh tiktok capcut',
    'học làm online',
  ],
  alternates: { canonical: '/sound-effects' },
};

export default async function SoundEffectsStudioPage() {
  const all = await getAllSoundEffects(false);
  const firstReady = all.find((s) => Boolean(s.audioUrl)) || all[0] || null;
  return <SoundEffectsStudio initialReadySample={firstReady} />;
}
