import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";

import { getClientForCompany, getClientTimeline } from "@/lib/clients/queries";
import { requireCompanyForOwner } from "@/lib/company/queries";
import { ClientReportDocument } from "@/lib/pdf/client-report-document";

type RouteContext = {
  params: Promise<{ clientId: string }>;
};

function safeFilename(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "client";
}

export async function GET(_request: Request, context: RouteContext) {
  const { clientId } = await context.params;
  const { company } = await requireCompanyForOwner();

  const client = await getClientForCompany(company.id, clientId);
  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  const timeline = await getClientTimeline(company.id, clientId);

  const buffer = await renderToBuffer(
    ClientReportDocument({
      companyName: company.name,
      logoUrl: company.logo_url,
      client,
      timeline,
    }),
  );

  const filename = `${safeFilename(client.name)}-report.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
