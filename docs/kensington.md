# Kensington Market in daylight

**Based on [Toronto by Houssam Haidar](https://github.com/hhaidar/toronto-simulator).** Modified 29 December 2026. [Modified source](https://github.com/interimlabs/toronto-simulator/tree/kensington-accuracy) · [Toronto Simulator License](../LICENSE) · [Original credits](../CREDITS.md)

This is a working model of how the streets look on a fair summer day. Its first use is to judge the shapes, dimensions and recognizability of individual blocks at walking speed. Keep this version as the control when testing street changes later. There is no pedestrianization proposal in this branch.

## Walk the model

Use [Bun](https://bun.sh/) and a WebGPU-capable browser. Start in the root of this checkout.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [Kensington and Baldwin](http://127.0.0.1:3000/?market=corner) in Chrome. Click in the view to look around and use W, A, S and D to walk. The presets in [market-views.ts](../src/app/market-views.ts) hold the sun still. The crowd, shops and street traffic continue to run. Each address replaces the last part of the URL, for example `?market=garden`. Additional settings like `&hour=14&ui=1` take precedence. An explicit `place`, `x` or `z` bypasses the preset. The rest of the simulator keeps its normal controls.

| Corridor | Starts, south to north or west to east |
| --- | --- |
| Augusta Avenue | [society](http://127.0.0.1:3000/?market=society) · [patios](http://127.0.0.1:3000/?market=patios) · [churros](http://127.0.0.1:3000/?market=churros) · [directory](http://127.0.0.1:3000/?market=directory) · [nassau](http://127.0.0.1:3000/?market=nassau) · [augusta](http://127.0.0.1:3000/?market=augusta) · [el-trompo](http://127.0.0.1:3000/?market=el-trompo) · [garden](http://127.0.0.1:3000/?market=garden) |
| Kensington Avenue | [courage](http://127.0.0.1:3000/?market=courage) · [vintage](http://127.0.0.1:3000/?market=vintage) · [st-andrew](http://127.0.0.1:3000/?market=st-andrew) · [kensington](http://127.0.0.1:3000/?market=kensington) |
| Baldwin Street | [corner](http://127.0.0.1:3000/?market=corner) · [baldwin](http://127.0.0.1:3000/?market=baldwin) |

## What changed

The [measurement register](kensington-heights.csv) indexes **121 street faces on 82 building records**. A face is part of a building at one street edge. Some businesses have two or three exposures and multiple units can share a wall. The register includes five faces handled by the custom corner building. It counts neither individual businesses nor entire buildings reconstructed on all sides.

* **Augusta** covers selected fronts from the low commercial buildings near Dundas to the Garden Car near Oxford. The changes include the Fu-Kien Society entrance and lettering, paired white bays at Handlebar, the ramp and rails at King's Café, the raised Augusta Coffee deck, the faceted return and cornice at Okay Maguey, 210's directory, the Nassau corners, Bungalow's stoop, the paired El Trompo bays with independent terraces and unobstructed entrances, Koi and the little additions by the car. Near the north limit of the detailed city, six new masses replace or supplement simplified background buildings. Their storefronts, canopy and wall art use the same distance rules as the rest of the street.
* **Kensington** covers selected fronts between Dundas and Baldwin, including the gabled vintage shops, the yellow spiral, Courage My Love, the blue and pink Butterfly frontage, clothing displays, the arcade and the Global Cheese corner. Door location and stair width now drive both the visible step and the collision surface. The ground floor can sit above the sidewalk. Rails, landings, risers and the shop threshold share the same dimensions.
* **Baldwin** concentrates on the market blocks starting at Augusta and extending east through Kensington to House of Moses. The corner has separate side entries and shares its upper walls. Further details include the split green-and-white pizza counter, Tom's Place, the small window lights under the gables, Sanagan's tiled surround and divided glazing, and the stepped yellow parapet and cornice at House of Moses. The reach toward Spadina, the side lanes, rear roofs and most interiors still use the original city model.

**Finish.** Preserve bricks, mortar, worn asphalt, streaking, faded paint, street art, permanent bins and potted greenery. Omit bag piles, discarded cardboard, random tagging and loose litter in the three street corridors. Keep the underlying road network, grades, curbs and ordinary traffic. Suppress the seven auto-generated forecourt parking spaces that extend through the new mural wall and its neighbours. No new damage, broken panes or potholes were added. The Garden Car represents the planted season. The planted box, rear lip, wheel openings, painted windows and colour blocks follow K39 and K40. The flowers, brushwork and nearby wall mural are original interpretations. Festival tents, temporary barricades, food queues and real pedestrians are outside the architectural survey.

**What is estimated.** These are photo-informed architectural models, in metres. They are suitable for comparing camera views, studying frontage rhythm and planning another measurement pass. They have no surveyed tolerances. Individual colours, branding, artwork, small text, internal layouts, planting, roof returns and surfaces hidden by parked vehicles or canopies are interpretations. Some shops have only a better sign or a corrected bay. Frontage evidence varies. The project keeps the inherited geometry in areas with no sufficiently recent evidence.

## How to read the measurements

1. Identify the building and the edge in the simulator. Retain holes and frontage edge numbers. Keep the original perimeter except for the four volumes at 76–80 Kensington described below. Use existing cadastral-scale outlines and, where the original geometry ends, the City's 2025 building parts and 2026 roof geometry. A `w` identifier can appear on several rendered volumes. A `city:` key identifies a new volume. Coordinates are the simulator's local metres, X east and Z south.
2. Locate party walls, steps, parapets, repeated bays and cornices in views from both directions. Subdivide the available edge along its actual tangent. The floor height, sill height, awning depth and window widths are estimates from relative proportions. Do not infer centimetre accuracy from the numeric precision required to join adjacent meshes.
3. [Sample the City roof surfaces](../tools/data/market-heights.ts) separately. At 10%, 30%, 50%, 70% and 90% of each face width, step 0.55, 1.5, 3.2, 5.6 and 9.3 metres back from the front. For each point, select the highest covering roof plane above local grade, excluding holes. Each `city_roof_at_…` column reports the median of the available heights at that depth. A blank means no measurement. The first transect also reports sample count, vertical range and the intersected City model IDs.
4. Compare those samples with what is visible in the street. A shared city roof may span several different shop heights. For example the 15.50 m surface at Global Cheese extends over the much lower pizza storefronts. The front edge, parapet, setback and rear ridge are different measurements. Preserve visible differences and flag discrepancies. Do not stretch a row to match a grouped roof.

`front_width_m` is modelled unit width along the street edge. `ground_storey_m` is the base model's ground-storey parameter. `mass_parameter_m` includes the roof allowance for a pitched row. Compare its `row_eave_m` to the first roof samples, then compare the ridge to the deeper ones. `applied_hip_crest_m` is a separate roof over a lower addition. The individually modelled corner, canopies and cornices can extend above or below the underlying wall height.

| Profile | Interpretation |
| --- | --- |
| custom landmark | Consult the [modelled corner](../src/models/landmarks/market-corner.ts) for the actual surface. |
| partial coverage, mixed | Fewer than four samples, more than one roof ID or over 0.4 m of vertical variation. Check the section by hand. |
| separate hip, pitched row | Use the explicit roof or eave geometry. |
| review grouped or setback roof | Over 1.5 m between front median and wall parameter after the preceding categories. Treat these as priority checks. |
| varies with depth | A deeper median differs from the first by more than 0.6 m. |
| consistent flat | The first median and wall height agree within 0.08 m. This tests internal consistency only. |
| photo estimate | Other fronts with an estimated wall height. |

### Calibrating the corner at 76–80 Kensington

K13 shows the block from across the intersection on 2 September 2026. K18 and K19 check it from the south. K10 and K12 show the return along Baldwin. In K13 the cheese shop, the teal shop and the pink corner form one continuous run. The old 11.09 m corner stopped short of the cheese shop's south party wall. Three narrow, separately extruded strips intervened in the model.

[Assemble the corner](../tools/data/market-block.ts) by keeping the Baldwin corner and the south property edge fixed. This gives an 18.28 m run on Kensington and 11.65 m on Baldwin. The three strips now end at the rear wall. They keep their west returns and record indices. The footprint, shop intervals, landmark mesh, door and queue change together. The six-centimetre sill is an estimate. A five-centimetre rise in this simulator is treated as paint on the pavement during the collision bake. Test the path on foot, including the way back, and ensure the windows still stop the walker.

For a repeatable estimate of proportions, view the whole K13 frame at **1,040 × 693**. For a line with endpoints `a`, `b` and vanishing point `v`, the fraction along the physical edge at screen position `x` is `(x − a)(b − v) / ((b − a)(x − v))`. Use horizontal pixel coordinates along each edge. The vanishing points come from extending parallel features on the same wall, including the cornice and shop boards.

| Edge and image anchors | Observed horizontal positions | Inferred positions in the model |
| --- | --- | --- |
| Kensington from south to north, 206 → 611, v ≈ −403 | 333, 421, 480 | Division at 7.90 m, second division at 11.94 m, upper return at 14.20 m |
| Baldwin from the corner west, 611 → 862, v ≈ 1,460 | 780 | Jewellery shop starts about 6.88 m from the corner |

These are fractions of assumed lengths. They depend on the chosen endpoints, lens and estimated vanishing points. The shop register gives the usable sign and window span inside the outer piers, so Global Cheese occupies 7.72 m of its 7.90 m bay. Openings, roller shades, lintels, bulkheads, small transoms, display shelves and colour choices use K13 and the closer July view K37. The display items are representative. The historic counter and queue are retained as a group with their entrance. The other corner storefronts are window displays with abbreviated interiors.

The two name blades share the wooden utility pole along Baldwin as in K10 and K13. Its lamp and overhead lines keep their original anchors. K13 and K37 place the separate parking post by the cheese shop. Its plate and solid post move together. The street furniture positions are estimates.

### Reading the two roofs at Augusta and Nassau

K02 and K09 show the white diagonal board in front of a **single** roof with its ridge along Nassau. Two white sashes face Augusta in a painted gable. The long red brick side faces Nassau. The upper volume steps back before the next pair of cream parapets. The [Augusta building pass](../tools/data/market-augusta.ts) preserves the ground outline, shop entries and neighbouring pizza counter. The taller construction is separate from the low storefront.

The 2026 City group `G50H_SOUTH_1/36950` includes surfaces at 3.71, 7.45, 9.65 and 10.40 m above grade. The [height register](kensington-heights.csv) records the 3.71 m base at the shop. The first three Augusta transects also read 3.71 m. At 5.6 and 9.3 m they return 7.45 m. Using the grouped setback literally hid both sashes behind the shop sign, unlike the two 2026 views. For the visible house the approximate inset is 1 m on Augusta and 1.25 m on Nassau. The simulator uses the 7.45 m value as a roof parameter, placing the eaves at about 6.53 m and the ridge at about 8.22 m. Both the pitched section and the inner connection need field verification. The two higher parapets use the 9.65 and 10.40 m levels. Neither field-of-view matching nor model-to-model agreement measures survey error.

### Film Cafe and the curb at 226 Augusta

On the west side, K06 and K09 show the glass service window, black sloping eaves, projecting reel, green slats, yellow parasols, planters and neighbouring workwear display. The [west corner generator](../tools/data/market-film.ts) separates the low shop additions from the white gable behind. It puts the sign at the bevel. The two eaves start at about 3.1 m, with slopes reaching the 4.61 m level of group `G50H_SOUTH_1/36954`. The number of upper sashes beyond the one clearly shown, the four seats, the tiny menu graphics and the support framing are estimates.

The model leaves only about 1.43 m between the cafe frontage and the curb. The summer patio uses the parking strip. Three of the game's deck sections provide a 5.7 × 2.1 m floor, with an additional 0.61 m at each end for a planted block. The long side follows the road polygon. The terrace has its own walking exclusion and parking reservations. The tables, umbrellas and screen panels follow the game's patio season and rain behaviour. Tests check the corners against the road polygon, lane paths and crosswalk endpoints. The placement tests apply to the simulation. Check the real curb, drainage and clear travel widths on site.

### Street sections

The [street register](kensington-streets.csv) measures the **simulator's existing geometry**. For each front, [the section tool](../tools/data/market-sections.ts) casts a ray from the wall centre along its outward normal. It locates the first matching street centreline and intersects the road polygon on either side, including the holes enclosing city blocks. It stores the wall-to-kerb distance, full road cut and nominal width on the road graph. The first distance includes private setbacks, patios, planting, steps and street furniture. It does not measure clear walking width. An oblique section is longer than the perpendicular road width.

Of 121 faces, 107 yield regular sections. The median of the regular road cuts is 7.36 m on Augusta (56), 6.16 m on Kensington (31) and 5.52 m on Baldwin (20). Five lie on a transition, three are oblique, one has no clean pair of kerbs and five face another street or a diagonal. Repeated units along one block give it more weight. These are sample medians in the model.

The tool flags an oblique angle above roughly 12°, a width transition above 0.25 m after projection, and missing kerbs. Side walls and severe diagonals may have no result. These numbers are a list of places to check on site. They must be compared with independent measurements before using the model to allocate road space.

## Rebuild and check

The checked-in assets are sufficient for playing. The extra inputs below are needed only to regenerate data. The source modules in [tools/data](../tools/data) use the `market-` prefix. [market-survey.ts](../tools/data/market-survey.ts) applies the changes after the normal city and shop-sign bakes. It can also run directly on the checked-in data. It verifies the original shop stamp, preserves unrelated sign rectangles and bounds-checks doors and merchandise. A storey can continue across several units, wrap a corner or be clipped to a single bay. [The renderer](../src/world/market-elevations.ts) draws the masonry around each opening, with recessed glass, projecting sills, lights, trim and blinds. [The sign generator](../tools/signs/market-art.ts) draws type outlines and patterns in the spare part of the existing texture page.

```sh
bun run typecheck
bun test
bun run build
# For artwork generation only, populate the project font cache, including LXGW WenKai TC.
bun tools/signs/fonts.ts
bun tools/data/market-survey.ts --sections
bun tools/data/market-survey.ts --sections --check --list
# After any change to landmark geometry, regenerate and check its walkable surfaces.
bun tools/data/footholds.ts
bun tools/data/footholds.ts --check
```

For the optional height comparison, provide the original City inputs in the cache layout in [buildings-source.ts](../tools/data/buildings-source.ts). The height tool uses the 2026 ground data and multipatch faces. The upstream `ensureSources()` routine also fetches the rest of the buildings pipeline and requires considerable space. A local JSON subset of its `Model[]` records covering all these streets can be passed with `--models path/to/models.json`. No City archive, photographic file or font cache needs to be committed.

```sh
bun tools/data/market-survey.ts --heights
bun tools/data/market-survey.ts --heights --check
```

To compare cameras, use [kensington-views.ts](../tools/kensington-views.ts) with one local server and one Chrome instance at a time. The tool requires Chrome with WebGPU. The capture list is independent of the walking starts. A raised eye height is specified for some pavement or cornice studies.

```sh
# In another terminal with the dev server running
bun tools/kensington-views.ts --port 3000 --out /tmp/market-views --walk corner corner-west butcher butterfly-42 garden-car
# Approximate reference angles, e.g. the view of the two faces of K13.
bun tools/kensington-views.ts --out /tmp/market-study --w 1440 --h 960 --across 60.74 k13 k02 k06 k09 film-doors k24 k40
```

The walk check verifies the starting mode, weather, clock and position, tests all the listed ground positions for standing clearance and exercises the player collision system from the sidewalk to the cheese counter and back. The optional `--across` value gives a horizontal field of view in degrees for that capture session. It leaves the game defaults alone. Camera angles labelled with a photo ID estimate the viewpoint and may differ in height, lens, season and lighting. Matched cameras use the same world pose and hour. People, parked vehicles and shadows can vary. Compare the fixed features at the same distance. Test oblique views as well as frontal shots to catch floating signs and slivers of old walls.

## Next accuracy pass

1. **Measure the outliers first.** Start with the grouped roofs on Baldwin and the one-storey additions under taller homes on Kensington. Capture a straight-on view and a pair of oblique views from known points in the same block. Record the capture date. Use a measured doorway, two identifiable street corners and at least one independent vertical measurement to calibrate scale. Keep one view out of the fit and record the discrepancy at eaves, party walls, door thresholds and sign edges.
2. **Close coverage gaps.** Prioritize the remaining Baldwin addresses toward Spadina, the west side of Augusta, deep recessed frontages and side returns. Revisit any shop for which a newer dated image contradicts lettering or paint. Keep a record of which view supports each change. Do not infer a renovation from a temporary festival stall.
3. **Check the street section.** Measure facade-to-curb and curb-to-curb widths on both sides at every change of alignment. Check ramps, tree pits, poles, sidewalk clearances, patios and loading spaces from opposing views. Keep estimates visibly distinct from measured values. This is the most important dependency for assessing pedestrian space.
4. **Keep proposals separate.** Freeze the verified street and camera paths before adding switchable curb, access or furnishing alternatives. Repeat with the same camera and sunlight. Compare visibility across corners and vehicle, pedestrian and accessibility clearances before recording any concept sequence. No street closures or permanent design interventions belong in this baseline.

## Photographic references

All new photographic decisions in this pass use 2026 imagery. Dates below are capture dates. A later upload date alone would not qualify a photograph. The inherited simulator has its own [older reference list](credits/kensington.md). Original shop signs and wall art here were drawn for the model. No Street View tiles, video frames, audio or photographic textures from these sources are in this change. Letters on distant boards are approximate. The reference IDs in each row of the [measurement register](kensington-heights.csv) link a facade to its evidence by ID.

### Still photographs

| ID | Taken | Photographer | Wikimedia Commons image | Licence |
| --- | --- | --- | --- | --- |
| K01 | 2026-09-02 | Dillan Payne | [Augusta Avenue at Nassau Street in Kensington Market, September 2 2026 (01)](https://commons.wikimedia.org/wiki/File:Augusta_Avenue_at_Nassau_Street_in_Kensington_Market%2C_September_2_2026_%2801%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K02 | 2026-09-02 | Dillan Payne | [Augusta Avenue at Nassau Street in Kensington Market, September 2 2026 (02)](https://commons.wikimedia.org/wiki/File:Augusta_Avenue_at_Nassau_Street_in_Kensington_Market%2C_September_2_2026_%2802%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K03 | 2026-10-12 | Dillan Payne | [Augusta Avenue in Kensington Market, October 12 2026 (03)](https://commons.wikimedia.org/wiki/File:Augusta_Avenue_in_Kensington_Market%2C_October_12_2026_%2803%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K04 | 2026-07-29 | Chicken4War | [Augusta Avenue, Toronto 2026](https://commons.wikimedia.org/wiki/File:Augusta_Avenue%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K05 | 2026-07-29 | Chicken4War | [Augusta Avenue looking southwest, Toronto 2026](https://commons.wikimedia.org/wiki/File:Augusta_Avenue_looking_southwest%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K06 | 2026-07-29 | Chicken4War | [Cars on Augusta Avenue, Toronto 2026](https://commons.wikimedia.org/wiki/File:Cars_on_Augusta_Avenue%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K07 | 2026-08-18 | Chicken4War | [On Augusta Avenue looking southeast, Toronto 2026](https://commons.wikimedia.org/wiki/File:On_Augusta_Avenue_looking_southeast%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K09 | 2026-06-24 | Dillan Payne | [Kensington Market in Toronto, June 24 2026 (17)](https://commons.wikimedia.org/wiki/File:Kensington_Market_in_Toronto%2C_June_24_2026_%2817%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K10 | 2026-10-12 | Dillan Payne | [Baldwin Street in Kensington Market, October 12 2026 (04)](https://commons.wikimedia.org/wiki/File:Baldwin_Street_in_Kensington_Market%2C_October_12_2026_%2804%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K11 | 2026-10-12 | Dillan Payne | [Baldwin Street in Kensington Market, October 12 2026 (05)](https://commons.wikimedia.org/wiki/File:Baldwin_Street_in_Kensington_Market%2C_October_12_2026_%2805%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K12 | 2026-09-02 | Dillan Payne | [Baldwin Street in Kensington Market, September 2 2026 (06)](https://commons.wikimedia.org/wiki/File:Baldwin_Street_in_Kensington_Market%2C_September_2_2026_%2806%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K13 | 2026-09-02 | Dillan Payne | [Baldwin Street at Kensington Avenue in Kensington Market, September 2 2026](https://commons.wikimedia.org/wiki/File:Baldwin_Street_at_Kensington_Avenue_in_Kensington_Market%2C_September_2_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K14 | 2026-08-18 | Chicken4War | [Baldwin Street looking west, Toronto 2026](https://commons.wikimedia.org/wiki/File:Baldwin_Street_looking_west%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K15 | 2026-08-18 | Chicken4War | [Baldwin Street looking east, Toronto 2026](https://commons.wikimedia.org/wiki/File:Baldwin_Street_looking_east%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K16 | 2026-10-12 | Dillan Payne | [House of Moses in Kensington Market, October 12 2026](https://commons.wikimedia.org/wiki/File:House_of_Moses_in_Kensington_Market%2C_October_12_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K17 | 2026-06-24 | Dillan Payne | [Kensington Market in Toronto, June 24 2026 (09)](https://commons.wikimedia.org/wiki/File:Kensington_Market_in_Toronto%2C_June_24_2026_%2809%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K18 | 2026-10-12 | Dillan Payne | [Kensington Avenue in Toronto, October 12 2026 (02)](https://commons.wikimedia.org/wiki/File:Kensington_Avenue_in_Toronto%2C_October_12_2026_%2802%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K19 | 2026-09-02 | Dillan Payne | [Kensington Avenue in Toronto, September 2 2026 (04)](https://commons.wikimedia.org/wiki/File:Kensington_Avenue_in_Toronto%2C_September_2_2026_%2804%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K20 | 2026-08-18 | Chicken4War | [Kensington Avenue looking northwest, Toronto 2026](https://commons.wikimedia.org/wiki/File:Kensington_Avenue_looking_northwest%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K21 | 2026-07-29 | Chicken4War | [Kensington Avenue and St. Andrew Street, Toronto 2026](https://commons.wikimedia.org/wiki/File:Kensington_Avenue_and_St._Andrew_Street%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K22 | 2026-06-24 | Dillan Payne | [Kensington Market in Toronto, June 24 2026 (05)](https://commons.wikimedia.org/wiki/File:Kensington_Market_in_Toronto%2C_June_24_2026_%2805%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K23 | 2026-07-29 | Chicken4War | [Carlos' House of Spice, Kensington Market 2026](https://commons.wikimedia.org/wiki/File:Carlos%27_House_of_Spice%2C_Kensington_Market_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K24 | 2026-07-29 | Chicken4War | [Buildings in Kensington Market, Toronto 2026](https://commons.wikimedia.org/wiki/File:Buildings_in_Kensington_Market%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K25 | 2026-12-05 | Dillan Payne | [Augusta Avenue in Toronto, December 5 2026](https://commons.wikimedia.org/wiki/File:Augusta_Avenue_in_Toronto%2C_December_5_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K28 | 2026-08-18 | Chicken4War | [Golden Patty, Toronto 2026](https://commons.wikimedia.org/wiki/File:Golden_Patty,_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K33 | 2026-08-18 | Chicken4War | [Dreamland Hair Salon, Toronto 2026](https://commons.wikimedia.org/wiki/File:Dreamland_Hair_Salon,_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K34 | 2026-07-29 | Chicken4War | [Fu Kien Society of Ontario, Canada in Toronto, 2026](https://commons.wikimedia.org/wiki/File:Fu_Kien_Society_of_Ontario,_Canada_in_Toronto,_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K35 | 2026-07-29 | Chicken4War | [Kensington Avenue street corner, 2026](https://commons.wikimedia.org/wiki/File:Kensington_Avenue_street_corner,_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K36 | 2026-07-29 | Chicken4War | [Lao Chinese Association of Ontario building, Toronto 2026](https://commons.wikimedia.org/wiki/File:Lao_Chinese_Association_of_Ontario_building,_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K37 | 2026-07-29 | Chicken4War | [Looking south down Kensington Avenue, Toronto 2026](https://commons.wikimedia.org/wiki/File:Looking_south_down_Kensington_Avenue,_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K38 | 2026-07-29 | Chicken4War | [Lost Gen Vintage, Toronto 2026](https://commons.wikimedia.org/wiki/File:Lost_Gen_Vintage,_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K39 | 2026-10-12 | Dillan Payne | [Kensington Market Garden Car, October 12 2026 (01)](https://commons.wikimedia.org/wiki/File:Kensington_Market_Garden_Car%2C_October_12_2026_%2801%29.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| K40 | 2026-07-29 | Chicken4War | [Kensington Market Garden Car, Toronto 2026](https://commons.wikimedia.org/wiki/File:Kensington_Market_Garden_Car%2C_Toronto_2026.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |

### Street walks

Two walks recorded by [Johnny Strides](https://www.youtube.com/@JohnnyStrides) show the reverse angle and the connections between the storefronts. Use the linked times for visual inspection. These are pedestrian events. Their temporary road layout and festival equipment are excluded.

| ID | Recorded | Time | Details |
| --- | --- | --- | --- |
| V1 | 2026-06-28 | [12:38–13:20](https://www.youtube.com/watch?v=oFlbWJ-N3YM&t=758s) | Dreamland, Hi, Tibetan Village and Urban Catwalk |
| V2 | 2026-06-28 | [13:20–14:10](https://www.youtube.com/watch?v=oFlbWJ-N3YM&t=800s) | Last Temptation, Courage My Love, gables and the yellow pavement spiral |
| V3 | 2026-06-28 | [14:10–14:32](https://www.youtube.com/watch?v=oFlbWJ-N3YM&t=850s) | Pearl and Fika |
| V4 | 2026-06-28 | [14:30–15:10](https://www.youtube.com/watch?v=oFlbWJ-N3YM&t=870s) | Space Vintage, Lost Boys, Lola, Butterfly and CrazyLoko at 44 |
| V5 | 2026-06-28 | [16:16–18:01](https://www.youtube.com/watch?v=oFlbWJ-N3YM&t=976s) | Leather goods mall, Vintage Depot, Sanagan’s glazing and awning, Aion |
| V6 | 2026-06-28 | [18:21–19:11](https://www.youtube.com/watch?v=oFlbWJ-N3YM&t=1101s) | Tom’s Place awnings and shutters, Ugly Delicious, Inky Dinky, Nomnom Fruit and the lattice above Okay Maguey |
| S1 | 2026-09-27 | [25:38–26:38](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1538s) | Yekun, Grace, Arcade, 155A, Tin Sing, Handlebar and the paired white bays |
| S2 | 2026-09-27 | [27:50–28:31](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1670s) | Fresco’s, Grey Gardens, Knockout Chicken and Rikki Tikki |
| S3 | 2026-09-27 | [28:27–29:10](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1707s) | Via Mercanti, King’s Café ramp, French Toast, Greelz, Gus Tacos and the coffee deck |
| S4 | 2026-09-27 | [29:10–29:40](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1750s) | Churros, the corner roof and sashes, cornice along Baldwin and mint peaks |
| S5 | 2026-09-27 | [29:43–30:30](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1783s) | 210 Augusta directory and 218 Segovia |
| S6 | 2026-09-27 | [30:40–32:05](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1840s) | Dolce Gelato, Nina’s, Little Pebbles, Bungalow steps, planters, pavement markings and car |
| S7 | 2026-09-27 | [31:39–31:54](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1899s) | Photo Signature, Orbital Arts, restaurant patios, tortilla shop, Koi and Tony’s |
| S8 | 2026-09-27 | [31:59–32:29](https://www.youtube.com/watch?v=P20p1JOLm8c&t=1919s) | Mural on the west, Garden Car, street lettering and leaves, and the shutter at 285 |

### Dimensions and names

Contains information licensed under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-license/). The [City 3D Massing dataset](https://open.toronto.ca/dataset/3d-massing/) supplies the [2025 building parts](https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/387b2e3b-2a76-4199-8b3b-0b7d22e2ec10/resource/667237d6-4d3c-4cf3-8cb7-e91c48d59375/download/3dmassingshapefile_2025_wgs84.zip), [2026 ground data](https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/387b2e3b-2a76-4199-8b3b-0b7d22e2ec10/resource/41b2075d-1aad-4b17-9f61-7bf2de404cd8/download/3dmassingshapefile_2026_wgs84.zip) and [2026 roof faces](https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/387b2e3b-2a76-4199-8b3b-0b7d22e2ec10/resource/9925f118-2bae-4da5-aa23-41797e33eb5c/download/3dmassingmultipatch_2026_wgs84.zip). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. See [building credits and method](credits/buildings.md).

Text and address cross-checks supplement the image register. No undated image from these pages was used to model a building.

* Augusta south and central — [Handlebar](https://seerocklive.com/venue/handlebar/), [Pancho’s Bakery](https://www.panchosbakery.com/locations?lang=en), [Okay Maguey](https://www.verytoronto.com/places/okay-maguey), [coffee bar](https://opengovca.com/toronto-business/R57-5513588), [Gus Tacos](https://gustacos.com/kensington-market/), [Segovia](https://supportontariomade.ca/manufacturer/toronto/segovia-meats-ltd-casa-del-chorizo) and the [City planning study](https://www.toronto.ca/wp-content/uploads/2025/06/8ff6-city-planning-chinatown-planning-study-final-report-chinese-simplified.pdf#page=95).
* Augusta north — [Koi](https://www.koijapansushi.com/), [Milk & Cookies](https://milkandcookies.ca/), [283 Augusta](https://opengovca.com/toronto-business/B50-5614545) and [285 Augusta](https://opengovca.com/toronto-business?postal=M5T+2M1).
* Kensington — [Dreamland](https://opengovca.com/toronto-business/B73-3254079), [Market directory](https://www.kensington-market.ca/Default.asp?id=shopping-retail&l=1), [CrazyLoko](https://crazylokovintage.com/), [Tibet Cafe](https://tibetcafeandbar.com/), [55 Kensington](https://www.corner.inc/place/py53mugVaUdC), [Mystik Jungle](https://www.mystikjungle.ca/) and [36 St Andrew](https://www.corner.inc/place/pPfkK2hxe1jX).
