import type { Metadata } from "next";
import Link from "next/link";
import { outline } from "@/content/outline";
import { ChapterMap } from "@/features/chapter-map/chapter-map";
import map from "@/features/chapter-map/map.module.css";
import { Logo } from "@/components/logo";
import frame from "@/features/lesson/lesson-frame.module.css";
import { LessonSky } from "@/features/lesson/lesson-sky";
import { SettingsMenu } from "@/features/settings/settings-menu";

type Props = { params: Promise<{ bab: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => outline.filter((chapter) => chapter.open).map(({ path }) => ({ bab: path.split("/").at(-1)! }));

const chapterFrom = async ({ params }: Props) => {
  const { bab } = await params;
  return outline.find((chapter) => chapter.path === `/belajar/${bab}`)!;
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
        <SettingsMenu />
      </header>
      <ChapterMap title={title} summary={goal} lessons={lessons} />
    </div>
  );
}
