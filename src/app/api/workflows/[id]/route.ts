import prisma from "@/src/libs/prisma"
import { NextResponse } from "next/server"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const workflow = await prisma.workflow.findUnique({
        where: { id },
        include: {
            nodes: true,
            edges: true
        }
    })

    if (!workflow) {
        return NextResponse.json({ message: "Workflow not found" }, { status: 404 })
    }

    return NextResponse.json(workflow)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const body = await req.json()

    // 1. Delete existing nodes and edges for this workflow
    await prisma.node.deleteMany({ where: { workflowId: id } })
    await prisma.edge.deleteMany({ where: { workflowId: id } })

    // 2. Update the workflow and create new nodes/edges
    const workflow = await prisma.workflow.update({
        where: { id },
        data: {
            name: body.name,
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
        },
        include: {
            nodes: true,
            edges: true
        }
    })

    return NextResponse.json(workflow)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    await prisma.workflow.delete({
        where: { id }
    })

    return NextResponse.json({ message: "Workflow deleted" })
}
