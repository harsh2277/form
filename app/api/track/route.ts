import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ticketId = searchParams.get('ticketId');

    if (!ticketId) {
      return NextResponse.json({ error: 'Ticket ID is required' }, { status: 400 });
    }

    const hubspotToken = process.env.HUBSPOT_ACCESS_TOKEN;

    if (!hubspotToken) {
      return NextResponse.json({ error: 'HubSpot token not configured' }, { status: 500 });
    }

    const response = await fetch(`https://api.hubapi.com/crm/v3/objects/tickets/${ticketId}?properties=hs_pipeline_stage,hs_pipeline`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${hubspotToken}`
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
      }
      return NextResponse.json({ error: 'Failed to fetch ticket from HubSpot.' }, { status: response.status });
    }

    const data = await response.json();
    const stageId = data.properties.hs_pipeline_stage;
    
    // Simple mapping based on default HubSpot Service Hub Pipeline (pipeline 0)
    // You can customize these labels based on your actual HubSpot pipeline stages!
    let humanReadableStatus = "Processing";

    if (stageId === '3929880304' || stageId === '1') {
      humanReadableStatus = "Return Requested - Under Review";
    } else if (stageId === '3929880305' || stageId === '2') {
      humanReadableStatus = "Return Approved - Awaiting Item";
    } else if (stageId === '3929880306' || stageId === '3') {
      humanReadableStatus = "Item Received - Inspecting";
    } else if (stageId === '3929880307' || stageId === '4') {
      humanReadableStatus = "Refund Issued / Completed";
    }

    return NextResponse.json({ 
      success: true, 
      status: humanReadableStatus,
      rawStageId: stageId
    }, { status: 200 });

  } catch (error: any) {
    console.error('Error tracking ticket:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
