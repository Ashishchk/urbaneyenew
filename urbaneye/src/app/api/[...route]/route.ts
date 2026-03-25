import { NextResponse } from 'next/server';

const globalStore = global as typeof global & { mockComplaints?: any[] };
if (!globalStore.mockComplaints) {
  globalStore.mockComplaints = [
    { _id: "1", refId: "GRM-26-A7X3K9", lat: 28.6139, lng: 77.2090, type: 'Pothole', loc: "120 Broadway", date: "2026-03-24T00:00:00Z", status: 'Pending', slaBreached: true },
    { _id: "2", refId: "GRM-26-B9M2L1", lat: 28.6239, lng: 77.2190, type: 'Garbage', loc: "Central Park West", date: "2026-03-12T00:00:00Z", status: 'Resolved' },
    { _id: "3", refId: "GRM-26-C4V8N3", lat: 28.6339, lng: 77.2290, type: 'Lighting', loc: "Times Sq", date: "2026-03-22T00:00:00Z", status: 'Review' },
    { _id: "4", refId: "GRM-26-D5W9P4", lat: 28.6439, lng: 77.2390, type: 'Water', loc: "5th Ave", date: "2026-03-24T00:00:00Z", status: 'In Progress' }
  ];
}

export async function GET(request: Request, { params }: { params: Promise<{ route: string[] }> }) {
  const { route } = await params;
  const path = route.join('/');

  if (path === 'v1/map/complaints') {
    return NextResponse.json({
      complaints: globalStore.mockComplaints
    });
  }

  if (path === 'v1/admin/analytics') {
    return NextResponse.json({
      totalComplaints: 2450,
      openComplaints: 342,
      resolvedToday: 89,
      avgResolutionTime: 42,
      slaBreachedCount: 14,
      aiConfidenceAvg: 94,
      mostReportedTypeToday: 'Pothole',
      mostActiveArea: 'Central Park West',
      weeklyDelta: 12,
      duplicatesCaughtToday: 6,
      citizenReliabilityAvg: '88/100',
      fastestResolutionToday: 2,
      longestUnresolvedDays: 14,
      totalActiveCitizens: 1204,
      donutData: [
        { name: "Pothole", value: 400 },
        { name: "Garbage", value: 300 },
        { name: "Water", value: 300 },
        { name: "Light", value: 200 },
        { name: "Other", value: 100 }
      ],
      barData: [
        { name: "Mon", value: 40 }, { name: "Tue", value: 30 }, { name: "Wed", value: 45 },
        { name: "Thu", value: 50 }, { name: "Fri", value: 65 }, { name: "Sat", value: 80 }
      ],
      lineData: [
        { date: "Mar 1", value: 10 }, { date: "Mar 10", value: 30 }, { date: "Mar 20", value: 50 }
      ],
      areaData: [
        { date: "Mar 1", open: 30, resolved: 20 },
        { date: "Mar 10", open: 50, resolved: 40 },
        { date: "Mar 20", open: 60, resolved: 80 }
      ]
    });
  }

  if (path === 'v1/admin/complaints') {
    return NextResponse.json({
      complaints: [
        { _id: "1", refId: "GRM-26-A7X3K9", type: "Pothole", loc: "120 Broadway", date: "2026-03-24T00:00:00Z", status: "Pending", department: "", slaBreached: true },
        { _id: "2", refId: "GRM-26-B9M2L1", type: "Lighting", loc: "Central Park West", date: "2026-03-23T00:00:00Z", status: "In Progress", department: "Transport", slaBreached: false },
        { _id: "3", refId: "GRM-26-C4V8N3", type: "Garbage", loc: "Times Sq", date: "2026-03-22T00:00:00Z", status: "Resolved", department: "Sanitation", slaBreached: false }
      ]
    });
  }

  if (path === 'v1/complaints') {
    return NextResponse.json({
      complaints: globalStore.mockComplaints
    });
  }

  if (path === 'v1/citizen/score') {
    return NextResponse.json({ score: 92, tier: 'Platinum' });
  }

  if (path.startsWith('v1/complaints/') && !path.endsWith('/pdf')) {
    const id = path.split('/')[2];
    return NextResponse.json({
      _id: id,
      refId: `GRM-26-${id.toUpperCase()}`,
      status: "In Progress",
      createdAt: "2026-03-24T09:15:00Z",
      updatedAt: "2026-03-24T09:25:00Z",
      timeline: [
        { status: "Pending", timestamp: "2026-03-24T09:15:00Z" },
        { status: "Review", timestamp: "2026-03-24T09:20:00Z" },
        { status: "Assigned", timestamp: "2026-03-24T09:25:00Z" }
      ]
    });
  }

  if (path.endsWith('/pdf')) {
    const pdfBuffer = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10, 37, 194, 165, 194, 177, 194, 170, 10]); // dummy pdf head
    return new NextResponse(pdfBuffer, { headers: { 'Content-Type': 'application/pdf' } });
  }

  return NextResponse.json({ error: "Not Found" }, { status: 404 });
}

export async function POST(request: Request, { params }: { params: Promise<{ route: string[] }> }) {
  const { route } = await params;
  const path = route.join('/');

  if (path === 'v1/auth/admin/login' || path === 'v1/auth/login' || path === 'v1/auth/register') {
    return NextResponse.json({ token: "mock_jwt_token_12345", message: "Success" });
  }

  if (path === 'v1/inference/analyze') {
    // Simulate processing
    await new Promise(r => setTimeout(r, 2000));
    return NextResponse.json({ success: true, aiConfidence: 96, detectedType: "Pothole" });
  }

  if (path === 'v1/report/init') {
    const body = await request.json().catch(() => ({}));
    if (body.lat && body.lng && globalStore.mockComplaints) {
      const newId = (globalStore.mockComplaints.length + 1).toString();
      globalStore.mockComplaints.unshift({
        _id: newId,
        refId: `GRM-26-NEW${newId}`,
        lat: body.lat,
        lng: body.lng,
        type: 'Other',
        loc: "Reported Live",
        date: new Date().toISOString(),
        status: 'Pending',
        slaBreached: false
      });
    }
    return NextResponse.json({ success: true, message: "Location marked" });
  }

  return NextResponse.json({ error: "Not Found" }, { status: 404 });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ route: string[] }> }) {
  const { route } = await params;
  const path = route.join('/');

  if (path.startsWith('v1/admin/complaints/')) {
    return NextResponse.json({ success: true, message: "Updated" });
  }

  return NextResponse.json({ error: "Not Found" }, { status: 404 });
}
