import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Dubai Scents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f7f1e9",
        }}
      >
        <img
          src="https://dubia-scents-1esf-five.vercel.app/images/brand/logo-mark.png"
          width={300}
          height={300}
          style={{ objectFit: "contain" }}
        />
        <div
          style={{
            marginTop: 10,
            fontSize: 72,
            letterSpacing: 14,
            color: "#9a5b3c",
            fontFamily: "serif",
          }}
        >
          DUBAI SCENTS
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 26,
            letterSpacing: 6,
            color: "#b08a4f",
          }}
        >
          WHEN SCENT BECOMES A MASTERPIECE
        </div>
      </div>
    ),
    { ...size }
  );
}
