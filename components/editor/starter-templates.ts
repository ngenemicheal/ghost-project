import {
  CANVAS_EDGE_TYPE,
  DEFAULT_NODE_COLOR,
  NODE_SHAPE_SIZES,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
} from "@/types/canvas"

/** A predefined diagram a user can import to seed the canvas. */
export interface CanvasTemplate {
  id: string
  name: string
  description: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
}

/** Compact description of a template node, expanded into a `CanvasNode`. */
interface TemplateNodeInput {
  id: string
  label: string
  shape: NodeShape
  x: number
  y: number
  color?: NodeColor
}

/** Builds a canvas node, filling its size from the shape's default. */
function node({
  id,
  label,
  shape,
  x,
  y,
  color = DEFAULT_NODE_COLOR,
}: TemplateNodeInput): CanvasNode {
  return {
    id,
    type: "canvasNode",
    position: { x, y },
    ...NODE_SHAPE_SIZES[shape],
    data: { label, color, shape },
  }
}

/** Builds a canvas edge between two template nodes by id. */
function edge(id: string, source: string, target: string): CanvasEdge {
  return {
    id,
    type: CANVAS_EDGE_TYPE,
    source,
    target,
    data: {},
  }
}

/** Client → gateway → isolated services, each with a database, over a bus. */
const MICROSERVICES: CanvasTemplate = {
  id: "microservices",
  name: "Microservices",
  description:
    "API Gateway routes traffic to isolated services, each backed by a dedicated database and connected via a shared message bus.",
  nodes: [
    node({ id: "client", label: "Client", shape: "pill", x: 60, y: 380, color: "blue" }),
    node({
      id: "gateway",
      label: "API Gateway",
      shape: "rectangle",
      x: 400,
      y: 370,
      color: "green",
    }),
    node({
      id: "service-1",
      label: "Orders",
      shape: "rectangle",
      x: 780,
      y: 40,
      color: "purple",
    }),
    node({
      id: "service-2",
      label: "Payments",
      shape: "rectangle",
      x: 780,
      y: 230,
      color: "purple",
    }),
    node({
      id: "service-3",
      label: "Inventory",
      shape: "rectangle",
      x: 780,
      y: 420,
      color: "purple",
    }),
    node({
      id: "db-1",
      label: "Orders DB",
      shape: "cylinder",
      x: 1160,
      y: 20,
    }),
    node({
      id: "db-2",
      label: "Payments DB",
      shape: "cylinder",
      x: 1160,
      y: 210,
    }),
    node({
      id: "db-3",
      label: "Inventory DB",
      shape: "cylinder",
      x: 1160,
      y: 400,
    }),
    node({
      id: "bus",
      label: "Message Bus",
      shape: "hexagon",
      x: 400,
      y: 580,
      color: "purple",
    }),
  ],
  edges: [
    edge("client-gateway", "client", "gateway"),
    edge("gateway-service-1", "gateway", "service-1"),
    edge("gateway-service-2", "gateway", "service-2"),
    edge("gateway-service-3", "gateway", "service-3"),
    edge("service-1-db-1", "service-1", "db-1"),
    edge("service-2-db-2", "service-2", "db-2"),
    edge("service-3-db-3", "service-3", "db-3"),
    edge("bus-service-1", "bus", "service-1"),
    edge("bus-service-2", "bus", "service-2"),
    edge("bus-service-3", "bus", "service-3"),
  ],
}

/** A single left-to-right delivery pipeline. */
const CICD_PIPELINE: CanvasTemplate = {
  id: "cicd-pipeline",
  name: "CI/CD Pipeline",
  description:
    "End-to-end delivery from source commit through build, test, containerisation, and staged deployment to production.",
  nodes: [
    node({ id: "commit", label: "Commit", shape: "circle", x: 0, y: 140, color: "blue" }),
    node({
      id: "build",
      label: "Build",
      shape: "rectangle",
      x: 220,
      y: 150,
      color: "blue",
    }),
    node({
      id: "test",
      label: "Test",
      shape: "rectangle",
      x: 540,
      y: 150,
      color: "purple",
    }),
    node({
      id: "containerise",
      label: "Containerise",
      shape: "rectangle",
      x: 860,
      y: 150,
      color: "pink",
    }),
    node({
      id: "staging",
      label: "Staging",
      shape: "rectangle",
      x: 1180,
      y: 150,
      color: "orange",
    }),
    node({
      id: "production",
      label: "Production",
      shape: "hexagon",
      x: 1500,
      y: 125,
      color: "green",
    }),
  ],
  edges: [
    edge("commit-build", "commit", "build"),
    edge("build-test", "build", "test"),
    edge("test-containerise", "test", "containerise"),
    edge("containerise-staging", "containerise", "staging"),
    edge("staging-production", "staging", "production"),
  ],
}

/** Producers fan events into a bus that delivers to independent consumers. */
const EVENT_DRIVEN: CanvasTemplate = {
  id: "event-driven",
  name: "Event-Driven System",
  description:
    "Producers publish events to a central bus. Independent consumers handle emails, push notifications, analytics, and error queues.",
  nodes: [
    node({
      id: "producer-1",
      label: "Web App",
      shape: "rectangle",
      x: 0,
      y: 0,
      color: "blue",
    }),
    node({
      id: "producer-2",
      label: "Mobile App",
      shape: "rectangle",
      x: 0,
      y: 220,
      color: "blue",
    }),
    node({
      id: "producer-3",
      label: "Admin",
      shape: "rectangle",
      x: 0,
      y: 440,
      color: "blue",
    }),
    node({
      id: "bus",
      label: "Event Bus",
      shape: "hexagon",
      x: 420,
      y: 165,
      color: "purple",
    }),
    node({
      id: "emails",
      label: "Emails",
      shape: "rectangle",
      x: 840,
      y: 0,
      color: "green",
    }),
    node({
      id: "push",
      label: "Push Notifications",
      shape: "rectangle",
      x: 840,
      y: 180,
      color: "green",
    }),
    node({
      id: "analytics",
      label: "Analytics",
      shape: "rectangle",
      x: 840,
      y: 360,
      color: "purple",
    }),
    node({
      id: "error-queue",
      label: "Error Queue",
      shape: "rectangle",
      x: 840,
      y: 540,
      color: "red",
    }),
  ],
  edges: [
    edge("producer-1-bus", "producer-1", "bus"),
    edge("producer-2-bus", "producer-2", "bus"),
    edge("producer-3-bus", "producer-3", "bus"),
    edge("bus-emails", "bus", "emails"),
    edge("bus-push", "bus", "push"),
    edge("bus-analytics", "bus", "analytics"),
    edge("bus-error-queue", "bus", "error-queue"),
  ],
}

/** Built-in diagrams offered in the starter templates dialog. */
export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  MICROSERVICES,
  CICD_PIPELINE,
  EVENT_DRIVEN,
]
