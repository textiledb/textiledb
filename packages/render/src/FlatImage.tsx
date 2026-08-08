import { Image, View, Text, StyleSheet } from '@react-pdf/renderer';
import { Resvg } from '@resvg/resvg-js';
import type { Garment } from '@textiledb/core';
import { renderFlatSvg } from '@textiledb/flats';
import type { FlatView } from '@textiledb/flats';

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 9,
    fontFamily: 'Courier',
    color: '#525252',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  image: {
    width: 200,
    height: 250,
    objectFit: 'contain',
  },
});

export function svgToPngDataUri(svg: string, scale = 3): string {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'zoom', value: scale },
    background: 'white',
  });
  const png = resvg.render().asPng();
  return `data:image/png;base64,${Buffer.from(png).toString('base64')}`;
}

export function FlatImage({
  garment,
  view,
}: {
  garment: Garment;
  view: FlatView;
}) {
  const svg = renderFlatSvg(garment, view);
  const dataUri = svgToPngDataUri(svg);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{view}</Text>
      <Image src={dataUri} style={styles.image} />
    </View>
  );
}
