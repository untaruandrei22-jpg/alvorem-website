"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { localizedPath } from "@/lib/showroom-paths";

export default function ShowroomLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { routeLocale } = useLocale();
  return <Link href={href === "/ro" || href.startsWith("/ro/") ? href : localizedPath(href, routeLocale ?? "en")} {...props} />;
}
