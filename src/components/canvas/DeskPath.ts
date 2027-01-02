// Pose and velocity at each resting composition. All eight channels share the
// same Hermite curve, including the lens shift used to make room for type.
type Pose = [number, number, number, number, number, number, number, number];
type Stop = [number, Pose, Pose];

export function deskPath(aspect: number) {
  const mobile = aspect <= 1.1;
  const cup = mobile
    ? Math.max(0.56, 0.55 / aspect)
    : Math.max(0.46, 0.92 / aspect);
  const metro = mobile
    ? Math.max(1.6, 1.46 / aspect) - 0.18
    : Math.max(1.48, 2.91 / aspect - 0.26);
  const lens = mobile
    ? Math.max(0.37, 0.315 / aspect)
    : Math.max(0.35, 0.48 / aspect);
  const stops: Stop[] = [
    [
      0,
      mobile
        ? [0.9, 1.85, Math.max(2.3, 1.65 / aspect), 0, 1.01, -0.02, 0, -0.04]
        : [0.68, 1.76, 2.36, 0, 1.01, -0.02, 0, -0.075],
      [0.26, 0.04, -0.14, 0, 0, 0, 0, 0],
    ],
    [
      0.2,
      [
        0.63,
        1.55,
        mobile ? Math.max(1.9, 1.72 / aspect) : 1.91,
        0,
        1.1,
        -0.18,
        mobile ? 0 : 0.205,
        mobile ? -0.18 : 0,
      ],
      [-0.39, -0.22, -0.29, 0, 0.05, -0.07, 0, 0],
    ],
    [
      0.37,
      [
        -0.045,
        1.23,
        metro,
        0,
        1.18,
        -0.22,
        mobile ? 0 : -0.212,
        mobile ? -0.19 : 0,
      ],
      [-0.28, -0.16, -0.29, -0.065, -0.08, 0.07, 0, 0],
    ],
    [
      0.55,
      mobile
        ? [
            -0.272,
            0.83 + 0.51 * cup,
            0.209 + 0.86 * cup,
            -0.305,
            0.835,
            0.218,
            0,
            -0.235,
          ]
        : [-0.254, 1.005, 0.215 + cup, -0.293, 0.832, 0.215, 0.212, 0],
      [0.21, -0.045, -0.12, 0.075, -0.025, 0.03, 0, 0],
    ],
    [
      0.72,
      [
        0.447,
        mobile ? 1.01 : 0.962,
        0.208 + lens,
        0.542,
        0.85,
        0.188,
        mobile ? 0 : -0.21,
        mobile ? -0.2 : 0,
      ],
      [0.17, 0.035, 0.11, 0.06, 0.025, -0.025, 0, 0],
    ],
    [
      0.86,
      [
        0.18,
        1.34,
        1.5,
        -0.2,
        1.14,
        -0.18,
        mobile ? 0 : 0.27,
        mobile ? -0.16 : 0,
      ],
      [-0.26, 0.17, 0.59, -0.17, 0.11, -0.07, 0, 0],
    ],
    [
      1,
      [-0.45, 1.62, mobile ? 2.95 : 2.38, 0, 1.03, -0.05, 0, 0.13],
      [-0.16, 0.07, 0.22, 0.08, 0, 0, 0, 0],
    ],
  ];
  const pose = new Float64Array(9);
  return (progress: number) => {
    let i = 0;
    while (i < stops.length - 2 && progress > stops[i + 1][0]) i++;
    const [start, a, va] = stops[i],
      [end, b, vb] = stops[i + 1];
    const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    const s = t * t * (3 - 2 * t);
    // Velocities are per section. Normalize unequal chapter durations.
    const k = (end - start) / 0.17;
    for (let j = 0; j < 8; j++) {
      pose[j] =
        a[j] +
        (b[j] - a[j]) * s +
        k * t * (1 - t) * ((1 - t) * va[j] - t * vb[j]);
    }
    const arch = 16 * t * t * (1 - t) * (1 - t);
    const bank = [0.014, -0.023, 0.046, -0.042, 0.029, -0.018][i]!;
    pose[8] = arch * bank * (mobile ? 0.62 : 1);
    // Arc around the monitor, then follow the desk surface toward the lens.
    if (start === 0.37) {
      pose[0] -= arch * 0.145;
      pose[1] += arch * 0.105;
      pose[2] += arch * 0.09;
      pose[4] -= arch * 0.028;
    }
    // Keep both objects in view while crossing the keyboard. The arch
    // has zero slope at both ends, preserving the incoming velocities.
    if (start === 0.55) {
      pose[0] += arch * 0.085;
      pose[1] += arch * (mobile ? 0.46 : 0.34);
      pose[2] += arch * (mobile ? 0.92 / aspect : 0.99 / aspect);
    }
    return pose;
  };
}
