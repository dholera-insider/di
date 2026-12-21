import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const secret = request.nextUrl.searchParams.get('secret');
  const responseOptions = { headers: { 'Cache-Control': 'no-store' } };
  
  // Security check
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ message: 'Invalid secret' }, { ...responseOptions, status: 401 });
  }

  try {
    // Refresh articles, events, the sitemap, and Mega Projects images together.
    revalidateTag('posts');
    revalidateTag('updates');
    
    return NextResponse.json({ revalidated: true, now: Date.now() }, responseOptions);
  } catch (err) {
    return NextResponse.json({ message: 'Error revalidating' }, { ...responseOptions, status: 500 });
  }
}
