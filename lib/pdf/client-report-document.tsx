import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { ClientCustomFields } from "@/lib/clients/types";
import type { TimelineEntry } from "@/lib/clients/types";
import { timelineTypeLabels } from "@/lib/clients/timeline";

export type ClientReportData = {
  companyName: string;
  logoUrl?: string | null;
  client: {
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    custom_fields: ClientCustomFields;
    last_call_at: string | null;
    last_visit_at: string | null;
  };
  timeline: TimelineEntry[];
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    color: "#111827",
  },
  header: {
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  logo: {
    width: 56,
    height: 56,
    objectFit: "contain",
  },
  companyName: {
    fontSize: 10,
    color: "#6366f1",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 8,
    color: "#374151",
  },
  row: {
    marginBottom: 4,
  },
  label: {
    color: "#6b7280",
  },
  timelineItem: {
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  timelineTitle: {
    fontWeight: 700,
    marginBottom: 2,
  },
  muted: {
    color: "#6b7280",
    fontSize: 10,
  },
});

function formatPdfDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) {
    return null;
  }
  return (
    <Text style={styles.row}>
      <Text style={styles.label}>{label}: </Text>
      {value}
    </Text>
  );
}

export function ClientReportDocument({ companyName, logoUrl, client, timeline }: ClientReportData) {
  const customFieldEntries = Object.entries(client.custom_fields);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            {logoUrl ? <Image src={logoUrl} style={styles.logo} /> : null}
            <View>
              <Text style={styles.companyName}>{companyName}</Text>
              <Text style={styles.title}>{client.name}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact details</Text>
          <DetailRow label="Email" value={client.email} />
          <DetailRow label="Phone" value={client.phone} />
          <DetailRow label="Address" value={client.address} />
          <DetailRow
            label="Last call"
            value={client.last_call_at ? formatPdfDate(client.last_call_at) : null}
          />
          <DetailRow
            label="Last visit"
            value={client.last_visit_at ? formatPdfDate(client.last_visit_at) : null}
          />
        </View>

        {client.notes ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text>{client.notes}</Text>
          </View>
        ) : null}

        {customFieldEntries.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Custom fields</Text>
            {customFieldEntries.map(([key, value]) => (
              <Text key={key} style={styles.row}>
                <Text style={styles.label}>{key}: </Text>
                {value}
              </Text>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Timeline</Text>
          {timeline.length === 0 ? (
            <Text style={styles.muted}>No interactions recorded.</Text>
          ) : (
            timeline.map((entry) => (
              <View key={entry.id} style={styles.timelineItem}>
                <Text style={styles.timelineTitle}>{timelineTypeLabels[entry.type]}</Text>
                <Text style={styles.muted}>{formatPdfDate(entry.occurred_at)}</Text>
                {entry.content ? <Text>{entry.content}</Text> : null}
              </View>
            ))
          )}
        </View>
      </Page>
    </Document>
  );
}
