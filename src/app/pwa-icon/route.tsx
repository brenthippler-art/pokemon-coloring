import { ImageResponse } from "next/og";
import AppIcon from "@/components/AppIcon";

export function GET(request: Request) {
  const requested = new URL(request.url).searchParams.get("size");
  const size = requested === "192" ? 192 : 512;

  return new ImageResponse(<AppIcon size={size} />, {
    width: size,
    height: size,
  });
}