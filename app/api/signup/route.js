
import { NextResponse } from "next/server";
import { authLimited } from "@/lib/login-limit";
import User from "@/lib/models/User";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { name, email, password } = (await request.json().catch(() => null)) ?? {};

    // Validate required fields
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
        typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.length > 254 || !emailRegex.test(email.trim())) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    // Check password length
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      return NextResponse.json(
        { success: false, message: "Use a password of at least 8 characters and at most 72 bytes." },
        { status: 400 }
      );
    }

    if (await authLimited("signup",email)) return Response.json({message:"Too many attempts. Try again later."},{status:429});
    await User.init();

    // Check if user already exists
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email already registered." },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully!",
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ success: false, message: "Email already registered." }, { status: 409 });
    }
    console.error("Signup API error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong during signup." },
      { status: 500 }
    );
  }
}
