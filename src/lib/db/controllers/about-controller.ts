import { NextRequest, NextResponse } from "next/server";
import { isOwner } from "@/lib/auth/owner";
import { parseId } from "../../utils/about-validation";

import type { AboutControllerContext, AboutModel, AboutValidationFailure, AboutValidationSuccess } from "../interfaces/about-interfaces";
export function createAboutController<T>(
    label: string,
    parse: (value: unknown) => AboutValidationSuccess<T> | AboutValidationFailure,
    model: AboutModel<T>
) {
    async function readBody(request: NextRequest) {
        if (
            request.headers
                .get("content-type")
                ?.split(";")[0]
                .trim()
                .toLowerCase() !== "application/json"
        ) {
            return {
                response: NextResponse.json(
                    { error: "Expected application/json." },
                    { status: 415 }
                ),
            };
        }
        let body: unknown;
        try {
            body = await request.json();
        } catch (error) {
            if (!(error instanceof SyntaxError)) {
                console.error(`Failed to read ${label} request body:`, error);
                return {
                    response: NextResponse.json(
                        { error: "Failed to read request body." },
                        { status: 500 }
                    ),
                };
            }
            return {
                response: NextResponse.json(
                    { error: "Invalid JSON." },
                    { status: 400 }
                ),
            };
        }
        const parsed = parse(body);
        if (!parsed.success) {
            return {
                response: NextResponse.json(
                    {
                        errors: parsed.errors,
                    },
                    { status: 400 }
                ),
            };
        }
        return { data: parsed.data };
    }

    return {
        async get(_request: NextRequest, { params }: AboutControllerContext) {
            const id = parseId((await params).id);
            if (id === null)
                return NextResponse.json(
                    { error: `Invalid ${label} ID` },
                    { status: 400 }
                );
            try {
                const item = await model.get(id);
                if (!item)
                    return NextResponse.json(
                        { error: `${label} not found` },
                        { status: 404 }
                    );
                return NextResponse.json(item);
            } catch (error) {
                console.error(`GET ${label} failed:`, error);
                return NextResponse.json(
                    { error: `Failed to load ${label}` },
                    { status: 500 }
                );
            }
        },
        async create(request: NextRequest) {
            if (!(await isOwner()))
                return NextResponse.json(
                    { error: "Unauthorized" },
                    { status: 401 }
                );
            const body = await readBody(request);
            if (body.response) return body.response;
            try {
                await model.insert(body.data);
                return new NextResponse(null, { status: 201 });
            } catch (error) {
                console.error(`POST ${label} failed:`, error);
                return NextResponse.json(
                    { error: `Failed to create ${label}` },
                    { status: 500 }
                );
            }
        },
        async update(request: NextRequest, { params }: AboutControllerContext) {
            if (!(await isOwner()))
                return NextResponse.json(
                    { error: "Unauthorized" },
                    { status: 401 }
                );
            const id = parseId((await params).id);
            if (id === null)
                return NextResponse.json(
                    { error: `Invalid ${label} ID` },
                    { status: 400 }
                );
            const body = await readBody(request);
            if (body.response) return body.response;
            try {
                if (!(await model.update(id, body.data)))
                    return NextResponse.json(
                        { error: `${label} not found` },
                        { status: 404 }
                    );
                return new NextResponse(null, { status: 204 });
            } catch (error) {
                console.error(`PUT ${label} failed:`, error);
                return NextResponse.json(
                    { error: `Failed to update ${label}` },
                    { status: 500 }
                );
            }
        },
        async delete(_request: NextRequest, { params }: AboutControllerContext) {
            if (!(await isOwner()))
                return NextResponse.json(
                    { error: "Unauthorized" },
                    { status: 401 }
                );
            const id = parseId((await params).id);
            if (id === null)
                return NextResponse.json(
                    { error: `Invalid ${label} ID` },
                    { status: 400 }
                );
            try {
                if (!(await model.delete(id)))
                    return NextResponse.json(
                        { error: `${label} not found` },
                        { status: 404 }
                    );
                return new NextResponse(null, { status: 204 });
            } catch (error) {
                console.error(`DELETE ${label} failed:`, error);
                return NextResponse.json(
                    { error: `Failed to delete ${label}` },
                    { status: 500 }
                );
            }
        },
    };
}


