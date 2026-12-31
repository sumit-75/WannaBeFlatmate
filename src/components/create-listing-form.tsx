"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Building2,
  Loader2,
  Send,
  UserSearch,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { createListingAction, editListingAction } from "@/actions/listings";
import {
  BANGALORE_AREAS,
  LISTING_DISCLAIMER,
  LISTING_TAGS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  listingFormSchema,
  type ListingFormValues,
} from "@/lib/validations/listing";
import { AreaCombobox } from "@/components/area-combobox";
import { PhotoUploader } from "@/components/photo-uploader";
import {
  InstagramIcon,
  LinkedinIcon,
  XBrandIcon,
} from "@/components/social-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const QUICK_AREAS = BANGALORE_AREAS.slice(0, 10);

interface ListingFormProps {
  mode?: "create" | "edit";
  listingId?: string;
  initialValues?: ListingFormValues;
  defaultDate: string;
  isUploadThingConfigured: boolean;
  disabled?: boolean;
}

export function ListingForm({
  mode = "create",
  listingId,
  initialValues,
  defaultDate,
  isUploadThingConfigured,
  disabled = false,
}: ListingFormProps) {
  const router = useRouter();

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    mode: "onTouched",
    shouldFocusError: true,
    defaultValues: initialValues ?? {
      type: "OFFERING",
      title: "",
      description: "",
      area: "",
      rent: 15000,
      deposit: 40000,
      roomType: "PRIVATE",
      availableFrom: defaultDate,
      genderPreference: "ANY",
      tags: [],
      photos: [],
      whatsapp: "",
      telegram: "",
      instagram: "",
      linkedin: "",
      xHandle: "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;
  const listingType = useWatch({
    control: form.control,
    name: "type",
  });
  const isSeeking = listingType === "SEEKING";
  const descriptionValue = useWatch({
    control: form.control,
    name: "description",
  });
  const selectedTags = useWatch({
    control: form.control,
    name: "tags",
  });
  const selectedArea = useWatch({
    control: form.control,
    name: "area",
  });
  const descriptionLength = descriptionValue.length;

  const toggleTag = (tag: string, checked: boolean) => {
    const current = form.getValues("tags");
    if (checked) {
      if (current.length >= 10) {
        toast.info("You can pick up to 10 tags.");
        return;
      }
      if (!current.includes(tag)) {
        form.setValue("tags", [...current, tag], {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
    } else {
      form.setValue(
        "tags",
        current.filter((item) => item !== tag),
        { shouldDirty: true, shouldValidate: true }
      );
    }
  };

  const onSubmit = async (values: ListingFormValues) => {
    const payload: ListingFormValues =
      values.type === "SEEKING"
        ? { ...values, photos: [] }
        : { ...values, instagram: "", linkedin: "", xHandle: "" };

    const result =
      mode === "edit" && listingId
        ? await editListingAction(listingId, payload)
        : await createListingAction(payload);

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          const message = messages?.[0];
          if (message) {
            form.setError(field as keyof ListingFormValues, {
              type: "server",
              message,
            });
          }
        }
      }
      toast.error(result.error);
      return;
    }

    if (mode === "edit") {
      toast.success("Listing updated!");
      router.push(`/listing/${encodeURIComponent(result.data.id)}`);
    } else {
      toast.success("Your listing is live!");
      router.push(
        `/listing/${encodeURIComponent(result.data.id)}?published=1`
      );
    }
    router.refresh();
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-6"
      >
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-foreground sm:p-3.5 sm:text-sm"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{LISTING_DISCLAIMER}</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>What are you posting?</CardTitle>
            <CardDescription>
              Listings publish immediately — no waiting for approval.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FieldSet>
                    <FieldLegend variant="label">Listing type *</FieldLegend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                          field.value === "OFFERING"
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-muted/40"
                        )}
                      >
                        <input
                          type="radio"
                          name={field.name}
                          value="OFFERING"
                          checked={field.value === "OFFERING"}
                          onChange={() => field.onChange("OFFERING")}
                          disabled={disabled || isSubmitting}
                          className="sr-only"
                        />
                        <span
                          className={cn(
                            "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
                            field.value === "OFFERING"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <Building2 className="size-4" />
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium">
                            I have a room / flat
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Offering a room in a flat or looking for a flatmate
                            to share
                          </span>
                        </span>
                      </label>

                      <label
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                          field.value === "SEEKING"
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-muted/40"
                        )}
                      >
                        <input
                          type="radio"
                          name={field.name}
                          value="SEEKING"
                          checked={field.value === "SEEKING"}
                          onChange={() => field.onChange("SEEKING")}
                          disabled={disabled || isSubmitting}
                          className="sr-only"
                        />
                        <span
                          className={cn(
                            "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
                            field.value === "SEEKING"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <UserSearch className="size-4" />
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium">
                            I need a room / flatmate
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Searching for a room or teaming up to rent in
                            Bangalore
                          </span>
                        </span>
                      </label>
                    </div>
                  </FieldSet>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Headline *</FormLabel>
                  <FormDescription>
                    Keep it punchy for X &amp; WhatsApp previews (8–120 chars).
                  </FormDescription>
                  <FormControl>
                    <Input
                      placeholder={
                        isSeeking
                          ? "Backend engineer moving to BLR looking for private room in HSR"
                          : "Private room in sunny 2BHK near Koramangala 4th Block"
                      }
                      maxLength={120}
                      enterKeyHint="next"
                      disabled={disabled || isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="area"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bangalore Locality *</FormLabel>
                  <FormDescription>
                    Type any Bangalore area, pick from all 30 localities, or
                    tap a quick suggestion below.
                  </FormDescription>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <FormControl>
                      <Input
                        placeholder="e.g., Koramangala, Indiranagar, HSR Layout"
                        maxLength={80}
                        enterKeyHint="next"
                        disabled={disabled || isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <AreaCombobox
                      allowCustom
                      value={field.value}
                      placeholder="Pick locality"
                      disabled={disabled || isSubmitting}
                      className="w-full shrink-0 sm:w-48"
                      onChange={(nextArea) =>
                        form.setValue("area", nextArea, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_AREAS.map((area) => {
                      const active =
                        selectedArea.trim().toLowerCase() ===
                        area.toLowerCase();
                      return (
                        <Button
                          key={area}
                          type="button"
                          variant={active ? "default" : "outline"}
                          size="xs"
                          disabled={disabled || isSubmitting}
                          onClick={() =>
                            form.setValue("area", area, {
                              shouldDirty: true,
                              shouldValidate: true,
                            })
                          }
                        >
                          {area}
                        </Button>
                      );
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel>Details *</FormLabel>
                    <span className="text-xs text-muted-foreground">
                      {descriptionLength}/2000
                    </span>
                  </div>
                  <FormDescription>
                    {isSeeking
                      ? "Introduce yourself — work or college, lifestyle, preferred flat setup, and move-in timeline."
                      : "Mention flat setup, amenities, commute, house rules, or current flatmates."}
                  </FormDescription>
                  <FormControl>
                    <Textarea
                      rows={5}
                      maxLength={2000}
                      placeholder={
                        isSeeking
                          ? "24M SDE joining a team near HSR 27th Main. Quiet during weekday calls, non-smoker, looking for a chill 2BHK/3BHK flatmate setup..."
                          : "24F SDE working near EGL looking for a chill flatmate. Room has attached balcony, cook & maid already sorted..."
                      }
                      disabled={disabled || isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {isSeeking
                ? "Budget, Room & Preferences"
                : "Rent, Room & Preferences"}
            </CardTitle>
            <CardDescription>
              All amounts in INR per month. Calendar dates stay exact across
              timezones.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid min-w-0 gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="rent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {isSeeking ? "Monthly Budget (₹) *" : "Monthly Rent (₹) *"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      enterKeyHint="next"
                      disabled={disabled || isSubmitting}
                      value={
                        Number.isFinite(field.value) ? String(field.value) : ""
                      }
                      onBlur={field.onBlur}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "");
                        field.onChange(digits === "" ? 0 : Number(digits));
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    {isSeeking
                      ? "Maximum monthly rent you're comfortable with."
                      : "Per person / room monthly rent."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="deposit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {isSeeking ? "Max Deposit (₹) *" : "Security Deposit (₹) *"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      enterKeyHint="next"
                      disabled={disabled || isSubmitting}
                      value={
                        Number.isFinite(field.value) ? String(field.value) : ""
                      }
                      onBlur={field.onBlur}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "");
                        field.onChange(digits === "" ? 0 : Number(digits));
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    {isSeeking
                      ? "Enter 0 if you prefer zero-deposit places."
                      : "Enter 0 if no deposit."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="roomType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Type *</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={disabled || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select room type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="PRIVATE">Private room</SelectItem>
                      <SelectItem value="SHARED">Shared room</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="genderPreference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender Preference *</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={disabled || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select preference" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="ANY">Any</SelectItem>
                      <SelectItem value="MALE">Male only</SelectItem>
                      <SelectItem value="FEMALE">Female only</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="availableFrom"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>
                    {isSeeking ? "Move-in From *" : "Available From *"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      disabled={disabled || isSubmitting}
                      className="w-full min-w-0 sm:max-w-xs"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lifestyle &amp; Flat Tags</CardTitle>
            <CardDescription>
              Pick up to 10 tags ({selectedTags.length}/10 selected) to help
              flatmates scan quickly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="tags"
              render={() => (
                <FormItem>
                  <FieldSet>
                    <FieldLegend variant="label" className="sr-only">
                      Lifestyle and flatmate tags
                    </FieldLegend>
                    <div className="flex flex-wrap gap-2">
                      {LISTING_TAGS.map((tag) => {
                        const checked = selectedTags.includes(tag);
                        const checkboxId = `tag-${tag}`;
                        return (
                          <Label
                            key={tag}
                            htmlFor={checkboxId}
                            className={cn(
                              "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                              checked
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-background hover:bg-muted/50"
                            )}
                          >
                            <Checkbox
                              id={checkboxId}
                              checked={checked}
                              disabled={disabled || isSubmitting}
                              onCheckedChange={(state) =>
                                toggleTag(tag, state === true)
                              }
                            />
                            <span>{tag}</span>
                          </Label>
                        );
                      })}
                    </div>
                  </FieldSet>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {isSeeking ? (
          <Card>
            <CardHeader>
              <CardTitle>Social Profiles (Optional)</CardTitle>
              <CardDescription>
                Share your Instagram, LinkedIn, or X handle so flatmates with a
                room can check your profile before connecting. Only revealed to
                signed-in users.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid min-w-0 gap-5 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="instagram"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <InstagramIcon className="size-3.5 text-primary" />
                      <span>Instagram</span>
                    </FormLabel>
                    <FormDescription>Handle or profile URL</FormDescription>
                    <FormControl>
                      <Input
                        type="text"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="@username"
                        enterKeyHint="next"
                        disabled={disabled || isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="linkedin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <LinkedinIcon className="size-3.5 text-primary" />
                      <span>LinkedIn</span>
                    </FormLabel>
                    <FormDescription>linkedin.com/in/… or handle</FormDescription>
                    <FormControl>
                      <Input
                        type="text"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="in/your-name"
                        enterKeyHint="next"
                        disabled={disabled || isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="xHandle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <XBrandIcon className="size-3.5 text-primary" />
                      <span>X (Twitter)</span>
                    </FormLabel>
                    <FormDescription>Handle or x.com URL</FormDescription>
                    <FormControl>
                      <Input
                        type="text"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="@handle"
                        enterKeyHint="next"
                        disabled={disabled || isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Photos (Optional)</CardTitle>
              <CardDescription>
                Upload up to 3 clear photos of the room, hall, or society. First
                photo becomes the cover card image.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="photos"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <PhotoUploader
                        value={field.value}
                        onChange={field.onChange}
                        isConfigured={isUploadThingConfigured}
                        disabled={disabled || isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Contact Details</CardTitle>
            <CardDescription>
              Provide at least one contact method. Only signed-in users can
              reveal these on the listing page.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid min-w-0 gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="whatsapp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>WhatsApp Number</FormLabel>
                  <FormDescription>
                    10-digit Indian mobile or +country code
                  </FormDescription>
                  <FormControl>
                    <Input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      enterKeyHint="next"
                      disabled={disabled || isSubmitting}
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        if (
                          form.formState.errors.whatsapp ||
                          form.formState.errors.telegram
                        ) {
                          void form.trigger(["whatsapp", "telegram"]);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="telegram"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Telegram Username</FormLabel>
                  <FormDescription>
                    Username without link (e.g. @0xSumit_)
                  </FormDescription>
                  <FormControl>
                    <Input
                      type="text"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="@0xSumit_"
                      enterKeyHint="done"
                      disabled={disabled || isSubmitting}
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        if (
                          form.formState.errors.whatsapp ||
                          form.formState.errors.telegram
                        ) {
                          void form.trigger(["whatsapp", "telegram"]);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="shrink-0">
              Reminder
            </Badge>
            <span>{LISTING_DISCLAIMER}</span>
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={disabled || isSubmitting}
            className="w-full shrink-0 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>
                  {mode === "edit" ? "Saving..." : "Publishing..."}
                </span>
              </>
            ) : (
              <>
                <Send className="size-4" />
                <span>
                  {mode === "edit" ? "Save changes" : "Publish listing"}
                </span>
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export const CreateListingForm = ListingForm;
