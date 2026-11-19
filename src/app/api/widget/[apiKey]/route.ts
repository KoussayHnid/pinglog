import { GET as getWidget, OPTIONS as optionsWidget, POST as postWidget } from '../route'

type WidgetRouteContext = {
  params: Promise<{ apiKey: string }>
}

async function createQueryRequest(request: Request, apiKey: string): Promise<Request> {
  const url = new URL(request.url)
  url.pathname = '/api/widget'
  url.search = ''
  url.searchParams.set('key', apiKey)

  const headers = new Headers(request.headers)
  headers.delete('x-api-key')

  const init: RequestInit = {
    method: request.method,
    headers,
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.arrayBuffer()
  }

  return new Request(url, init)
}

export async function GET(request: Request, { params }: WidgetRouteContext) {
  const { apiKey } = await params
  return getWidget(await createQueryRequest(request, apiKey))
}

export async function POST(request: Request, { params }: WidgetRouteContext) {
  const { apiKey } = await params
  return postWidget(await createQueryRequest(request, apiKey))
}

export async function OPTIONS() {
  return optionsWidget()
}
