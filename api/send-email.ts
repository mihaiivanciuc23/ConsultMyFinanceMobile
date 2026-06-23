import { RESEND_API_KEY, FROM_EMAIL } from "../src/presentation/styles/emailConfig";

export default async function handler(req: any, res: any) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Metodă nepermisă' });
    }

    try {
        const body = req.body;
        
        console.log('[API] Trimitere email către:', body.to);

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

        const data = await response.json();

        if (!response.ok) {
            console.error('[Resend Error]', data);
            return res.status(response.status).json({ success: false, error: data });
        }

        return res.status(200).json({ success: true, data });
    } catch (error: any) {
        console.error('[API Error]', error);
        return res.status(500).json({ success: false, error: error.message });
    }
}
