"use server";

import { revalidatePath } from "next/cache";
import { db, getDemoOrg } from "@/lib/courses";

export type QuizState = { correct: number; total: number; passed: boolean } | null;

export async function submitQuiz(slug: string, _prev: QuizState, form: FormData): Promise<QuizState> {
  const course = await db.course.findUniqueOrThrow({ where: { slug }, include: { questions: { orderBy: { id: "asc" } } } });
  const correct = course.questions.filter((q) => Number(form.get(q.id)) === q.correctIndex).length;
  const total = course.questions.length;
  const passed = total > 0 && correct === total;
  if (passed) {
    const org = await getDemoOrg();
    const where = { organizationId_courseId: { organizationId: org.id, courseId: course.id } };
    await db.courseProgress.upsert({
      where,
      update: { passed: true, passedAt: new Date() },
      create: { organizationId: org.id, courseId: course.id, passed: true, passedAt: new Date() },
    });
    revalidatePath("/organizacion", "layout");
    revalidatePath("/fundacion");
  }
  return { correct, total, passed };
}
