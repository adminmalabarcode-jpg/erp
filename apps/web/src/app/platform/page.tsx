"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Static-site friendly redirect to the companies screen (server redirects don't exist on GitHub Pages). */
export default function PlatformIndex() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/platform/companies/");
  }, [router]);
  return (
    <p className="px-7 py-6 text-sm text-muted">
      Opening <Link href="/platform/companies/" className="font-semibold text-violet-700">Companies &amp; licences</Link>…
    </p>
  );
}
