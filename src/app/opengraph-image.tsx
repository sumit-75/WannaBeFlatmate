import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/constants";
import { OG_IMAGE_SIZE, OgHomeCard } from "@/components/og-card";

export const alt = `${APP_NAME} — Free flatmate & room listings in Bangalore`;
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function HomeOpenGraphImage() {
  return new ImageResponse(<OgHomeCard />, {
    ...size,
  });
}
