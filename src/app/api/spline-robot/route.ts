import { NextResponse } from 'next/server';

const SPLINE_ROBOT_URL = 'https://my.spline.design/robot-50gMcv1Aiwvy8NCUQiK4d3Y9/';
const ROBOT_PREVIEW_URL = 'https://community-filepreview.spline.design/webp-90/8cfb6748-f3dd-44dd-89fb-f46c7ab4186e.webp';

export async function GET() {
  try {
    const response = await fetch(SPLINE_ROBOT_URL, {
      next: { revalidate: 60 * 60 },
    });

    if (!response.ok) {
      throw new Error(`Spline returned ${response.status}`);
    }

    let html = await response.text();

    html = html
      .replace(/<a class="spline-watermark"[\s\S]*?<\/a>/, '')
      .replace(
        '</style>',
        `
          .spline-watermark { display: none !important; pointer-events: none !important; }
          body::before {
            content: "";
            position: fixed;
            inset: 0;
            z-index: -1;
            background: radial-gradient(circle at 50% 45%, rgba(16, 163, 127, 0.18), transparent 44%), #070a0d;
          }
        </style>`
      );

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    const fallbackHtml = `<!doctype html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            html, body { height: 100%; margin: 0; overflow: hidden; background: #070a0d; }
            body {
              display: grid;
              place-items: center;
              background:
                radial-gradient(circle at 50% 45%, rgba(16, 163, 127, 0.22), transparent 45%),
                #070a0d;
            }
            img { width: 100%; height: 100%; object-fit: cover; opacity: .92; }
          </style>
        </head>
        <body>
          <img src="${ROBOT_PREVIEW_URL}" alt="GENKUB robot preview" />
        </body>
      </html>`;

    return new NextResponse(fallbackHtml, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
}
