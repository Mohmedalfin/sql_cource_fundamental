import type { Metadata } from "next";
import Link from "next/link";
import { outline } from "../../../content/outline";
import { ChapterMap } from "../../_map/chapter-map";
import map from "../../_map/map.module.css";
import { Logo } from "../../_ui/logo";
import { ThemeToggle } from "../../_ui/theme-toggle";
import frame from "./[pelajaran]/lesson-frame.module.css";
import { LessonSky } from "./[pelajaran]/lesson-sky";

type Props = { params: Promise<{ modul: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => outline.filter((chapter) => chapter.open).map(({ path }) => ({ modul: path.split("/").at(-1)! }));

const chapterFrom = async ({ params }: Props) => {
  const { modul } = await params;
  return outline.find((chapter) => chapter.path === `/belajar/${modul}`)!;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: `Peta ${(await chapterFrom(props)).title} | BarisSQL` };
}

/** Peta belajar: semua pelajaran di satu bab. */
export default async function Page(props: Props) {
  const { title, goal, lessons } = await chapterFrom(props);
  return (
    <div className={`${frame.base} ${frame.sky} ${map.page}`}>
      <LessonSky peak={false} />
      <header className={`${frame.header} ${map.header}`}>
        <Logo className={frame.logo} />
        <Link href="/#bab" className={frame.away}>Semua bab</Link>
        <ThemeToggle />
      </header>
      <ChapterMap title={title} summary={goal} lessons={lessons} />
    </div>
  );
}
