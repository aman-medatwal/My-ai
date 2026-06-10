import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'src/data/users.json');

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Please fill all required fields.' }, { status: 400 });
    }

    // Read existing users
    let users = [];
    if (fs.existsSync(dbPath)) {
      const rawData = fs.readFileSync(dbPath, 'utf-8');
      users = JSON.parse(rawData || '[]');
    }

    // Check if user already exists
    const userExists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (userExists) {
      return NextResponse.json({ error: 'User with this email already exists.' }, { status: 400 });
    }

    // Create and save new user
    const newUser = {
      name,
      email: email.toLowerCase(),
      password, // In a production app, we would hash this using bcrypt, but plain text matches user requirements
      createdAt: Date.now()
    };

    users.push(newUser);
    fs.writeFileSync(dbPath, JSON.stringify(users, null, 2));

    // Return successfully created user (excluding password)
    return NextResponse.json({
      message: 'Signup successful!',
      user: { name: newUser.name, email: newUser.email }
    });
  } catch (error: any) {
    console.error('Signup Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
