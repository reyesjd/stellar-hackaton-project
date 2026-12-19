"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitQuiz, type QuizState } from "./actions";

type Q = { id: string; question: string; options: string[] };

export default function Quiz({ slug, questions }: { slug: string; questions: Q[] }) {
  const [res, action, pending] = useActionState(submitQuiz.bind(null, slug), null as QuizState);
  return (
    <form action={action} className="space-y-5" aria-busy={pending}>
      {questions.map((q, n) => (
        <fieldset key={q.id} className="space-y-2">
          <legend className="font-bold">{n + 1}. {q.question}</legend>
          {q.options.map((o, i) => (
            <label key={i} className="flex min-h-11 items-center gap-3 rounded-xl border-2 border-stone-300 px-3 py-2 has-[:checked]:border-caribe">
              <input type="radio" name={q.id} value={i} required className="h-5 w-5 accent-emerald-600" /> {o}
            </label>
          ))}
        </fieldset>
      ))}
      <button disabled={pending} className="btn btn-primary">
        {pending ? <><span className="spinner" aria-hidden />Revisando tus respuestas…</> : "Enviar mis respuestas"}
      </button>
      {res && (
        <div role="status" className={`rounded-xl border-2 p-3 font-bold ${res.passed ? "border-reciclaje" : "border-mango bg-amber-50"}`}>
          {res.passed ? (
            <>
              <p>{"\u2713"} Aprobaste este curso. Acertaste todas las preguntas.</p>
              <Link href="/organizacion/cursos" className="mt-1 inline-block text-emerald-700 underline">Volver a mis cursos</Link>
            </>
          ) : (
            <p>Acertaste {res.correct} de {res.total}. Repasa las lecciones y vuelve a enviar tus respuestas.</p>
          )}
        </div>
      )}
    </form>
  );
}
