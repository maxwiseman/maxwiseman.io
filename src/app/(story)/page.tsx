import { homePage, metadataFor, StructuredData } from "./search";
import { Story } from "./story";
export const metadata = metadataFor(homePage);
export const revalidate = 86400;

function wwdcPercent() {
  const first = Date.UTC(2016, 5, 13);
  const birth = Date.parse(process.env.STORY_BIRTH_DATE ?? "");
  const age =
    Number.isFinite(birth) && birth < first
      ? first - birth
      : 8.5 * 365.2425 * 86400000;
  const elapsed = Date.now() - first;
  return Math.round((100 * elapsed) / (elapsed + age));
}
export default function Page() {
  return (
    <>
      <StructuredData page={homePage} />
      <Story percent={wwdcPercent()} />
    </>
  );
}
