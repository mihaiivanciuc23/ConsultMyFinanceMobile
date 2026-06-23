import { RESEND_API_KEY, FROM_EMAIL } from "@/presentation/styles/emailConfig";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${RESEND_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: FROM_EMAIL,
                to: body.to,
                subject: body.subject,
                html: body.html,
                text: body.text
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            return Response.json({ success: false, error: errorData }, { status: response.status });
        }

        const data = await response.json();
        return Response.json({ success: true, data });
    } catch (error: any) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
