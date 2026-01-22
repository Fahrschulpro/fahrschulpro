import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Prüfe ob der User ein Admin ist
    const currentUser = await base44.auth.me();
    if (!currentUser || currentUser.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    const { user_id, data } = await req.json();

    if (!user_id || !data) {
      return Response.json({ error: 'Missing user_id or data' }, { status: 400 });
    }

    // Update User mit Service Role
    const updatedUser = await base44.asServiceRole.entities.User.update(user_id, data);

    return Response.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});