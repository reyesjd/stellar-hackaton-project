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
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/organizacion/cursos" className="text-sm font-bold text-emerald-700 underline">Volver a mis cursos</Link>
        <h1 className="mt-2 text-3xl font-bold">{course.title}</h1>
        <p className="mt-1 text-suave">Lee las {course.lessons.length} lecciones y, al final de la página, responde las preguntas para aprobar el curso.</p>
      </div>
      {course.lessons.map((l, i) => (
        <section key={l.id} className="space-y-2 rounded-2xl border-2 border-stone-300 bg-white p-5">
          <p className="text-sm text-suave">Lección {i + 1} de {course.lessons.length}</p>
          <h2 className="text-2xl font-bold">{l.title}</h2>
          <p className="whitespace-pre-line">{l.content}</p>
          {l.videoUrl && <iframe src={l.videoUrl} title={l.title} allowFullScreen className="aspect-video w-full rounded-xl" />}
        </section>
      ))}
      <section aria-labelledby="quiz" className="space-y-3 rounded-2xl border-2 border-caribe bg-white p-5">
        <h2 id="quiz" className="text-2xl font-bold">Responde para aprobar el curso</h2>
        <p className="text-suave">Para aprobar debes acertar todas las preguntas. Si fallas alguna, puedes repasar y volver a intentarlo.</p>
        <Quiz slug={slug} questions={questions} />
      </section>
    </div>
  );
}
