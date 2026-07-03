import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { order_number, email, reason, condition, comments } = body;

    const hubspotToken = process.env.HUBSPOT_ACCESS_TOKEN;

    if (!hubspotToken) {
      console.warn("HUBSPOT_ACCESS_TOKEN is not set in environment variables.");
      return NextResponse.json({ error: 'HubSpot token not configured' }, { status: 500 });
    }

    // Prepare ticket properties based on standard HubSpot Service Hub ticket fields
    const ticketData = {
      properties: {
        subject: `Product Return Request: Order #${order_number}`,
        content: `Order Number: ${order_number}\nEmail: ${email}\nReason: ${reason}\nCondition: ${condition}\n\nAdditional Comments:\n${comments}`,
        hs_pipeline: '0',
        hs_pipeline_stage: '3929880304' // Usually maps to "New" or the first stage in pipeline 0
      }
    };

    const response = await fetch('https://api.hubapi.com/crm/v3/objects/tickets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${hubspotToken}`
      },
      body: JSON.stringify(ticketData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('HubSpot API Error:', errorData);
      return NextResponse.json({ error: 'Failed to create HubSpot ticket', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    // data.id is the new HubSpot Ticket ID
    return NextResponse.json({ success: true, ticketId: data.id }, { status: 200 });

  } catch (error: any) {
    console.error('Error in HubSpot API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
