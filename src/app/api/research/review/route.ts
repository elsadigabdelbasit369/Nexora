import { NextResponse } from "next/server";

import { isControllerAuthorized } from "@/lib/auth";
import { getAppConfig } from "@/lib/config";
import { jsonError, readJsonObject, serverError } from "@/lib/http";
import {
  CONTROLLER_NAME,
  type ResearchStatus,
  updateResearchReview,
} from "@/lib/research-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_STATUSES: readonly ResearchStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
];

const isStatus = (value: unknown): value is ResearchStatus =>
  VALID_STATUSES.includes(value as ResearchStatus);

const stringList = (value: unknown): string[] | undefined =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string").slice(0, 100)
    : undefined;

export async function POST(request: Request) {
  try {
    const config = getAppConfig();
    if (!isControllerAuthorized(request, config.reviewAdminSecret)) {
      return jsonError("غير مصرح لك بتنفيذ إجراء المراجعة أو الاعتماد", 401);
    }

    const body = await readJsonObject(request);
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const status = body?.status;
    if (!body || !id || !isStatus(status)) {
      return jsonError("طلب غير صالح", 400);
    }

    const report = typeof body.report === "string" ? body.report : undefined;
    if (report !== undefined && (!report.trim() || report.length > 100_000)) {
      return jsonError("نص التقرير فارغ أو طويل جداً", 400);
    }

    const updatedItem = await updateResearchReview({
      id,
      status,
      report,
      reviewNote:
        typeof body.reviewNote === "string"
          ? body.reviewNote.slice(0, 2000)
          : undefined,
      selectedImageUrls: stringList(body.selectedImageUrls),
      selectedSourceUrls: stringList(body.selectedSourceUrls),
    });

    if (!updatedItem) return jsonError("البحث غير موجود", 404);

    return NextResponse.json({
      success: true,
      reviewedBy: CONTROLLER_NAME,
      item: updatedItem,
    });
  } catch (error) {
    return serverError("NEXORA Review:", error, "تعذر تحديث حالة البحث");
  }
}