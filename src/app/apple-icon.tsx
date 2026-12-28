import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0000ff",
        }}
      >
        <svg viewBox="0 0 64 64" width="136" height="136">
          <g fill="#ffffff">
            <rect x="11" y="30" width="42" height="20" rx="2" />
            <rect x="11" y="26" width="9" height="10" />
            <rect x="11" y="21" width="3" height="5" />
            <rect x="17" y="21" width="3" height="5" />
            <rect x="44" y="26" width="9" height="10" />
            <rect x="44" y="21" width="3" height="5" />
            <rect x="50" y="21" width="3" height="5" />
            <rect x="23" y="18" width="18" height="20" />
            <rect x="23" y="13" width="4" height="5" />
            <rect x="30" y="13" width="4" height="5" />
            <rect x="37" y="13" width="4" height="5" />
          </g>
          <g fill="#0000ff">
            <path d="M27 50 L27 41 A5 5 0 0 1 37 41 L37 50 Z" />
            <rect x="30" y="23" width="4" height="6.5" rx="2" />
            <rect x="14.2" y="33" width="2.6" height="6" rx="1.3" />
            <rect x="47.2" y="33" width="2.6" height="6" rx="1.3" />
          </g>
        </svg>
      </div>
    ),
    { ...size }
  );
}
