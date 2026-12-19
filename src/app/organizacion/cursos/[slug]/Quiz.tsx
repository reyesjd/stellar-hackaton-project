"use client";

import { useActionState } from "react";
import { submitQuiz, type QuizState } from "./actions";

type Q = { id: string; question: string; options: string[] };

export default function Quiz({ slug, questions }: { slug: string; questions: Q[] }) {
  const [res, action, pending] = useActionState(submitQuiz.bind(null, slug), null as QuizState);
  return (
    <form action={action} className="space-y-5">
      {questions.map((q) => (
        <fieldset key={q.id} className="space-y-2">
          <legend className="font-medium text-stone-800">{q.question}</legend>
          {q.options.map((o, i) => (
            <label key={i} className="flex items-center gap-2 text-sm text-stone-700">
              <input type="radio" name={q.id} value={i} required className="accent-emerald-600" /> {o}
            </label>
          ))}
        </fieldset>
      ))}
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
        Enviar respuestas
      </button>
      {res && (
        <p className={res.passed ? "font-medium text-emerald-700" : "font-medium text-amber-700"}>
          {res.passed
            ? "¡Aprobado! Respondiste todo bien y el módulo quedó aprobado."
            : `Acertaste ${res.correct} de ${res.total}. Revisa las lecciones e inténtalo de nuevo.`}
        </p>
      )}
    </form>
  );
}
