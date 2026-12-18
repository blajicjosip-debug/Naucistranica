/**
 * Mali remark dodatak: ==tekst== u Markdownu postaje <mark>tekst</mark> (označeno markerom).
 */
type Cvor = { type: string; value?: string; children?: Cvor[]; data?: Record<string, unknown> };

const UZORAK = /==([^=\n]+?)==/g;

function obradi(cvor: Cvor) {
  if (!cvor.children) return;
  const nova: Cvor[] = [];
  for (const dijete of cvor.children) {
    if (dijete.type === "text" && dijete.value?.includes("==")) {
      let zadnji = 0;
      for (const m of dijete.value.matchAll(UZORAK)) {
        if (m.index! > zadnji) nova.push({ type: "text", value: dijete.value.slice(zadnji, m.index) });
        nova.push({ type: "marker", data: { hName: "mark" }, children: [{ type: "text", value: m[1] }] });
        zadnji = m.index! + m[0].length;
      }
      if (zadnji < dijete.value.length) nova.push({ type: "text", value: dijete.value.slice(zadnji) });
    } else {
      obradi(dijete);
      nova.push(dijete);
    }
  }
  cvor.children = nova;
}

export default function remarkMarker() {
  return (stablo: Cvor) => obradi(stablo);
}
