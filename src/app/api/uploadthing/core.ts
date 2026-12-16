import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getCurrentUser } from "@/lib/auth-utils";
import { MAX_PHOTOS_PER_LISTING } from "@/lib/constants";

const f = createUploadthing();

export const ourFileRouter = {
  listingPhotos: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: MAX_PHOTOS_PER_LISTING,
    },
  })
    .middleware(async () => {
      const user = await getCurrentUser();
      if (!user) {
        throw new UploadThingError("Unauthorized");
      }
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return {
        uploadedBy: metadata.userId,
        url: file.ufsUrl,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
