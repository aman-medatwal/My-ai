import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'src/data/users.json');

export async function POST(req: NextRequest) {
  try {
    const { name, email, googleId } = await req.json();

    if (!email || !name) {
      return NextResponse.json({ error: 'Invalid Google account data.' }, { status: 400 });
    }

    // Read existing users
    let users = [];
    if (fs.existsSync(dbPath)) {
      const rawData = fs.readFileSync(dbPath, 'utf-8');
      users = JSON.parse(rawData || '[]');
    }

    // Check if user already exists
    let user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // If user doesn't exist, automatically sign them up!
      user = {
        name,
        email: email.toLowerCase(),
        googleId: googleId || `google-${Date.now()}`,
        isGoogleUser: true,
        createdAt: Date.now()
      };
      users.push(user);
      fs.writeFileSync(dbPath, JSON.stringify(users, null, 2));
    }

    // Return successfully logged in Google user details
    return NextResponse.json({
      message: 'Google Login successful!',
      user: { name: user.name, email: user.email }
    });
  } catch (error: any) {
    console.error('Google Auth Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
