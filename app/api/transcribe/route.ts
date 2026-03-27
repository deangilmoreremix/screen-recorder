import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  console.log("Transcription endpoint called");

  try {
    const data = await request.arrayBuffer();

    if (!data || data.byteLength === 0) {
      return NextResponse.json(
        { error: "No audio data provided" },
        { status: 400 }
      );
    }

    const mockResponse = {
      text: "This is a mock transcription response.",
      segments: [
        { start: 0.0, end: 1.5, text: "This is a mock" },
        { start: 1.5, end: 3.2, text: "transcription response." },
      ],
    };

    console.log("Mock transcription response:", mockResponse);

    return NextResponse.json(mockResponse);
  } catch (error) {
    console.error("Transcription error:", error);
    return NextResponse.json(
      { error: "Failed to transcribe audio" },
      { status: 500 }
    );
  }
}
