// Disabled until a dedicated least-privilege Neon scheduler credential is configured.
export const dynamic="force-dynamic";
export async function GET(){return Response.json({error:"Neon push scheduler is not configured."},{status:503,headers:{"Cache-Control":"no-store"}})}
