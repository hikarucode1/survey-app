'use server';

import { PrismaClient } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const prisma = new PrismaClient();

export async function createSurvey(formData: FormData) {
  const title = formData.get('title') as string;
  // ... 他のフォームデータも取得

  // Prismaを使ってデータベースに保存
  await prisma.survey.create({
    data: {
      title,
      // ...
      questions: {
        create: [
          // ... 質問データ
        ]
      }
    }
  });

  revalidatePath('/'); // キャッシュをクリア
  redirect('/surveys/create/success'); // 完了ページにリダイレクト
}