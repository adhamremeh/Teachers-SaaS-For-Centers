import StatusBadge from "@/core/components/StatusBadge";
import { useTranslations } from "@/i18n/use-translations";
import type { QuestionType } from "../services/questionService";

const VARIANT = { mcq: "info", trueFalse: "course", complete: "teacher", essay: "draft" } as const;

export default function QuestionTypeBadge({ type }: { type: QuestionType }) {
  const t = useTranslations();
  return <StatusBadge variant={VARIANT[type]} label={t.admin.questions.types[type]} />;
}
