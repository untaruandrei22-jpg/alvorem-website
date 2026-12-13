const fields = ['id','date','type','related','sku','product','category','customer','channel','qty','gross','discount','net','cogs'];
const numeric = new Set(['qty','gross','discount','net','cogs']);

// These bundled fixtures use unquoted CSV fields with no embedded commas or newlines.
export function parseFixture(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== fields.join(',')) throw Error('Structura exportului diferă de formatul demonstrativ.');
  return lines.map(line => {
    const values = line.split(',');
    if (values.length !== fields.length) throw Error('Rând CSV incomplet.');
    return Object.fromEntries(fields.map((key, index) => {
      const value = values[index];
      if (!numeric.has(key)) return [key, value];
      if (!/^-?\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
        throw Error('Valoare numerică invalidă.');
      }
      return [key, Number(value)];
    }));
  });
}
function totals(rows) {
  const sum = rows.reduce((a, r) => ({net:a.net+r.net, cogs:a.cogs+r.cogs}), {net:0,cogs:0});
  const margin = sum.net - sum.cogs;
  return {...sum, margin, rate:sum.net ? 100 * margin / sum.net : null};
}
function index(rows) {
  const byId = new Map();
  for (const row of rows) {
    if (!row.id || byId.has(row.id)) throw Error('Cheie de document absentă sau duplicată.');
    if (row.net !== row.gross - row.discount) throw Error('Valoarea netă nu corespunde valorii brute și discountului.');
    byId.set(row.id, row);
  }
  return byId;
}
export function reconcile(management, finance, evidence, filters = {}) {
  const controls = finance.filter(row => row.type === 'control');
  if (controls.length !== 1) throw Error('Este necesar un singur total financiar de control.');
  const control = controls[0];
  const closedMonth = control.date.slice(0,7);
  const a = index(management);
  const b = index(finance.filter(row => row.type !== 'control'));
  const all = [...new Set([...a.keys(), ...b.keys()])].map(id => {
    const reported = a.get(id), reconciled = b.get(id);
    const record = reconciled ?? reported;
    if ([reported,reconciled].some(row => row && (row.date.slice(0,7) !== closedMonth ||
        row.category !== record.category || row.channel !== record.channel))) {
      throw Error('Perioada sau dimensiunile documentului nu corespund.');
    }
    const net = (reconciled?.net ?? 0) - (reported?.net ?? 0);
    const cogs = (reconciled?.cogs ?? 0) - (reported?.cogs ?? 0);
    return {id, reported, reconciled, ...{category:record.category,channel:record.channel}, net,cogs,
      impact:net-cogs, finding:evidence[id] ?? {
        label:'Diferență de verificat', evidence:'Documentele din cele două exporturi necesită verificare.',
        action:'Confirmați sursa și regula de mapare.', owner:'Financiar'
      }};
  });
  const selected = all.filter(item => (!filters.category || item.category === filters.category) &&
    (!filters.channel || item.channel === filters.channel));
  const rowsFrom = key => selected.flatMap(item => item[key] ? [item[key]] : []);
  const reported = totals(rowsFrom('reported'));
  const reconciled = totals(rowsFrom('reconciled'));
  const exceptions = selected.filter(item => item.net || item.cogs)
    .sort((left,right) => Math.abs(right.impact)-Math.abs(left.impact) || left.id.localeCompare(right.id));
  const check = filters.category || filters.channel ? null : totals([control]);
  const residual = check ? {net:reconciled.net-check.net,cogs:reconciled.cogs-check.cogs,
    margin:reconciled.margin-check.margin} : null;
  return {reported,reconciled,exceptions,check,residual,closedMonth,dimensions:{
    category:[...new Set(all.map(item=>item.category))].sort(),
    channel:[...new Set(all.map(item=>item.channel))].sort()
  }};
}
