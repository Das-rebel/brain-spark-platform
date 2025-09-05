import { setupServer } from 'msw/node';
import { rest } from 'msw';
// Mock API handlers
const handlers = [
    // Supabase Auth endpoints
    rest.post('*/auth/v1/token', (req, res, ctx) => {
        return res(ctx.json({
            access_token: 'mock-access-token',
            refresh_token: 'mock-refresh-token',
            user: {
                id: 'mock-user-id',
                email: 'test@example.com',
                user_metadata: {
                    name: 'Test User',
                },
            },
        }));
    }),
    // Supabase Database endpoints
    rest.get('*/rest/v1/bookmarks', (req, res, ctx) => {
        const limit = req.url.searchParams.get('limit') || '20';
        const offset = req.url.searchParams.get('offset') || '0';
        const bookmarks = Array.from({ length: parseInt(limit) }, (_, i) => ({
            id: `mock-bookmark-${parseInt(offset) + i}`,
            title: `Mock Bookmark ${parseInt(offset) + i}`,
            url: `https://example.com/mock-${parseInt(offset) + i}`,
            description: `Mock description for bookmark ${parseInt(offset) + i}`,
            tags: ['mock', 'test'],
            created_at: new Date().toISOString(),
            user_id: 'mock-user-id',
        }));
        return res(ctx.set('Content-Range', `0-${parseInt(limit) - 1}/${limit}`), ctx.json(bookmarks));
    }),
    rest.post('*/rest/v1/bookmarks', (req, res, ctx) => {
        return res(ctx.json({
            id: 'mock-new-bookmark-id',
            ...req.body,
            created_at: new Date().toISOString(),
            user_id: 'mock-user-id',
        }));
    }),
    rest.patch('*/rest/v1/bookmarks', (req, res, ctx) => {
        return res(ctx.json({
            id: req.body.id,
            ...req.body,
            updated_at: new Date().toISOString(),
        }));
    }),
    rest.delete('*/rest/v1/bookmarks', (req, res, ctx) => {
        return res(ctx.status(204));
    }),
    // AI Service endpoints
    rest.post('*/api/ai/generate', (req, res, ctx) => {
        return res(ctx.json({
            success: true,
            response: 'Mock AI response for testing',
            usage: {
                prompt_tokens: 10,
                completion_tokens: 20,
                total_tokens: 30,
            },
        }));
    }),
    // File upload endpoints
    rest.post('*/storage/v1/object/*', (req, res, ctx) => {
        return res(ctx.json({
            Key: 'mock-file-key',
            path: 'mock/file/path',
        }));
    }),
];
// Setup server
export const server = setupServer(...handlers);
