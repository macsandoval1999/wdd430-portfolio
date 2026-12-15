import { NextRequest, NextResponse } from "next/server";
import { parseMilestone } from "../models/schemas/about-schemas";
import { isMilestoneType } from "../../utils/about-validation";
import {
    getAllMilestones,
    getMilestoneById,
    insertMilestone,
    updateMilestoneById,
    deleteMilestoneById,
} from "../models/milestones-model";
import { createAboutController } from "./about-controller";

const controller = createAboutController("milestone", parseMilestone, {
    get: getMilestoneById,
    insert: insertMilestone,
    update: updateMilestoneById,
    delete: deleteMilestoneById,
});
export const getMilestone = controller.get;
export const createMilestone = controller.create;
export const updateMilestone = controller.update;
export const deleteMilestone = controller.delete;

export async function getMilestones(request: NextRequest) {
    const type = new URL(request.url).searchParams.get("type");
    if (type !== null && !isMilestoneType(type)) {
        return NextResponse.json(
            {
                error: "Invalid type. Use 'course', 'certification', or 'degree'.",
            },
            { status: 400 }
        );
    }
    try {
        return NextResponse.json(await getAllMilestones(type));
    } catch (error) {
        console.error("GET /api/milestones failed:", error);
        return NextResponse.json(
            { error: "Failed to load milestones" },
            { status: 500 }
        );
    }
}
