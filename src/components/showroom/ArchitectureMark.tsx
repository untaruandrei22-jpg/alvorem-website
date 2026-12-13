import Image from "next/image";
import style from "./showroom.module.css";

const icons: Record<string, string> = {
  "Power BI": "/showroom-tech/architecture/power-bi.svg",
  BigQuery: "/showroom-tech/architecture/bigquery.svg",
  Python: "/showroom-tech/python.svg",
  dbt: "/showroom-tech/dbt.png",
};

export function ArchitectureMark({ tool }: { tool: string }) {
  const icon = icons[tool];
  return icon ? <Image className={style.architectureMark} src={icon} alt="" width={22} height={22} unoptimized /> : null;
}
