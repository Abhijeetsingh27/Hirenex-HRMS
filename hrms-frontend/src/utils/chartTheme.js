/** Recharts axis, grid & tooltip styles — high contrast in light and dark mode */

export function getChartTheme(palette, isDark) {
  const tick = {
    fill: palette.chartText,
    fontSize: 12,
    fontWeight: 600,
  };
  const tickSm = { ...tick, fontSize: 11 };

  return {
    isDark,
    axisTick: tick,
    axisTickSm: tickSm,
    axisStroke: 'transparent',
    polarGrid: palette.chartPolarGrid,
    cartesianGrid: palette.chartGrid,
    tooltip: {
      contentStyle: {
        background: isDark ? '#1E2A3A' : '#1B263B',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(27,38,59,0.25)'}`,
        borderRadius: 10,
        color: '#FFFFFF',
        fontSize: 13,
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
      },
      labelStyle: { color: '#E0E1DD', fontWeight: 700 },
      itemStyle: { color: '#FFFFFF', fontWeight: 500 },
    },
    legend: { color: palette.chartText },
  };
}
