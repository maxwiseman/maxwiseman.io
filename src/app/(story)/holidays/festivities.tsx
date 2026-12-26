"use client";
import dynamic from "next/dynamic";
import { useHoliday } from "./today";

// Most days there is nothing here to download.
const Party = dynamic(() => import("./party"), { ssr: false });

export function Festivities() {
  const holiday = useHoliday();
  return holiday && <Party key={holiday} holiday={holiday} />;
}
