import { catalogRequest } from '@/lib/catalogService';

export async function GET(req: Request) {
    return catalogRequest(req, 'GET');
}

export async function POST(req: Request) {
    return catalogRequest(req, 'POST');
}
