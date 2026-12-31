// Instance small details with the rest of the landscape. Keep the main walking routes clear.
export function decorate({ b, r, snow, fire, city, gem }) {
  const { sin, cos, PI } = Math,
    sphere = (x, y, z, s, c) => b('ball', x, y, z, s, s, s, c),
    block = (x, y, z, w, h, d, c, angle = 0) => b('box', x, y, z, w, h, d, c, 0, angle),
    glow = (x, y, z, w, h, c) => b('ball', x, y, z, w, h, w, c, 0, 0, 0, true)
  const metal = city ? '#22566b' : fire ? '#50283b' : '#416494',
    rim = city ? '#ebb873' : fire ? '#fa9852' : '#eee7bb'
  const ivory = '#fff5d8',
    light = snow ? '#abfff5' : fire ? '#ffde68' : '#fff6c2'
  const ground = snow ? '#87bfdc' : fire ? '#492d49' : '#db9793'
  const garden = snow
    ? ['#9cffef', '#ffffff', '#899ef8']
    : fire
      ? ['#ff7652', '#ffbd32', '#fc7e9d']
      : ['#ffc851', '#ed769c', '#ffffc9']
  const ledge = (x, z, w, h, d, c) => block(x, h / 2 - 0.43, z, w, h, d, c)
  function blossom(x, y, z, c, s) {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257
      b('ball', x + cos(a) * s * 0.54, y, z + sin(a) * s * 0.54, s * 0.52, s * 0.36, s * 0.49, c)
    }
    sphere(x, y + s * 0.29, z, s * 0.37, '#ffcf59')
  }
  function bed(x, z, w) {
    ledge(x, z, w, 0.37, 0.84, metal)
    block(x, -0.057, z, w + 0.08, 0.085, 0.94, rim)
    for (let i = 0; i < w * 6; i++) {
      const u = x + (r() - 0.5) * (w - 0.14),
        v = z + (r() - 0.5) * 0.55,
        h = 0.05 + r() * 0.17
      if (!city && i % 3 === 1) {
        b('ice', u, h, v, 0.12, h * 2.7 + 0.24, 0.15, fire ? '#ff8c46' : '#68eedd', r() - 0.5)
        continue
      }
      b('ball', u, h - 0.08, v, 0.24, 0.21, 0.22, city ? '#50906c' : snow ? '#57869a' : '#833958')
      blossom(u, h + 0.08, v, garden[i % 3], 0.14 + r() * 0.06)
    }
  }
  function beacon(x, z, h = 1.67) {
    b('drum', x, -0.32, z, 0.29, 0.22, 0.29, metal)
    b('drum', x, h * 0.5 - 0.35, z, 0.068, h, 0.069, metal)
    for (const dy of [-0.48, -0.4, 0.17]) b('drum', x, h + dy, z, 0.172, 0.075, 0.172, rim)
    glow(x, h - 0.12, z, 0.18, 0.305, light)
    for (const sign of [-1, 1]) block(x + sign * 0.175, h - 0.12, z, 0.027, 0.53, 0.037, metal)
    b('cone', x, h + 0.25, z, 0.312, 0.32, 0.31, metal)
    sphere(x, h + 0.443, z, 0.078, rim)
    if (snow) b('cone', x, h + 0.31, z, 0.302, 0.24, 0.306, '#effbff')
  }
  for (const s of [-1, 1]) {
    bed(s * 3.78, 5.18, 3.58)
    beacon(s * 1.67, 5.65)
    beacon(s * 5.93, 5.56, 2.04)
    for (let i = 0; i < 15; i++) {
      const u = i / 14,
        x = s * (1.67 + u * 4.26),
        y = 1.88 + u * 0.37 - 0.51 * 4 * u * (1 - u)
      b('box', x, y, 5.65, 0.328, 0.024, 0.02, metal, s * (-0.4 + 0.8 * u))
      if (i % 2 === 1) {
        block(x, y - 0.067, 5.65, 0.02, 0.132, 0.02, rim)
        glow(x, y - 0.16, 5.65, 0.061, 0.091, i % 4 === 1 ? light : '#ffbd87')
      }
    }
  }
  for (let j = 0; j < 22; j++) {
    const z = 5.75 + j * 0.608,
      center = -sin(j * 0.24) * 1.24
    for (let i = -1; i <= 1; i++) {
      const x = center + i * 0.65
      if (!city)
        b(
          'drum',
          x,
          -0.397,
          z,
          0.314,
          0.039,
          0.277,
          (j + i) % 3 ? (snow ? '#dceffa' : '#996070') : snow ? '#edf9ff' : '#79495e',
          0,
          r() * 0.86,
        )
      else block(x, -0.396, z, 0.604, 0.048, 0.556, (i + j) % 2 ? '#e6a1a3' : '#fcf1dc')
    }
    for (let s of [-1, 1]) {
      const x = center + s * 1.14
      if (j % 2 === 0) b('ice', x, -0.357, z, 0.105, 0.047, 0.105, rim, 0, 0.78)
      for (let i = 0; i < 4; i++) {
        const u = x + s * r() * 4.76,
          v = z + (r() - 0.5) * 1.38
        b('ball', u, -0.349, v, 0.057 + r() * 0.052, 0.016, 0.041, garden[(i + j) % 3], 0, r() * PI)
      }
    }
  }
  for (const [x, z] of [
    [-9.63, 10.42],
    [-9.62, 16.41],
    [5.98, 10.54],
    [5.98, 13.52],
    [11.47, 13.53],
    [11.47, 10.55],
    [-4, 19.74],
    [-0.97, 19.74],
    [-4, 22.97],
    [-0.97, 22.97],
  ])
    beacon(x, z, 1.38)
  if (snow) {
    function fir(x, z, h) {
      b('drum', x, 0.02, z, 0.11, 0.98, 0.1, '#88546a')
      for (let i = 0; i < 4; i++) {
        const y = h * (0.16 + i * 0.184),
          w = h * (0.315 - 0.047 * i)
        b('cone', x, y, z, w, h * 0.45, w, '#428198')
        b('cone', x, y + h * 0.079, z, w * 0.983, h * 0.405, w * 0.987, '#e9faff')
        for (let k = 0; k < 6; k++) {
          const a = (k * PI) / 3 + i * 0.5
          glow(
            x + cos(a) * w * 0.9,
            y - h * 0.123,
            z + sin(a) * w * 0.9,
            0.051,
            0.052,
            k % 2 ? '#93ffed' : '#ffda96',
          )
        }
      }
      b('ice', x, h * 0.999, z, 0.142, 0.26, 0.139, '#ffde89')
    }
    for (const [x, z, h] of [
      [-6.76, 6.41, 3.74],
      [-7.88, 8.3, 2.54],
      [5.78, 6.45, 2.91],
      [-9, 18.16, 3.24],
      [4.9, 15.5, 1.89],
      [12, 16.7, 2.6],
      [-6.8, 22.7, 2.58],
    ])
      fir(x, z, h)
    for (const [x, z] of [
      [-3.6, 7.85],
      [4.85, 9.33],
      [-7.4, 18.5],
    ]) {
      sphere(x, 0.05, z, 0.457, '#ecf9ff')
      sphere(x, 0.695, z, 0.344, '#fcfcff')
      for (const s of [-1, 1]) {
        sphere(x + s * 0.124, 0.75, z + 0.308, 0.041, metal)
        b('box', x + s * 0.53, 0.27, z, 0.058, 0.53, 0.056, '#8b6263', -s * 0.957)
      }
      b('cone', x, 0.665, z + 0.389, 0.073, 0.299, 0.071, '#ee8333', 0, 0, 1.57)
      b('drum', x, 0.46, z, 0.375, 0.15, 0.368, '#d84570')
      block(x + 0.165, 0.22, z + 0.399, 0.138, 0.44, 0.087, '#e55279')
      b('cone', x, 0.998, z, 0.397, 0.38, 0.399, '#4b85b4')
      sphere(x, 1.211, z, 0.093, ivory)
    }
    for (const [x, z] of [
      [3, 9],
      [-7, 14],
      [2, 25],
    ]) {
      for (let i = 0; i < 45; i++) {
        const a = r() * 6.28,
          rad = 2 + r() * 0.81
        b(
          'rock',
          x + cos(a) * rad,
          -0.39,
          z + sin(a) * rad * 0.84,
          0.14 + r() * 0.29,
          0.103 + r() * 0.22,
          0.153 + r() * 0.12,
          i % 2 ? '#fafcff' : '#95bddb',
        )
      }
      gem(x + 1.98, z - 1.1, 1.32)
      for (let i = 0; i < 14; i++) {
        const a = r() * 6.28
        b(
          'box',
          x + sin(a) * 1.7,
          -0.346,
          z + cos(a) * 1.16,
          0.21 + r() * 0.48,
          0.015,
          0.037,
          '#dcffff',
          0,
          a - 0.35,
        )
      }
    }
    for (let i = 0; i < 13; i++) {
      const x = -10.4 + i * 2.26
      for (let j = 0; j < 4; j++)
        b('ice', x + r(), r() * 1.5, 31.7, 0.64 + r(), 2.61 + r() * 3.29, 0.81, garden[j % 3], r() - 0.5)
    }
  } else if (fire) {
    function brazier(x, z, s) {
      b('drum', x, -0.14, z, 0.44 * s, 0.61, 0.42 * s, metal)
      b('drum', x, 0.24, z, 0.332 * s, 0.29, 0.33 * s, rim)
      b('cone', x, 0.57, z, 0.65 * s, 0.42, 0.65 * s, '#512e45', 0, 0, PI)
      b('drum', x, 0.814, z, 0.617 * s, 0.103, 0.614 * s, '#ec6741')
      for (let i = -2; i <= 2; i++)
        b(
          'ice',
          x + i * 0.19 * s,
          1.04,
          z,
          0.211 * s,
          (i === 0 ? 0.86 : 0.6) * s,
          0.204,
          i % 2 ? '#ff6535' : '#ffe070',
          -0.173 * i,
          0,
          0,
          true,
        )
    }
    for (const s of [-1, 1]) {
      brazier(s * 3.62, 7.17, 0.85)
      for (const [x, z] of [
        [s * 5.9, 6.47],
        [s * 5.92, 15.18],
        [s * 5.7, 19.46],
      ]) {
        for (let i = 0; i < 8; i++) {
          const a = i * 2.4,
            dx = x + cos(a) * 0.72,
            dz = z + sin(a) * 0.71,
            h = 0.35 + r() * 1.4
          b('rock', dx, h * 0.32 - 0.37, dz, 0.44, h * 0.7, 0.42, i % 3 ? metal : '#78384e')
          b('ice', dx, h * 0.42, dz, 0.171, 0.62, 0.19, i % 2 ? '#f45275' : '#ffad41', sin(a) * 0.72)
        }
        gem(x, z, 1.87)
      }
    }
    for (let j = 0; j < 60; j++) {
      const z = 5.65 + r() * 14,
        x = (j % 2 ? 1 : -1) * (2.46 + r() * 3.44)
      for (let i = 0; i < 5; i++) {
        const a = i * 0.974 + j
        block(
          x + cos(a) * 0.269,
          -0.38,
          z + sin(a) * 0.289,
          0.38,
          0.028,
          0.053,
          i === 2 ? '#ffc040' : '#e9573e',
          -a - PI * 0.5,
        )
      }
    }
    for (let i = 0; i < 10; i++) {
      const x = -10.7 + i * 2.11,
        z = 30.84
      ledge(x, z, 1.67, 2.37, 0.76, metal)
      b('cone', x, 2.63, z, 1.17, 1.51, 1.07, '#aa445e')
      block(x, 0.85, z - 0.414, 0.37, 1.77, 0.065, '#ff8733')
      b('ice', x, 3.6, z, 0.158, 0.531, 0.156, rim)
    }
  } else if (city) {
    function tree(x, z, c) {
      ledge(x, z, 1.59, 0.389, 1.51, '#496576')
      block(x, 0.012, z, 1.67, 0.141, 1.59, '#e8b588')
      b('drum', x, 0.99, z, 0.143, 2.02, 0.145, '#784953')
      for (let j = 0; j < 5; j++) {
        const a = j * 1.256
        b('drum', x + sin(a) * 0.31, 1.58, z + cos(a) * 0.31, 0.081, 1.26, 0.079, '#885158', 0, a, 0.69)
        b('ball', x + 0.65 * sin(a), 2.12 + r() * 0.43, z + 0.65 * cos(a), 0.71, 0.655, 0.695, c)
      }
      for (let i = 0; i < 62; i++) {
        const a = i * 2.4,
          d = r() * 1.25
        const color = i % 3 ? c : i % 2 ? '#fff4cc' : '#ffb1c0'
        b(
          'ball',
          x + cos(a) * d,
          3.34 - d * 0.55 - r() * 0.38,
          z + sin(a) * d,
          0.218,
          0.211,
          0.262,
          color,
        )
        b('ball', x + cos(a) * d * 1.54, -0.367, z + sin(a) * d * 1.44, 0.074, 0.019, 0.056, color)
      }
    }
    for (const [x, z, c] of [
      [-6.93, 6.81, '#e978ae'],
      [5.68, 7.04, '#ffc33e'],
      [-6.55, 17.37, '#a98ae4'],
      [4.75, 16.4, '#ff8294'],
      [12.14, 16.47, '#ffc74e'],
    ])
      tree(x, z, c)
    for (const [x, z] of [
      [-5.36, 10.72],
      [3.47, 14.41],
      [-7.92, 20],
    ]) {
      b('drum', x, 0.62, z, 0.059, 2.46, 0.058, metal)
      b('drum', x, 0.36, z, 0.743, 0.109, 0.742, '#9f5b53')
      b('cone', x, 2, z, 1.49, 0.86, 1.49, '#ee7c6f')
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6
        b('box', x + sin(a) * 0.654, 2.059, z + cos(a) * 0.654, 0.078, 0.062, 1.49, ivory, 0, a, 0.283)
        sphere(x + sin(a) * 1.39, 1.615, z + cos(a) * 1.39, 0.102, rim)
      }
      for (const s of [-1, 1]) {
        b('drum', x + s * 0.28, 0.531, z, 0.108, 0.207, 0.109, ivory)
        b('drum', x + s * 0.28, 0.64, z, 0.086, 0.014, 0.086, '#703e32')
      }
    }
    for (const x of [6.4, 11.14])
      for (const z of [8.46, 14.84]) {
        block(x, 0.54, z, 0.086, 2.06, 0.081, metal)
        block(x, 1.48, z, 0.42, 0.859, 0.308, metal)
        for (let i = 0; i < 3; i++)
          glow(x, 1.71 - i * 0.23, z + 0.161, 0.092, 0.091, ['#ff5463', '#ffde89', '#54f7b6'][i])
      }
    for (let i = 0; i < 12; i++) bed(-9 + i * 2.03, 30.38, 1.973)
  }
}
