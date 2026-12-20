import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { prototypeQuestion, prototypeSession } from "@/lib/data/prototype-sample";
import { routes } from "@/lib/routes";

export default function QuestionsPage() {
  const q = prototypeQuestion;
  return (
    <Container className="py-24">
      <p className="text-sm font-bold text-primary-accent">
        試作版・{prototypeSession.name}
      </p>
      <h1 className="mt-3 text-3xl font-bold">代表質問・一般質問</h1>
      <article className="mt-8 rounded-2xl border bg-white p-6">
        <p className="text-sm font-bold text-primary-accent">
          {q.category}・{q.questionDate}・{q.questioner}議員（{q.faction}・
          {q.constituency}）
        </p>
        <h2 className="mt-2 text-2xl font-bold">{q.officialItemName}</h2>
        <h3 className="mt-6 font-bold">質問</h3>
        <p className="mt-2 leading-relaxed">{q.questionSummary}</p>
        <h3 className="mt-6 font-bold">県の答え（{q.answerer}）</h3>
        <p className="mt-2 leading-relaxed">{q.answerSummary}</p>
        <p className="mt-6 text-sm">出典区分：{q.sourceCategory}</p>
        <ul className="mt-2 list-disc space-y-2 pl-6">
          {q.sources.map((s) => (
            <li key={s.url}>
              <a className="underline" href={s.url} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </article>
      <p className="mt-10">
        <Link className="underline" href={routes.home()}>
          トップへ戻る
        </Link>
      </p>
    </Container>
  );
}
