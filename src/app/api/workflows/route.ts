import prisma from "@/src/libs/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
    const body = await req.json()

    const workflow = await prisma.workflow.create({
        data: {
            name: body.name,
            userId: body.userId,
            nodes: {
                create: body.nodes.map((node: any) => ({
                    id: node.id,
                    type: node.type,
                    positionX: node.position.x,
                    positionY: node.position.y,
                    data: node.data
                }))
            },
            edges: {
                create: body.edges.map((edge: any) => ({
                    id: edge.id,
                    source: edge.source,
                    target: edge.target,
                    type: edge.type || 'default'
                }))
            }
        }
    })

    return NextResponse.json(workflow)
}

export async function GET() {
    const workflows = await prisma.workflow.findMany({
        include: {
            nodes: true,
            edges: true
        }
    })

    return NextResponse.json(workflows)
}