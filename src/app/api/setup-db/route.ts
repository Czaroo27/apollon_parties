import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function GET() {
  try {
    // Uruchom prisma db push
    const { stdout, stderr } = await execAsync(
      "npx prisma db push --skip-generate",
    );

    return NextResponse.json({
      success: true,
      message: "Database schema created successfully!",
      stdout,
      stderr,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        stdout: error.stdout,
        stderr: error.stderr,
      },
      { status: 500 },
    );
  }
}
