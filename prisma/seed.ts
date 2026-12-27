import { loadEnvConfig } from "@next/env";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  GenderPreference,
  ListingStatus,
  ListingType,
  PrismaClient,
  RoomType,
  UserRole,
} from "../src/generated/prisma/client";
import { normalizePostgresConnectionString } from "../src/lib/env";

loadEnvConfig(process.cwd());

function getConnectionUrl(): string {
  const url = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Configure your PostgreSQL connection string in .env before running db:seed."
    );
  }
  return normalizePostgresConnectionString(url);
}

function createSeedPrismaClient(): PrismaClient {
  const connectionString = getConnectionUrl();
  if (
    connectionString.startsWith("prisma+postgres://") ||
    connectionString.startsWith("prisma://")
  ) {
    return new PrismaClient({ accelerateUrl: connectionString });
  }
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function daysFromTodayUtc(daysOffset: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysOffset)
  );
}

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

interface SeedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface SeedListing {
  id: string;
  userId: string;
  type: ListingType;
  title: string;
  description: string;
  area: string;
  rent: number;
  deposit: number;
  roomType: RoomType;
  availableFromOffsetDays: number;
  genderPreference: GenderPreference;
  tags: string[];
  whatsapp: string | null;
  telegram: string | null;
  status: ListingStatus;
  reportCount: number;
  createdHoursAgo: number;
}

interface SeedReport {
  listingId: string;
  reporterId: string;
  reason: string;
}

const SEED_USERS: SeedUser[] = [
  {
    id: "seed_u_1",
    name: "Aarav Sharma",
    email: "aarav.sharma@wannabeflatmate.test",
    role: "USER",
  },
  {
    id: "seed_u_2",
    name: "Ananya Nair",
    email: "ananya.nair@wannabeflatmate.test",
    role: "USER",
  },
  {
    id: "seed_u_3",
    name: "Rohan Deshmukh",
    email: "rohan.deshmukh@wannabeflatmate.test",
    role: "USER",
  },
  {
    id: "seed_u_4",
    name: "Sneha Kulkarni",
    email: "sneha.kulkarni@wannabeflatmate.test",
    role: "USER",
  },
  {
    id: "seed_u_5",
    name: "Vikram Reddy",
    email: "vikram.reddy@wannabeflatmate.test",
    role: "USER",
  },
  {
    id: "seed_u_6",
    name: "Meera Krishnan",
    email: "meera.krishnan@wannabeflatmate.test",
    role: "USER",
  },
  {
    id: "seed_u_7",
    name: "Karthik Gowda",
    email: "karthik.gowda@wannabeflatmate.test",
    role: "USER",
  },
  {
    id: "seed_u_8",
    name: "Divya Verma",
    email: "divya.verma@wannabeflatmate.test",
    role: "USER",
  },
];

const SEED_LISTINGS: SeedListing[] = [
  {
    id: "seed_blr_01",
    userId: "seed_u_1",
    type: "OFFERING",
    title: "Sunny private room in 3BHK gated society, Koramangala 4th Block",
    description:
      "Replacing a flatmate moving to Mumbai. Fully set-up kitchen with cook & maid already sorted, 24/7 power backup, high-speed ACT fibernet (split 3 ways). Walkable to Sony World Signal and BDA Complex.",
    area: "Koramangala",
    rent: 22000,
    deposit: 60000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 3,
    genderPreference: "ANY",
    tags: ["WFH", "non-smoker", "furnished", "attached-bath", "maid-available"],
    whatsapp: "+919800000001",
    telegram: "aarav_blr",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 1,
  },
  {
    id: "seed_blr_02",
    userId: "seed_u_2",
    type: "OFFERING",
    title: "Spacious furnished room near Indiranagar metro (100ft Road)",
    description:
      "Bright bedroom with dedicated wardrobe and attached balcony in a quiet lane off 12th Main, Indiranagar. Two working women in product & design live here. Cook visits every morning; strict non-smoker flat.",
    area: "Indiranagar",
    rent: 28500,
    deposit: 80000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 7,
    genderPreference: "FEMALE",
    tags: ["non-smoker", "chill", "techie", "furnished", "attached-bath", "cook-available"],
    whatsapp: "+919800000002",
    telegram: "ananya_nair_blr",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 3,
  },
  {
    id: "seed_blr_03",
    userId: "seed_u_3",
    type: "SEEKING",
    title: "Backend SDE moving to BLR looking for private room in HSR Sector 2",
    description:
      "Joining a SaaS team near HSR 27th Main next month. Tidy, quiet during weekday work calls, happy to split maid/cook/Wi-Fi. Looking for a private room (attached bath preferred) in a friendly 2BHK or 3BHK.",
    area: "HSR Layout",
    rent: 18000,
    deposit: 50000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 10,
    genderPreference: "MALE",
    tags: ["techie", "WFH", "non-smoker", "non-veg", "chill"],
    whatsapp: "+919800000003",
    telegram: "rohan_codes",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 6,
  },
  {
    id: "seed_blr_04",
    userId: "seed_u_4",
    type: "OFFERING",
    title: "Private room with balcony in Prestige Shantiniketan, Whitefield",
    description:
      "Gated society with gym, pool, and supermarket inside campus. 10 mins from ITPL and Hoodi metro station. Maid + cook come daily; ideal for folks working in Whitefield/KR Puram.",
    area: "Whitefield",
    rent: 17500,
    deposit: 45000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 1,
    genderPreference: "ANY",
    tags: ["gated-society", "WFH", "techie", "cook-available", "maid-available"],
    whatsapp: "+919800000004",
    telegram: null,
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 10,
  },
  {
    id: "seed_blr_05",
    userId: "seed_u_5",
    type: "OFFERING",
    title: "Budget twin-sharing room near Udupi Garden, BTM 2nd Stage",
    description:
      "Easy commute toward Silk Board, Koramangala, and JP Nagar. Shared large room with two single beds, study desks, and washing machine. Great option for freshers settling into Bangalore on a budget.",
    area: "BTM Layout",
    rent: 9500,
    deposit: 20000,
    roomType: "SHARED",
    availableFromOffsetDays: 0,
    genderPreference: "MALE",
    tags: ["fresher", "veg", "non-smoker", "semi-furnished", "no-curfew"],
    whatsapp: "+919800000005",
    telegram: "vikram_btm",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 14,
  },
  {
    id: "seed_blr_06",
    userId: "seed_u_6",
    type: "SEEKING",
    title: "Looking for a single room in a 2BHK/3BHK near Ecospace, Bellandur",
    description:
      "Hybrid schedule (3 days office in Bellandur Ecospace). Vegetarian, clean shared spaces, chill vibe. Prefer a gated apartment with basic kitchen setup and zero brokerage.",
    area: "Bellandur",
    rent: 19000,
    deposit: 50000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 15,
    genderPreference: "FEMALE",
    tags: ["techie", "WFH", "veg", "non-smoker", "gated-society"],
    whatsapp: null,
    telegram: "meera_blr",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 18,
  },
  {
    id: "seed_blr_07",
    userId: "seed_u_7",
    type: "OFFERING",
    title: "Master bedroom in 2BHK flat off Sarjapur Road near Wipro Gate",
    description:
      "Airy 2nd floor flat with dedicated covered two-wheeler parking, attached washroom, geyser, and RO purifier. No owner interference and no curfew. Looking for an easygoing working professional.",
    area: "Sarjapur Road",
    rent: 16500,
    deposit: 40000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 5,
    genderPreference: "MALE",
    tags: ["attached-bath", "techie", "non-veg", "chill", "no-curfew"],
    whatsapp: "+919800000007",
    telegram: "karthik_g",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 22,
  },
  {
    id: "seed_blr_08",
    userId: "seed_u_3",
    type: "SEEKING",
    title: "2026 grad joining fintech startup seeking shared flat in Koramangala",
    description:
      "Just graduated and starting my first job near 80ft Road, Koramangala. Open to either a twin-sharing room or teaming up to rent a 2BHK/3BHK together with other freshers.",
    area: "Koramangala",
    rent: 11000,
    deposit: 25000,
    roomType: "SHARED",
    availableFromOffsetDays: 2,
    genderPreference: "MALE",
    tags: ["fresher", "techie", "non-smoker", "chill"],
    whatsapp: "+919800000008",
    telegram: "rohan_fresher",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 26,
  },
  {
    id: "seed_blr_09",
    userId: "seed_u_1",
    type: "OFFERING",
    title: "Quiet private room near Infosys Gate, Electronic City Phase 1",
    description:
      "Walking distance to Electronic City Metro & Infosys Gate 2. Calm residential street, fridge, washing machine, and Airtel Fiber installed. Ideal for folks working in E-City Phase 1 or Phase 2.",
    area: "Electronic City",
    rent: 13000,
    deposit: 30000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 4,
    genderPreference: "ANY",
    tags: ["WFH", "semi-furnished", "no-curfew", "veg"],
    whatsapp: "+919800000009",
    telegram: null,
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 30,
  },
  {
    id: "seed_blr_10",
    userId: "seed_u_8",
    type: "OFFERING",
    title: "Peaceful independent floor room in Jayanagar 4th Block",
    description:
      "Tree-lined quiet road 5 minutes from Jayanagar metro and Cool Joint. Vegetarian kitchen, washing machine, inverter backup, and friendly female flatmate working at a biotech firm.",
    area: "Jayanagar",
    rent: 16000,
    deposit: 40000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 12,
    genderPreference: "FEMALE",
    tags: ["veg", "non-smoker", "furnished", "no-curfew"],
    whatsapp: "+919800000010",
    telegram: "divya_jnr",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 34,
  },
  {
    id: "seed_blr_11",
    userId: "seed_u_2",
    type: "SEEKING",
    title: "Product designer seeking bright room around Indiranagar or Domlur",
    description:
      "Looking for a well-lit private room with good desk space for remote workdays. Pet friendly (don't own one yet, love dogs/cats). Ready to move in within the next two weeks.",
    area: "Indiranagar",
    rent: 26000,
    deposit: 75000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 14,
    genderPreference: "ANY",
    tags: ["WFH", "pet-friendly", "chill", "furnished"],
    whatsapp: "+919800000011",
    telegram: "ananya_design",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 40,
  },
  {
    id: "seed_blr_12",
    userId: "seed_u_4",
    type: "OFFERING",
    title: "Walkable to EGL: sunlit room in cozy 2BHK flat, Domlur",
    description:
      "10-minute walk to Embassy Golf Links and quick cab access to Indiranagar & Koramangala. Full setup with dishwasher, washing machine, and reliable cook for North/South Indian meals.",
    area: "Domlur",
    rent: 21000,
    deposit: 55000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 8,
    genderPreference: "ANY",
    tags: ["techie", "WFH", "cook-available", "maid-available"],
    whatsapp: "+919800000012",
    telegram: "sneha_domlur",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 46,
  },
  {
    id: "seed_blr_13",
    userId: "seed_u_6",
    type: "OFFERING",
    title: "Twin sharing room near Spice Garden bus stop, Marathahalli",
    description:
      "Clean, well-ventilated 2BHK shared apartment close to ORR buses and cafes. Includes bed, mattress, almirah, gas connection, and weekly maid service. Zero brokerage direct owner lease.",
    area: "Marathahalli",
    rent: 9000,
    deposit: 20000,
    roomType: "SHARED",
    availableFromOffsetDays: 1,
    genderPreference: "FEMALE",
    tags: ["fresher", "non-smoker", "cook-available", "semi-furnished"],
    whatsapp: "+919800000013",
    telegram: null,
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 52,
  },
  {
    id: "seed_blr_14",
    userId: "seed_u_5",
    type: "SEEKING",
    title: "Cloud engineer looking for 1 room in gated flat near Hope Farm",
    description:
      "Work in ITPL 4 days/week. Looking for a private room in Whitefield, Hoodi, or Brookefield with covered parking for a bike and reliable power backup.",
    area: "Whitefield",
    rent: 17000,
    deposit: 45000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 18,
    genderPreference: "MALE",
    tags: ["techie", "non-veg", "gated-society", "WFH"],
    whatsapp: "+919800000014",
    telegram: "vikram_cloud",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 60,
  },
  {
    id: "seed_blr_15",
    userId: "seed_u_7",
    type: "OFFERING",
    title: "Pet-friendly 3BHK flatmate needed in JP Nagar 7th Phase",
    description:
      "We have one lazy golden retriever who loves guests. Spacious ground-floor apartment with garden patio, modular kitchen, and two chill flatmates working in startups.",
    area: "JP Nagar",
    rent: 15500,
    deposit: 35000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 6,
    genderPreference: "ANY",
    tags: ["pet-friendly", "chill", "non-veg", "semi-furnished", "no-curfew"],
    whatsapp: "+919800000015",
    telegram: "karthik_jpn",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 68,
  },
  {
    id: "seed_blr_16",
    userId: "seed_u_1",
    type: "OFFERING",
    title: "Private room near AECS Layout & Brookfield Hospital",
    description:
      "Great food joints all around AECS Layout. Room includes wardrobe, cot, attached bathroom, and shared washing machine + geyser. Cook charges split equally (~₹2,500/mo).",
    area: "Brookefield",
    rent: 14500,
    deposit: 35000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 2,
    genderPreference: "MALE",
    tags: ["techie", "non-smoker", "cook-available", "maid-available"],
    whatsapp: "+919800000016",
    telegram: null,
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 74,
  },
  {
    id: "seed_blr_17",
    userId: "seed_u_8",
    type: "SEEKING",
    title: "Moving close to Manyata Tech Park — need single room in Hebbal",
    description:
      "Joining an analytics team at Manyata Tech Park. Looking for an affordable private room around Hebbal, Nagawara, or Kalyan Nagar with easy morning commute.",
    area: "Hebbal",
    rent: 16000,
    deposit: 40000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 21,
    genderPreference: "ANY",
    tags: ["techie", "fresher", "non-smoker", "veg"],
    whatsapp: null,
    telegram: "divya_hebbal",
    status: "ACTIVE",
    reportCount: 0,
    createdHoursAgo: 80,
  },
  {
    id: "seed_blr_18",
    userId: "seed_u_4",
    type: "OFFERING",
    title: "Ensuite room in 3BHK flat near HSR BDA Complex (Filled sample)",
    description:
      "Sample listing marked FILLED so you can verify that filled listings drop out of the default homepage feed while still showing a FILLED badge on their direct URL.",
    area: "HSR Layout",
    rent: 20000,
    deposit: 50000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 0,
    genderPreference: "FEMALE",
    tags: ["furnished", "attached-bath", "chill", "non-smoker"],
    whatsapp: "+919800000018",
    telegram: "sneha_hsr",
    status: "FILLED",
    reportCount: 0,
    createdHoursAgo: 90,
  },
  {
    id: "seed_blr_19",
    userId: "seed_u_5",
    type: "OFFERING",
    title: "Room near HRBR Layout 2nd Block, Kalyan Nagar (Reported sample)",
    description:
      "Sample ACTIVE listing with 2 existing user reports for testing the /admin queue and the 3-report auto-hide threshold. Submitting 1 more report flips status to HIDDEN automatically.",
    area: "Kalyan Nagar",
    rent: 14000,
    deposit: 30000,
    roomType: "PRIVATE",
    availableFromOffsetDays: 9,
    genderPreference: "ANY",
    tags: ["semi-furnished", "chill", "no-curfew"],
    whatsapp: "+919800000019",
    telegram: "vikram_knr",
    status: "ACTIVE",
    reportCount: 2,
    createdHoursAgo: 96,
  },
  {
    id: "seed_blr_20",
    userId: "seed_u_7",
    type: "SEEKING",
    title: "Shared flatmate search off Bannerghatta Road (Auto-hidden sample)",
    description:
      "Sample auto-HIDDEN listing with 3 unique reports so admins can test Restore listing (clears reports & returns to ACTIVE), Delete, or Ban user on /admin.",
    area: "Bannerghatta Road",
    rent: 8500,
    deposit: 15000,
    roomType: "SHARED",
    availableFromOffsetDays: 5,
    genderPreference: "ANY",
    tags: ["fresher", "semi-furnished"],
    whatsapp: "+919800000020",
    telegram: null,
    status: "HIDDEN",
    reportCount: 3,
    createdHoursAgo: 108,
  },
];

const SEED_REPORTS: SeedReport[] = [
  {
    listingId: "seed_blr_19",
    reporterId: "seed_u_2",
    reason: "Broker / commercial agency: Asking for brokerage fee over call",
  },
  {
    listingId: "seed_blr_19",
    reporterId: "seed_u_6",
    reason: "Misleading price or photos: Listed rent does not include mandatory charges",
  },
  {
    listingId: "seed_blr_20",
    reporterId: "seed_u_1",
    reason: "Spam or duplicate listing",
  },
  {
    listingId: "seed_blr_20",
    reporterId: "seed_u_3",
    reason: "Scam / suspicious token money request",
  },
  {
    listingId: "seed_blr_20",
    reporterId: "seed_u_8",
    reason: "Invalid or unreachable contact details",
  },
];

async function main() {
  const prisma = createSeedPrismaClient();

  try {
    console.log("Seeding wannabeflatmate database with Bangalore sample data...");

    for (const user of SEED_USERS) {
      await prisma.user.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          role: user.role,
          banned: false,
          bannedAt: null,
        },
        create: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    }

    for (const item of SEED_LISTINGS) {
      const availableFrom = daysFromTodayUtc(item.availableFromOffsetDays);
      const createdAt = hoursAgo(item.createdHoursAgo);

      await prisma.listing.upsert({
        where: { id: item.id },
        update: {
          userId: item.userId,
          type: item.type,
          title: item.title,
          description: item.description,
          area: item.area,
          rent: item.rent,
          deposit: item.deposit,
          roomType: item.roomType,
          availableFrom,
          genderPreference: item.genderPreference,
          tags: item.tags,
          photos: [],
          whatsapp: item.whatsapp,
          telegram: item.telegram,
          status: item.status,
          reportCount: item.reportCount,
        },
        create: {
          id: item.id,
          userId: item.userId,
          type: item.type,
          title: item.title,
          description: item.description,
          area: item.area,
          rent: item.rent,
          deposit: item.deposit,
          roomType: item.roomType,
          availableFrom,
          genderPreference: item.genderPreference,
          tags: item.tags,
          photos: [],
          whatsapp: item.whatsapp,
          telegram: item.telegram,
          status: item.status,
          reportCount: item.reportCount,
          createdAt,
        },
      });
    }

    for (const report of SEED_REPORTS) {
      await prisma.report.upsert({
        where: {
          listingId_reporterId: {
            listingId: report.listingId,
            reporterId: report.reporterId,
          },
        },
        update: {
          reason: report.reason,
        },
        create: {
          listingId: report.listingId,
          reporterId: report.reporterId,
          reason: report.reason,
        },
      });
    }

    const counts = await prisma.listing.groupBy({
      by: ["status"],
      where: { id: { startsWith: "seed_blr_" } },
      _count: true,
    });

    console.log("Seed complete!");
    console.log("Seeded users:", SEED_USERS.length);
    console.log("Seeded listings:", SEED_LISTINGS.length, counts);
    console.log("Seeded moderation reports:", SEED_REPORTS.length);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
