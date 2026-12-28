import {
  APP_NAME,
  APP_TAGLINE,
  CREATOR_HANDLE,
} from "@/lib/constants";
import {
  formatCalendarDateDisplay,
  formatGenderLabel,
  formatInr,
  formatRoomTypeLabel,
} from "@/lib/format";
import type {
  GenderPreference,
  ListingStatus,
  ListingType,
  RoomType,
} from "@/types";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export interface OgListingCardProps {
  type: ListingType;
  status: ListingStatus;
  title: string;
  area: string;
  rent: number;
  roomType: RoomType;
  availableFrom: Date;
  genderPreference: GenderPreference;
}

function truncateText(text: string, maxLength: number): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function BrandMark() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 48,
          height: 48,
          borderRadius: 12,
          background: "#0000ff",
        }}
      >
        <svg viewBox="0 0 64 64" width="48" height="48">
          <rect width="64" height="64" rx="14" fill="#0000ff" />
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
      <div
        style={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 24,
            fontWeight: 700,
            color: "#09091a",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            fontStyle: "italic",
          }}
        >
          {APP_NAME}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 15,
            color: "#4b5066",
          }}
        >
          Bangalore Flatmates & Rooms · Free & Zero Brokers
        </div>
      </div>
    </div>
  );
}

export function OgHomeCard() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#ffffff",
        backgroundImage:
          "radial-gradient(circle at 88% 12%, rgba(0, 0, 255, 0.14), rgba(255, 255, 255, 0) 52%)",
        padding: "56px 64px",
        color: "#09091a",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(0, 0, 255, 0.08)",
            border: "1px solid rgba(0, 0, 255, 0.28)",
            color: "#0000ff",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.04em",
          }}
        >
          ALL OF BANGALORE · 100% FREE · NO BROKERS
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
          maxWidth: 980,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: "#09091a",
          }}
        >
          Find your Bangalore flatmate without broker spam.
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 27,
            lineHeight: 1.38,
            color: "#4b5066",
          }}
        >
          {APP_TAGLINE}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 14,
            marginTop: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "#0000ff",
              color: "#ffffff",
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            I have a room / flat
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "#f0f2ff",
              border: "1px solid rgba(0, 0, 255, 0.28)",
              color: "#0000ff",
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            I need a room / flatmate
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "#f4f5fa",
              border: "1px solid rgba(0, 0, 255, 0.14)",
              color: "#4b5066",
              fontSize: 18,
            }}
          >
            Koramangala · Indiranagar · HSR · Whitefield · BTM
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(0, 0, 255, 0.16)",
          paddingTop: 26,
        }}
      >
        <BrandMark />
        <div
          style={{
            display: "flex",
            fontSize: 18,
            color: "#4b5066",
          }}
        >
          {`Built by ${CREATOR_HANDLE}`}
        </div>
      </div>
    </div>
  );
}

export function OgListingCard(props: OgListingCardProps) {
  const isOffering = props.type === "OFFERING";
  const typeLabel = isOffering
    ? "I HAVE A ROOM / FLAT"
    : "I NEED A ROOM / FLATMATE";
  const roomLabel = formatRoomTypeLabel(props.roomType);
  const rentText = `₹${formatInr(props.rent)}`;
  const moveInText = formatCalendarDateDisplay(props.availableFrom);
  const genderText = formatGenderLabel(props.genderPreference);
  const displayTitle = truncateText(props.title, 88);
  const displayArea = truncateText(props.area, 38);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#ffffff",
        backgroundImage: isOffering
          ? "radial-gradient(circle at 90% 10%, rgba(0, 0, 255, 0.14), rgba(255, 255, 255, 0) 52%)"
          : "radial-gradient(circle at 90% 10%, rgba(0, 0, 255, 0.09), rgba(255, 255, 255, 0) 52%)",
        padding: "52px 60px",
        color: "#09091a",
      }}
    >
      {/* Top badges row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 999,
              backgroundColor: isOffering ? "#0000ff" : "#f0f2ff",
              border: isOffering ? "none" : "1px solid rgba(0, 0, 255, 0.35)",
              color: isOffering ? "#ffffff" : "#0000ff",
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            {typeLabel}
          </div>

          {props.status === "FILLED" ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 18px",
                borderRadius: 999,
                backgroundColor: "#fef3c7",
                border: "1px solid rgba(180, 83, 9, 0.35)",
                color: "#92400e",
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              FILLED
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 18px",
            borderRadius: 999,
            backgroundColor: "#f4f5fa",
            border: "1px solid rgba(0, 0, 255, 0.16)",
            color: "#4b5066",
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: "0.04em",
          }}
        >
          BANGALORE
        </div>
      </div>

      {/* Main Locality + Headline + Key Specs */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 28,
            fontWeight: 700,
            color: "#0000ff",
          }}
        >
          <div
            style={{
              display: "flex",
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: "#0000ff",
            }}
          />
          <span>{`${displayArea}, Bangalore`}</span>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 48,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.025em",
            color: "#09091a",
            maxWidth: 1060,
          }}
        >
          {displayTitle}
        </div>

        <div
          style={{
            display: "flex",
            gap: 18,
            marginTop: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "18px 26px",
              borderRadius: 16,
              backgroundColor: "#f5f6ff",
              border: "1px solid rgba(0, 0, 255, 0.18)",
              minWidth: 270,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 15,
                color: "#4b5066",
                letterSpacing: "0.04em",
              }}
            >
              {isOffering ? "MONTHLY RENT" : "MONTHLY BUDGET"}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 6,
                marginTop: 4,
              }}
            >
              <span
                style={{
                  fontSize: 38,
                  fontWeight: 700,
                  color: "#0000ff",
                }}
              >
                {rentText}
              </span>
              <span
                style={{
                  fontSize: 19,
                  color: "#4b5066",
                }}
              >
                /mo
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "18px 26px",
              borderRadius: 16,
              backgroundColor: "#f5f6ff",
              border: "1px solid rgba(0, 0, 255, 0.18)",
              minWidth: 240,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 15,
                color: "#4b5066",
                letterSpacing: "0.04em",
              }}
            >
              ROOM TYPE
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 700,
                color: "#09091a",
                marginTop: 6,
              }}
            >
              {roomLabel}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "18px 26px",
              borderRadius: 16,
              backgroundColor: "#f5f6ff",
              border: "1px solid rgba(0, 0, 255, 0.18)",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 15,
                color: "#4b5066",
                letterSpacing: "0.04em",
              }}
            >
              PREFERENCE & MOVE-IN
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 26,
                fontWeight: 700,
                color: "#09091a",
                marginTop: 8,
              }}
            >
              {`${genderText} · ${moveInText}`}
            </div>
          </div>
        </div>
      </div>

      {/* Footer brand bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(0, 0, 255, 0.16)",
          paddingTop: 24,
        }}
      >
        <BrandMark />
        <div
          style={{
            display: "flex",
            fontSize: 18,
            color: "#4b5066",
          }}
        >
          {CREATOR_HANDLE}
        </div>
      </div>
    </div>
  );
}
