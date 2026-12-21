import type { PointerEvent as ReactPointerEvent } from "react";

export function tiltPricingCard(event: ReactPointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
  card.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
}

export function resetPricingCardTilt(event: ReactPointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}
