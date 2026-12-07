import type { DeadlineSummary, ExtractedNoticeEntity, UrgencyTier } from "@/domain/models/adhikar-types";

const ACUTE_VULNERABILITY_REGEX = /\b(shutoff|disconnection|life[\s-]?support|oxygen|imminent\s+eviction|lockout)\b/i;

function hasAcuteVulnerability(indicators: readonly string[]): boolean {
  return indicators.some((item) => ACUTE_VULNERABILITY_REGEX.test(item));
}

function isCritical(entity: ExtractedNoticeEntity, deadline: DeadlineSummary): boolean {
  const expiredGoodCause = deadline.isExpired && deadline.goodCauseEligible;
  const imminentDeadline = deadline.daysRemaining !== null && deadline.daysRemaining <= 3;
  return expiredGoodCause || imminentDeadline || hasAcuteVulnerability(entity.vulnerableIndicators);
}

function isHigh(entity: ExtractedNoticeEntity, deadline: DeadlineSummary): boolean {
  const nearDeadline = deadline.daysRemaining !== null && deadline.daysRemaining <= 10;
  return entity.vulnerableIndicators.length > 0 || nearDeadline;
}

/** Classifies notice urgency into CRITICAL, HIGH, MODERATE, LOW, or UNKNOWN from deadline and vulnerability signals. */
export function classifyUrgency(
  entity: ExtractedNoticeEntity,
  deadline: DeadlineSummary,
): UrgencyTier {
  if (isCritical(entity, deadline)) return "CRITICAL";
  if (isHigh(entity, deadline)) return "HIGH";
  if (entity.noticeCategory !== "OTHER") return "MODERATE";
  return entity.confidenceScore >= 0.5 ? "LOW" : "UNKNOWN";
}
