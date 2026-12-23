import { catalogRequest } from '@/lib/catalogService';

export async function GET(req: Request) {
    return catalogRequest(req, 'GET');
}

export async function PUT(req: Request) {
    return catalogRequest(req, 'PUT');
}

export async function DELETE(req: Request) {
    return catalogRequest(req, 'DELETE');
}
