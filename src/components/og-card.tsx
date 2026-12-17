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
          width: 44,
          height: 44,
          borderRadius: 12,
          background: "#e0533c",
          color: "#ffffff",
          fontSize: 22,
          fontWeight: 700,
        }}
      >
        W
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
            fontSize: 26,
            fontWeight: 700,
            color: "#fafafa",
            letterSpacing: "-0.02em",
          }}
        >
          {APP_NAME}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 15,
            color: "#a8a29e",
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
        backgroundColor: "#141110",
        backgroundImage:
          "radial-gradient(circle at 88% 12%, rgba(224, 83, 60, 0.28), rgba(20, 17, 16, 0) 52%)",
        padding: "56px 64px",
        color: "#fafaf9",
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
            backgroundColor: "rgba(224, 83, 60, 0.16)",
            border: "1px solid rgba(224, 83, 60, 0.45)",
            color: "#ff9a85",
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
            color: "#ffffff",
          }}
        >
          Find your Bangalore flatmate without broker spam.
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 27,
            lineHeight: 1.38,
            color: "#d6d3d1",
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
              backgroundColor: "#e0533c",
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
              backgroundColor: "#231f1d",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              color: "#f5f5f4",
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
              backgroundColor: "#1b1816",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "#a8a29e",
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
          borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          paddingTop: 26,
        }}
      >
        <BrandMark />
        <div
          style={{
            display: "flex",
            fontSize: 18,
            color: "#d6d3d1",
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
        backgroundColor: "#141110",
        backgroundImage: isOffering
          ? "radial-gradient(circle at 90% 10%, rgba(224, 83, 60, 0.28), rgba(20, 17, 16, 0) 52%)"
          : "radial-gradient(circle at 90% 10%, rgba(16, 185, 129, 0.24), rgba(20, 17, 16, 0) 52%)",
        padding: "52px 60px",
        color: "#fafaf9",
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
              backgroundColor: isOffering ? "#e0533c" : "#059669",
              color: "#ffffff",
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
                backgroundColor: "rgba(245, 158, 11, 0.18)",
                border: "1px solid rgba(245, 158, 11, 0.55)",
                color: "#fcd34d",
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
            backgroundColor: "#231f1d",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            color: "#d6d3d1",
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
            color: isOffering ? "#ff9a85" : "#6ee7b7",
          }}
        >
          <div
            style={{
              display: "flex",
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: isOffering ? "#e0533c" : "#10b981",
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
            color: "#ffffff",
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
              backgroundColor: "#1f1a18",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              minWidth: 270,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 15,
                color: "#a8a29e",
                letterSpacing: "0.04em",
              }}
            >
              MONTHLY RENT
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
                  color: "#ffffff",
                }}
              >
                {rentText}
              </span>
              <span
                style={{
                  fontSize: 19,
                  color: "#a8a29e",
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
              backgroundColor: "#1f1a18",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              minWidth: 240,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 15,
                color: "#a8a29e",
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
                color: "#ffffff",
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
              backgroundColor: "#1f1a18",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 15,
                color: "#a8a29e",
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
                color: "#f5f5f4",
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
          borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          paddingTop: 24,
        }}
      >
        <BrandMark />
        <div
          style={{
            display: "flex",
            fontSize: 18,
            color: "#d6d3d1",
          }}
        >
          {CREATOR_HANDLE}
        </div>
      </div>
    </div>
  );
}
