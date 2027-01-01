import type { Locale } from "@/components/showroom/model";
import styles from "./site.module.css";

/** Turns "two top" into the matching CSS-module classes. */
export const c = (names: string) => names.split(" ").map(name => styles[name]).join(" ");

export type Say = <T>(ro: T, en: T) => T;
export const say = (locale: Locale): Say => (ro, en) => locale === "ro" ? ro : en;

export function amount(value: number, locale: Locale) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, locale === "ro" ? "." : ",");
}
export const money = (value: number, locale: Locale) => locale === "ro" ? `${amount(value, locale)} lei` : `RON ${amount(value, locale)}`;
