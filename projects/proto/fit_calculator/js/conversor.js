// Conversion factors (all relative to base unit)
const rules = {
  // PESO (base: kg)
  kg:  { to: v => v,             from: v => v             },
  lbs: { to: v => v / 2.20462,  from: v => v * 2.20462   },
  g:   { to: v => v / 1000,     from: v => v * 1000       },
  oz:  { to: v => v / 35.274,   from: v => v * 35.274     },

  // DISTÂNCIA (base: km)
  km:  { to: v => v,             from: v => v             },
  mi:  { to: v => v * 1.60934,  from: v => v / 1.60934   },
  m:   { to: v => v / 1000,     from: v => v * 1000       },
  ft:  { to: v => v / 3280.84,  from: v => v * 3280.84   },

  // VELOCIDADE (base: kmh)
  kmh: { to: v => v,             from: v => v             },
  mph: { to: v => v * 1.60934,  from: v => v / 1.60934   },
  ms2: { to: v => v * 3.6,      from: v => v / 3.6       },
  kn:  { to: v => v * 1.852,    from: v => v / 1.852      },

  // TEMPERATURA (base: C)
  c:   { to: v => v,             from: v => v             },
  f:   { to: v => (v - 32) * 5/9, from: v => v * 9/5 + 32 },
  k:   { to: v => v - 273.15,   from: v => v + 273.15    },
};

const groups = {
  peso:       ['kg', 'lbs', 'g', 'oz'],
  distancia:  ['km', 'mi', 'm', 'ft'],
  velocidade: ['kmh', 'mph', 'ms2', 'kn'],
  temperatura:['c', 'f', 'k'],
};

function getGroup(unit) {
  return Object.keys(groups).find(g => groups[g].includes(unit));
}

let converting = false;

function conv(source, rawVal) {
  if (converting) return;
  converting = true;

  const val = parseFloat(rawVal);
  const group = getGroup(source);
  if (!group) { converting = false; return; }

  const baseVal = isNaN(val) ? null : rules[source].to(val);

  groups[group].forEach(unit => {
    if (unit === source) return;
    const el = document.getElementById('c-' + unit);
    if (!el) return;
    if (baseVal === null || isNaN(baseVal)) {
      el.value = '';
    } else {
      const converted = rules[unit].from(baseVal);
      el.value = isFinite(converted) ? +converted.toFixed(6) : '';
    }
  });

  converting = false;
}
