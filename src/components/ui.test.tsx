import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LevelBadge, StateBadge, StatusBadge } from "@/components/Badge";
import { QuestionCard } from "@/components/QuestionCard";
import type { QuestionCardData } from "@/lib/queries";

const question: QuestionCardData = {
  id: "00000000-0000-4000-8000-000000000001",
  slug: "event-loop-javascript",
  title: "Как работает event loop в JavaScript?",
  shortAnswer: "Event loop забирает задачи из очередей, когда стек вызовов пуст.",
  level: "senior",
  topicSlug: "javascript",
  topicTitle: "JavaScript",
  topicIcon: "Braces",
  tags: ["javascript", "event-loop", "async", "browser"],
};

describe("QuestionCard", () => {
  it("показывает тему, уровень, заголовок, краткий ответ и теги", () => {
    render(<QuestionCard question={question} />);
    expect(screen.getByRole("link", { name: "JavaScript" })).toHaveAttribute(
      "href",
      "/questions?topic=javascript",
    );
    expect(screen.getByRole("link", { name: question.title })).toHaveAttribute(
      "href",
      "/questions/event-loop-javascript",
    );
    expect(screen.getByText(question.shortAnswer)).toBeInTheDocument();
    expect(screen.getByText("Senior")).toBeInTheDocument();
    expect(screen.getByText("#javascript")).toBeInTheDocument();
    expect(screen.getByText("#event-loop")).toBeInTheDocument();
    expect(screen.getByText("#async")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
  });

  it("в компактном режиме скрывает краткий ответ и показывает прогресс", () => {
    render(<QuestionCard question={question} compact progressState="know" />);
    expect(screen.queryByText(question.shortAnswer)).not.toBeInTheDocument();
    expect(screen.getByText("Знаю")).toBeInTheDocument();
  });
});

describe("Badge", () => {
  it("отображает уровень, статус и состояние прогресса", () => {
    render(
      <>
        <LevelBadge level="junior" />
        <StatusBadge status="draft" />
        <StatusBadge status="published" />
        <StateBadge state="review" />
        <StateBadge state="none" />
      </>,
    );
    expect(screen.getByText("Junior")).toBeInTheDocument();
    expect(screen.getByText("Черновик")).toBeInTheDocument();
    expect(screen.getByText("Опубликован")).toBeInTheDocument();
    expect(screen.getByText("Повторить")).toBeInTheDocument();
    expect(screen.getByText("Не отмечено")).toBeInTheDocument();
  });
});
