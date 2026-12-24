import { NextResponse } from "next/server";

export const runtime = "edge";

async function callCounterApi(path: "" | "/up"): Promise<number> {
  const {
    COUNTERAPI_WORKSPACE: workspace,
    COUNTERAPI_COUNTER: counter,
    COUNTERAPI_TOKEN: token,
  } = process.env;
  if (!workspace || !counter || !token) {
    throw new Error("Missing CounterAPI env vars");
  }
  const res = await fetch(
    `https://api.counterapi.dev/v2/${workspace}/${counter}${path}`,
    { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
  );
  if (!res.ok) {
    throw new Error(`counterapi ${res.status}: ${await res.text()}`);
  }
  const { data } = (await res.json()) as {
    data?: { up_count?: number; count?: number; value?: number };
  };
  return Number(data?.up_count ?? data?.count ?? data?.value ?? 0);
}

/** Counts the visit; falls back to the current count, then to 0. */
export async function POST() {
  try {
    return NextResponse.json({ count: await callCounterApi("/up") });
  } catch (error) {
    console.error("Error incrementing visitor count:", error);
    return GET();
  }
}

export async function GET() {
  try {
    return NextResponse.json({ count: await callCounterApi("") });
  } catch (error) {
    console.error("Error reading visitor count:", error);
    return NextResponse.json({ count: 0 });
  }
}
