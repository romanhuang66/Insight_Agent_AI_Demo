import {accessConfigured} from '@/lib/access';
export const runtime='nodejs';
export async function GET(){return Response.json({configured:accessConfigured(),unlocked:accessConfigured()},{headers:{'Cache-Control':'no-store'}})}
