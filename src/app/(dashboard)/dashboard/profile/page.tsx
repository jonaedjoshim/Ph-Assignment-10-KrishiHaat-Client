import { requireSession } from "@/lib/session";

import { ProfileForm } from "@/components/dashboard/profile-form";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Update your KrishiHaat profile details.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function ProfilePage() {
  await requireSession("/dashboard/profile");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Account · Profile
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Your profile.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Update your name, photo and contact details. Email and role stay
        read-only.
      </p>
      <div className="mt-10">
        <ProfileForm />
      </div>
    </div>
  );
}
