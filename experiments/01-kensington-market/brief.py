from common import *
# Film time in frames, source time in the supplied recording
brief=[
 dict(id="A",name="Baldwin Postcard",short="Slow crane · Warm daylight",deck="The neighbourhood reveal",cover=61,hero=264,
 style="An ivory serif title opens over the painted street. Its little flower echoes the ones below. On the first greeting, the camera settles low enough to read the corner sign.",
 camera="One take. Descend from 6.2 m to 1.6 m and tilt from the pavement to the shopfronts. Keep both streets in view.",
 cue="00:14.64–00:24.64",sound="The opening horns carry the title. The scratches lift us to street level.",
 shots=[(5,"Painted asphalt","Start above the flower circles."),(58,"Opening horns","Hold the title in the shade."),(145,"Baldwin Street","Tilt up through the crossing."),(211,"Global Cheese","Keep the shops on the left."),(286,"No. 80","Let the corner fill the frame.")]),
 dict(id="B",name="Patty Run",short="Beat cuts · Paste-up titles",deck="A storefront mixtape",cover=49,hero=289,
 style="Use the signs as the rhythm section. The yellow and red paste-up gives way to three moving strips, then the camera races west down Baldwin. The last word gets a clean hold on Golden Patty.",
 camera="Nine moving shots, three of them together. Match the awnings, move north along Kensington, turn west at Sanagan’s and finish east of the pole outside Golden Patty.",
 cue="00:51.47–00:59.64",sound="A short horn pickup leads into the first verse. The shop appears with the patties line and fills the frame on Kensington.",
 shots=[(1,"Fruit Market","Find the striped corner awning."),(49,"Kensington Avenue","Punch in on the street title."),(124,"Three signs","Stack the moving storefronts."),(205,"West on Baldwin","Follow the vanishing point."),(281,"Golden Patty","Hold for the Kensington lyric.")]),
 dict(id="C",name="Coffee Break",short="Walking height · Super 8",deck="A neighbourhood walk",cover=83,hero=294,
 style="A handwritten title follows the gables. Cut from the red umbrellas outside Last Temptation to the yellow ones on Augusta. A flash of warm light carries the cut.",
 camera="Two level tracking shots at about 1.6 m. Move north past Courage My Love, then cut to the terrace and ease around the Film Café entrance.",
 cue="01:06.23–01:14.34",sound="A brass pickup gives way to the 506 line. Reach the café as the verse mentions coffee.",
 shots=[(6,"Last Temptation","Let the pole pass in front."),(85,"Courage My Love","Write across the blue gable."),(150,"Terrace","Match the patio umbrellas."),(218,"Augusta Avenue","Glide along the windows."),(295,"Film Café","Hold as the walkers pass.")]),
 dict(id="D",name="Garden Party",short="Orbit · Flower stickers",deck="A moving street poster",cover=194,hero=281,
 style="Let the road painting introduce the market. Play the scratches against a change of direction. The title blooms beside the car, then clears the frame for the mural.",
 camera="One continuous orbit. Start 12.8 m up, swing to the northeast side of the car, then curl back toward the southeast and settle at 1.3 m.",
 cue="03:50.11–03:59.32",sound="The group vocal, silence and scratches time the turn. Leave the last click intact.",
 shots=[(35,"Painted lettering","Read the market name from above."),(97,"Planting","Curve past the roof garden."),(132,"The turn","Curve back on the break."),(192,"Garden Car","Let the title pop on the scratches."),(285,"Augusta mural","Hold the car and the painted flowers.")]),
 dict(id="E",name="Above the Market",short="Vertical lift · Silver and red",deck="A skyline reveal",cover=147,hero=168,
 style="Start with the vintage shop and rise past the roofline. A single red word comes up behind the black-and-white skyline. Keep the tower in front, then return to the market on the last bar.",
 camera="One lift from 1.7 m to 22 m above Kensington at St Andrew. Tighten the lens to frame the tower. Widen it again as the camera drops beside the produce awning.",
 cue="01:42.10–01:51.80",sound="The tower clears the roofs as the lyric names it. Drop back to the curb with the last phrase.",
 shots=[(2,"Lost Gen Vintage","Start on the corner window."),(45,"CN Tower","Clear the gables."),(91,"Rooftops","Let the letters rise behind them."),(155,"Downtown","Hold the narrow view."),(290,"St Andrew Street","Drop to the produce stands.")])
]
route=[
 ("00.0","Garden Car","Descend over the road lettering. Pause on the planted car as the greeting comes in.","D",275,-1381,-1445.5),
 ("05.0","Film Café","Cut from the planting to the terrace. Track past the yellow umbrellas and pause at the green doors.","C",287,-1382,-1365),
 ("09.9","Courage My Love","Match the café awning to the storefront colours on Kensington. Track past the blue gable at walking height.","C",121,-1276.7,-1107),
 ("12.4","St Andrew & Kensington","Rise over Lost Gen Vintage. Hold the CN Tower on the skyline through the SkyDome reference.","E",70,-1278.6,-1200.3),
 ("17.4","Vintage Depot & Global Cheese","Move north from the produce awning to the vintage shops. Keep the blue cheese sign as the turn approaches.","B",73,-1273.4,-1257.7),
 ("21.7","No. 80 Kensington","Cut to the painted intersection. Pause on the pink corner, then turn west along Baldwin.","A",277,-1267.9,-1288.1),
 ("24.8","Golden Patty","Pass Sanagan’s and approach from the east. Hold the yellow sign as the rapper names Kensington.","B",282,-1309.2,-1286.34)
]
