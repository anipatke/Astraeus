# Hyades snapshot notes

The technical notes and licence reading behind the credits of the Hyades demo (`app.html?experience=hyades`). The demo is in the public site build from O-105 T-483, with `data/hyades-hr24.json` (927 members) and `data/aldebaran.json`. The credit lines each source asks for are on the site's Data page (Credits); the demo's About reads them from `CREDITS.md`, never from this file (I-218).

## Sources

- Hunt & Reffert 2024, "Improving the open cluster census. III. Using cluster masses, radii, and dynamics to create a cleaned open cluster catalogue", A&A 686, A42. VizieR J/A+A/686/A42, tables `members` and `clusters`, `Name=Melotte_25` (the Hyades). <https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=J/A%2BA/686/A42/members&Name=Melotte_25&-out.all&-out.max=2000>
- Gaia DR3 (ESA/Gaia/DPAC): the positions, parallaxes and photometry in the members table are Gaia DR3 values.
- Aldebaran (HIP 21421): van Leeuwen 2007, "Validation of the new Hipparcos reduction", A&A 474, 653 (VizieR I/311/hip2) for position, parallax and proper motion; V magnitude from ESA 1997, The Hipparcos and Tycho Catalogues (VizieR I/239/hip_main). B-V is 1.538 in both.

## What the data is

- Frame and epoch: ICRS, epoch J2016.0 (Gaia DR3). Aldebaran is ICRS at J1991.25 (Hipparcos); its motion is not propagated (about 4.9 arcsec in 24.75 yr, negligible here).
- Units: RA and Dec in degrees; parallax and its error in mas; G and BP-RP in mag.
- Membership: every Hunt & Reffert member of Melotte 25, 927 stars (`clusters.N`). 386 of them (`inrt = 1`) are inside the tidal radius; `Prob` and `inrt` are kept per row so a consumer can filter.
- Depth: each star's distance is 1/parallax (27.6 to 112 pc). Every parallax error is under 10% of its parallax, so no depth is assumed or modelled.
- Colour and size come from G and BP-RP through `src/starMapping.ts` (one display mapping shared by the whole scene; the colour is a display choice, not a measured colour).
- Aldebaran has no Gaia G or BP-RP, so `gaiaFromJohnson` converts its V 0.87 and B-V 1.538 with the Gaia DR3 documentation's photometric relations (Table 5.9, from the Riello et al. 2021 Gaia EDR3 photometric calibration, A&A 649, A3): BP-RP = 1.89 and G = 0.19 (scatter about 0.07 mag in colour). The coefficients were read from the documentation page by a summarising tool and not compared with the printed table.
- Aldebaran is a foreground star (`member: false`), about 20.4 pc away.
- ICRS is treated as EQJ when converting to km (they differ by under 0.1 arcsec).
- `src/stress.ts` is synthetic (`provenance.sourceType: "illustrative"`): made-up points shaped like the cluster, never data.

## Reuse terms, read 2026-12-04 and 2026-12-05

- CDS/VizieR, <https://cds.unistra.fr/legals/>: "The Data Sets must be cited in any work or product that uses them by including - if available - the DOI (Digital Object Identifier), as well as the source by mentioning the CDS service that supplied them ... at least: ... \"CDS/VizieR\"". Suggested acknowledgement: "This research has made use of the VizieR catalogue access tool, CDS, Strasbourg Astronomical Observatory, France" (DOI 10.26093/cds/vizier). The page's "any other use ... without the prior written consent of the CDS is prohibited" sentence is about the CDS logos.
- Hunt & Reffert 2024 (VizieR J/A+A/686/A42): no catalogue licence was found (the catalogue ReadMe returned 404 on 2026-12-05). The arXiv preprint 2403.05143 is CC BY 4.0. Owner decision: "Cite and publish" (cite the paper and the data set, name CDS/VizieR).
- Gaia DR3, <https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/>: "The Gaia data are open and free to use, provided credit is given to 'ESA/Gaia/DPAC'." ESA's terms table form: "Credit: ESA, Gaia DPAC". The acknowledgement is "This work has made use of data from the European Space Agency (ESA) mission Gaia". Cite Gaia Collaboration 2016 (The Gaia mission) and Gaia Collaboration 2023 (Gaia DR3: Summary of the contents and survey properties). All 927 stars' values are Gaia DR3.
- Hipparcos (Aldebaran only), <https://www.cosmos.esa.int/web/hipparcos/catalogues> and <https://www.cosmos.esa.int/web/esdc/terms-and-conditions>: "The Hipparcos and Tycho Catalogues are distributed under the CC BY-NC 3.0 IGO licence"; credit "Credit: ESA". Cite ESA 1997, ESA SP-1200, and van Leeuwen 2007 for the new reduction values used. NonCommercial: the public site is not commercial; revisit if that changes. Owner decision: "Keep it, credit ESA".
- 2026-12-04, owner decision "Push as is, with credits": the extract was first published on a public GitHub branch.
