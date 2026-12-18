import type { Question } from './types';

export type UserAnswerValue = string | string[] | boolean | number | null | undefined;

export interface GradedQuestionResult {
  questionId: string;
  isCorrect: boolean;
  userAnswer: string | string[] | boolean | number | null;
  formattedCorrectAnswer: string;
}

export interface QuizGradeSummary {
  score: number;
  correctCount: number;
  totalCount: number;
  results: GradedQuestionResult[];
}

function normalizeText(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function parseNumericInput(raw: UserAnswerValue): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .trim()
    .replace(/,/g, '')
    .replace(/％/g, '')
    .replace(/%/g, '')
    .replace(/NT\$/gi, '')
    .replace(/\$/g, '')
    .replace(/元|倍|萬元|杯|年/g, '')
    .trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatCorrectAnswer(question: Question): string {
  switch (question.type) {
    case 'single_choice': {
      const opt = question.options?.find((o) => o.id === question.correctAnswer);
      return opt ? opt.label : String(question.correctAnswer);
    }
    case 'multi_choice': {
      const ids = Array.isArray(question.correctAnswer)
        ? question.correctAnswer
        : [];
      return ids
        .map((id) => question.options?.find((o) => o.id === id)?.label ?? id)
        .join('、');
    }
    case 'true_false':
      return question.correctAnswer === true ? '正確（是）' : '錯誤（否）';
    case 'fill_blank': {
      const accepted = Array.isArray(question.correctAnswer)
        ? question.correctAnswer
        : [String(question.correctAnswer)];
      return accepted[0] ?? '';
    }
    case 'numeric': {
      const val = Number(question.correctAnswer);
      const unit = question.numericUnit ? ` ${question.numericUnit}` : '';
      const tol =
        question.numericTolerance && question.numericTolerance > 0
          ? `（容許誤差 ±${question.numericTolerance}）`
          : '';
      return `${val.toLocaleString('zh-TW')}${unit}${tol}`;
    }
  }
}

export function gradeQuestion(
  question: Question,
  rawUserAnswer: UserAnswerValue
): GradedQuestionResult {
  const formattedCorrectAnswer = formatCorrectAnswer(question);

  if (rawUserAnswer === undefined || rawUserAnswer === null || rawUserAnswer === '') {
    return {
      questionId: question.id,
      isCorrect: false,
      userAnswer: null,
      formattedCorrectAnswer,
    };
  }

  switch (question.type) {
    case 'single_choice': {
      const ans = String(rawUserAnswer);
      return {
        questionId: question.id,
        isCorrect: ans === String(question.correctAnswer),
        userAnswer: ans,
        formattedCorrectAnswer,
      };
    }

    case 'multi_choice': {
      const userArr = Array.isArray(rawUserAnswer)
        ? [...new Set(rawUserAnswer.map(String))].sort()
        : [];
      const correctArr = Array.isArray(question.correctAnswer)
        ? [...new Set(question.correctAnswer.map(String))].sort()
        : [];
      const isCorrect =
        userArr.length === correctArr.length &&
        userArr.every((v, idx) => v === correctArr[idx]);
      return {
        questionId: question.id,
        isCorrect,
        userAnswer: userArr,
        formattedCorrectAnswer,
      };
    }

    case 'true_false': {
      const boolVal =
        typeof rawUserAnswer === 'boolean'
          ? rawUserAnswer
          : String(rawUserAnswer) === 'true';
      return {
        questionId: question.id,
        isCorrect: boolVal === Boolean(question.correctAnswer),
        userAnswer: boolVal,
        formattedCorrectAnswer,
      };
    }

    case 'fill_blank': {
      const strVal = String(rawUserAnswer).trim();
      const normalizedUser = normalizeText(strVal);
      const accepted = Array.isArray(question.correctAnswer)
        ? question.correctAnswer.map(String)
        : [String(question.correctAnswer)];
      const isCorrect = accepted.some(
        (candidate) => normalizeText(candidate) === normalizedUser
      );
      return {
        questionId: question.id,
        isCorrect,
        userAnswer: strVal,
        formattedCorrectAnswer,
      };
    }

    case 'numeric': {
      const parsed = parseNumericInput(rawUserAnswer);
      const expected = Number(question.correctAnswer);
      const tolerance =
        question.numericTolerance !== null && question.numericTolerance !== undefined
          ? Math.abs(question.numericTolerance)
          : 0.01;
      const isCorrect =
        parsed !== null &&
        Number.isFinite(expected) &&
        Math.abs(parsed - expected) <= tolerance + 1e-9;

      return {
        questionId: question.id,
        isCorrect,
        userAnswer: parsed,
        formattedCorrectAnswer,
      };
    }
  }
}

export function gradeQuiz(
  questions: Question[],
  answersMap: Record<string, UserAnswerValue>
): QuizGradeSummary {
  const results = questions.map((q) => gradeQuestion(q, answersMap[q.id]));
  const totalCount = questions.length;
  const correctCount = results.filter((r) => r.isCorrect).length;
  const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    score,
    correctCount,
    totalCount,
    results,
  };
}
