import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import path from 'path';

export const alt = 'ProCoaching — Ngo Nguyen Thanh Dat • No Excuses - Just Lift';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  let portraitDataUri = '';
  try {
    const imgPath = path.join(process.cwd(), 'public', 'images', 'thanh-dat-original.jpg');
    const buf = await readFile(imgPath);
    portraitDataUri = `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch {
    portraitDataUri = '';
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#020617',
          color: '#ffffff',
          padding: '56px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%',
            width: portraitDataUri ? '60%' : '100%',
            paddingRight: '36px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                backgroundColor: '#10b981',
                color: '#020617',
                padding: '8px 18px',
                borderRadius: '999px',
                fontSize: '18px',
                fontWeight: 800,
                letterSpacing: '0.14em',
              }}
            >
              PROCOACHING • 1:1
            </div>
            <div
              style={{
                color: '#34d399',
                fontSize: '18px',
                fontWeight: 700,
                letterSpacing: '0.16em',
              }}
            >
              NO EXCUSES - JUST LIFT
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                fontSize: '54px',
                fontWeight: 900,
                lineHeight: 1.1,
                color: '#ffffff',
              }}
            >
              NGO NGUYEN THANH DAT
            </div>
            <div
              style={{
                fontSize: '26px',
                fontWeight: 600,
                lineHeight: 1.35,
                color: '#94a3b8',
              }}
            >
              Founder at ProCoaching • Science-based Lifter &amp; Nutrition &amp; Training Coach (3+ Years)
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '18px',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                padding: '14px 22px',
                borderRadius: '18px',
                fontSize: '20px',
                color: '#e2e8f0',
                fontWeight: 700,
              }}
            >
              Zalo: 0962.708.054
            </div>
            <div
              style={{
                backgroundColor: '#064e3b',
                border: '1px solid #10b981',
                padding: '14px 22px',
                borderRadius: '18px',
                fontSize: '20px',
                color: '#6ee7b7',
                fontWeight: 700,
              }}
            >
              Student Offer -20%
            </div>
          </div>
        </div>

        {portraitDataUri ? (
          <div
            style={{
              width: '38%',
              height: '100%',
              display: 'flex',
              borderRadius: '32px',
              overflow: 'hidden',
              border: '2px solid #1e293b',
              backgroundColor: '#000000',
            }}
          >
            <img
              src={portraitDataUri}
              alt="Ngo Nguyen Thanh Dat"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>
        ) : null}
      </div>
    ),
    {
      ...size,
    },
  );
}
