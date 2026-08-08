import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer';
import type { Garment, GradedSpec } from '@textiledb/core';
import { FlatImage } from './FlatImage.js';

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#171717',
  },
  brand: {
    fontFamily: 'Courier',
    fontSize: 11,
    color: '#737373',
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 11,
    color: '#525252',
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 10,
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    paddingBottom: 4,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  label: {
    width: 120,
    color: '#737373',
  },
  value: {
    flex: 1,
  },
  flatsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
    justifyContent: 'space-around',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    paddingVertical: 5,
    paddingHorizontal: 4,
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#e5e5e5',
    fontSize: 8,
  },
  cellMeas: { width: 70 },
  cellTol: { width: 36 },
  cellSize: { width: 32, textAlign: 'right' },
  note: {
    marginBottom: 3,
    color: '#404040',
  },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 36,
    right: 36,
    fontSize: 8,
    color: '#a3a3a3',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  chip: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: 6,
    marginBottom: 6,
    fontSize: 9,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
});

function Footer({ garmentId, page }: { garmentId: string; page: string }) {
  return (
    <View style={styles.footer} fixed>
      <Text>textiledb · {garmentId}</Text>
      <Text>{page}</Text>
    </View>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function TechPackDocument({
  garment,
  graded,
}: {
  garment: Garment;
  graded: GradedSpec;
}) {
  const displayName = garment.name ?? garment.id;
  const construction = Object.entries(garment.construction)
    .map(([k, v]) => `${k}: ${String(v)}`)
    .join(' · ');

  return (
    <Document
      title={`Tech Pack — ${displayName}`}
      author="textiledb"
      subject="Factory-ready garment tech pack"
    >
      {/* Page 1 — Summary */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>textiledb tech pack</Text>
        <Text style={styles.title}>{displayName}</Text>
        <Text style={styles.subtitle}>
          {garment.description ??
            `${garment.category} · ${garment.silhouette} silhouette`}
        </Text>

        <Text style={styles.sectionTitle}>Garment summary</Text>
        <MetaRow label="Style ID" value={garment.id} />
        <MetaRow label="Category" value={garment.category} />
        <MetaRow label="Silhouette" value={garment.silhouette} />
        <MetaRow
          label="Fabric"
          value={`${garment.fabric.fiber}${garment.fabric.weave ? ` · ${garment.fabric.weave}` : ''} · ${garment.fabric.weightGsm} gsm`}
        />
        <MetaRow label="Grade rule" value={garment.gradeRule} />
        <MetaRow label="Size range" value={garment.sizeRange.join(', ')} />
        <MetaRow label="Base size" value={graded.baseSize} />
        <MetaRow label="Construction" value={construction} />

        <Text style={styles.sectionTitle}>Colorways</Text>
        <View style={styles.chips}>
          {garment.colorways.map((c) => (
            <Text key={c.name} style={styles.chip}>
              {c.name}
              {c.pantone ? ` · ${c.pantone}` : ''}
              {c.hex ? ` · ${c.hex}` : ''}
            </Text>
          ))}
        </View>

        <Footer garmentId={garment.id} page="1 / 4 · Summary" />
      </Page>

      {/* Page 2 — Flats */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>textiledb tech pack</Text>
        <Text style={styles.title}>Technical flats</Text>
        <Text style={styles.subtitle}>{displayName}</Text>
        <View style={styles.flatsRow}>
          <FlatImage garment={garment} view="front" />
          <FlatImage garment={garment} view="back" />
        </View>
        <Footer garmentId={garment.id} page="2 / 4 · Flats" />
      </Page>

      {/* Page 3 — Graded specs */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>textiledb tech pack</Text>
        <Text style={styles.title}>Graded specifications</Text>
        <Text style={styles.subtitle}>
          Measurements in cm · Base size {graded.baseSize} · Tolerances ±cm
        </Text>

        <View style={styles.tableHeader}>
          <Text style={styles.cellMeas}>Point</Text>
          <Text style={styles.cellTol}>Tol.</Text>
          {graded.sizeRange.map((s) => (
            <Text key={s} style={styles.cellSize}>
              {s}
            </Text>
          ))}
        </View>
        {graded.rows.map((row) => (
          <View key={row.measurement} style={styles.tableRow}>
            <Text style={styles.cellMeas}>{row.measurement}</Text>
            <Text style={styles.cellTol}>±{row.tolerance}</Text>
            {graded.sizeRange.map((s) => (
              <Text key={s} style={styles.cellSize}>
                {row.sizes[s]?.toFixed(1) ?? '—'}
              </Text>
            ))}
          </View>
        ))}

        <Footer garmentId={garment.id} page="3 / 4 · Specs" />
      </Page>

      {/* Page 4 — BOM & notes */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>textiledb tech pack</Text>
        <Text style={styles.title}>BOM & construction</Text>
        <Text style={styles.subtitle}>{displayName}</Text>

        <Text style={styles.sectionTitle}>Bill of materials</Text>
        <View style={styles.tableHeader}>
          <Text style={{ width: 80 }}>Part</Text>
          <Text style={{ width: 140 }}>Material</Text>
          <Text style={{ width: 80 }}>Consumption</Text>
          <Text style={{ flex: 1 }}>Notes</Text>
        </View>
        {garment.bom.map((item, i) => (
          <View key={`${item.part}-${i}`} style={styles.tableRow}>
            <Text style={{ width: 80 }}>{item.part}</Text>
            <Text style={{ width: 140 }}>{item.material}</Text>
            <Text style={{ width: 80 }}>{item.consumption ?? '—'}</Text>
            <Text style={{ flex: 1 }}>{item.notes ?? item.supplier ?? ''}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Construction notes</Text>
        {(garment.constructionNotes ?? [
          'Follow graded specs and tolerances exactly.',
          'Match Pantone / colorway callouts before bulk.',
          'Submit fit sample against base size before grading approval.',
        ]).map((note, i) => (
          <Text key={i} style={styles.note}>
            • {note}
          </Text>
        ))}

        <Text style={styles.sectionTitle}>Colorways</Text>
        {garment.colorways.map((c) => (
          <Text key={c.name} style={styles.note}>
            • {c.name}
            {c.pantone ? ` — Pantone ${c.pantone}` : ''}
            {c.hex ? ` — ${c.hex}` : ''}
          </Text>
        ))}

        <Footer garmentId={garment.id} page="4 / 4 · BOM" />
      </Page>
    </Document>
  );
}
