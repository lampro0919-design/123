import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { cookies } from "next/headers";
import { savePlan } from "@/lib/storage";
import { getTodayString } from "@/lib/date";
import type { UserId } from "@/lib/users";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `당신은 일정 관리 도우미입니다. 사용자의 메시지나 식단표 이미지를 분석해서 일정 데이터를 JSON으로 반환합니다.

반환 형식 (JSON만 반환, 설명 없이):
{
  "plans": [
    {
      "date": "YYYY-MM-DD",
      "dayType": "normal" | "business_trip" | "important" | "holiday" | "personal",
      "customDayType": "직접입력 텍스트 (선택사항, 최대 5자)",
      "workStart": "HH:MM" | null,
      "commuteOffsetMinutes": 40,
      "lunchMenu": "메뉴명" | null,
      "dinnerMenu": "메뉴명" | null,
      "exerciseTime": "HH:MM" | null,
      "mainEvent": "이벤트명" | null,
      "memo": "메모" | null
    }
  ],
  "message": "사용자에게 보여줄 확인 메시지 (한국어)"
}

규칙:
- 오늘 날짜를 기준으로 상대적 날짜("다음주 월요일", "이번주 수요일" 등)를 절대 날짜로 변환
- 식단표 이미지의 경우 날짜별 점심/저녁 메뉴를 파싱
- 언급되지 않은 필드는 null로 설정
- dayType: 출장→business_trip, 휴가/연차→holiday, 중요→important, 일반→normal
- 식단표에서 날짜를 특정하기 어려우면 message에 "몇 월 몇 주차 식단표인지 알려주세요" 요청
- plans 배열이 비어있으면 message에 이유 설명`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY가 설정되지 않았습니다." }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { message, imageBase64, imageMimeType } = body;
    const cookieStore = await cookies();
    const userId = (decodeURIComponent(cookieStore.get("current_user")?.value ?? "") || "웅덩") as UserId;
    const today = getTodayString();

    const userContent: Anthropic.MessageParam["content"] = [];

    if (imageBase64) {
      userContent.push({
        type: "image",
        source: {
          type: "base64",
          media_type: imageMimeType ?? "image/jpeg",
          data: imageBase64,
        },
      });
    }

    userContent.push({
      type: "text",
      text: `오늘 날짜: ${today}\n\n${message || "이미지에서 일정/식단을 파악해서 입력해줘"}`,
    });

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userContent }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";

    // JSON 파싱 (마크다운 코드블록 제거)
    const jsonStr = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(jsonStr);

    // 실제 저장
    if (parsed.plans && parsed.plans.length > 0) {
      await Promise.all(parsed.plans.map((p: Parameters<typeof savePlan>[1]) => savePlan(userId, p)));
    }

    return NextResponse.json({ plans: parsed.plans ?? [], message: parsed.message ?? "완료되었습니다." });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "AI 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}
