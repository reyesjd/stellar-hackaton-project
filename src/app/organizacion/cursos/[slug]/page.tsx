import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/courses";
import Quiz from "./Quiz";

export default async function Page({ params }: PageProps<"/organizacion/cursos/[slug]">) {
  const { slug } = await params;
  const course = await db.course.findUnique({
    where: { slug },
    include: { lessons: { orderBy: { order: "asc" } }, questions: { orderBy: { id: "asc" } } },
  });
  if (!course) notFound();
  // correctIndex no sale del servidor.
  const questions = course.questions.map((q) => ({ id: q.id, question: q.question, options: JSON.parse(q.options) as string[] }));
  return (
    <div className="space-y-8">
      <Link href="/organizacion/cursos" className="text-sm text-emerald-700 hover:underline">← Cursos</Link>
      <h1 className="text-3xl font-bold text-emerald-800">{course.title}</h1>
      {course.lessons.map((l, i) => (
        <section key={l.id} className="space-y-2 rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
          <span className="text-sm font-semibold text-amber-600">Lección {i + 1}</span>
          <h2 className="font-semibold text-stone-800">{l.title}</h2>
          <p className="whitespace-pre-line text-stone-600">{l.content}</p>
          {l.videoUrl && <iframe src={l.videoUrl} title={l.title} allowFullScreen className="aspect-video w-full rounded-lg" />}
        </section>
      ))}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-stone-800">Quiz</h2>
        <Quiz slug={slug} questions={questions} />
      </section>
    </div>
  );
}
