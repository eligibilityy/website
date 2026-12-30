import localFont from "next/font/local";

const main = localFont({
  src: "../../app/fonts/liya-soft/LiyaSoft-Variable.woff2",
  weight: "300 900",
  variable: "--font-soft-main",
});

/** Vietnamese and the rarer signs. Loads only where they are used. */
const more = localFont({
  src: "../../app/fonts/liya-soft/LiyaSoft-More.woff2",
  weight: "300 900",
  variable: "--font-soft-more",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+01A0-01A1, U+01AF-01B0, U+01E6-01E7, U+02C7, U+02D8-02D9, U+02DB, U+02DD, U+0394, U+03A9, U+03C0, U+1E80-1E85, U+1E9E, U+1EA0-1EF9, U+2032-2033, U+2070, U+2074-207E, U+2080-208E, U+20A9, U+20AB, U+20B9-20BA, U+20BF, U+20DD, U+2103, U+2109, U+2116-2117, U+2120, U+2126, U+2153-215E, U+21AA, U+21B4, U+21B6-21B7, U+21BA, U+21C5-21C6, U+21D4, U+21E4-21E5, U+2202, U+2206, U+220F, U+2211, U+221A, U+221E, U+222B, U+2248, U+2260, U+2264-2265, U+22EE-22EF, U+2300, U+2302, U+2315, U+238B, U+23CF, U+23ED-23EE, U+23F4-23FA, U+2423, U+2469, U+24D8, U+24EA, U+24FF, U+25A0-25A1, U+25B2-25B3, U+25B6-25B7, U+25BC-25BD, U+25C0-25C1, U+25C6-25C7, U+25C9-25CB, U+25CF, U+25E6, U+2610-2612, U+2630, U+263D, U+2660, U+2663, U+2666, U+266B, U+2691, U+26A0, U+270E, U+2714-2716, U+2718, U+271A, U+2726, U+2731, U+277F, U+2912-2913, U+2921-2922",
    },
  ],
});

export const liyaSoft = `${main.variable} ${more.variable}`;
