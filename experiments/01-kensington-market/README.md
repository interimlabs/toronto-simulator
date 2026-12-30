# Experiment 1 · Kensington Market

Two 30.4-second camera studies of the same Toronto neighbourhood. Both have 912 frames at 1920 × 1080 and 30 fps. The camera flies through the live simulator with the HUD off. The opening title uses a depth pass so the skyline and CN Tower sit in front of the white lettering.

Based on [Toronto by Houssam Haidar](https://github.com/hhaidar/toronto-simulator). The original shoot used [this version of the city](https://github.com/interimlabs/toronto-simulator/commit/7753e51f75483802008a2831293f42e7582f8e67). See the [map field notes](../../docs/kensington.md) and [license](../../LICENSE). The original soundtrack is *T.Ode* by Abdominal feat. Notes to Self. Supply your own authorized local copy for editing. No sound recording or finished film is included.

## Direction

The [initial treatment](treatment.md) and [screen tests](brief.py) cover Baldwin Postcard, Patty Run, Coffee Break, Garden Party and Above the Market. The two later routes combine the skyline lift in colour, the Baldwin music cue, low shopfront pans and the three moving sign panels. The panels hide the move between the long street takes. The music starts 14.644 seconds into the recording. A six-bar edit brings the Kensington line to the last shot.

| Time in film | A · South on Augusta | B · The Baldwin Turn |
| --- | --- | --- |
| 0–5.1 s | Rise over Lost Gen Vintage on St Andrew | Same opening |
| 5.1–12 s | Garden Car, Film Café, Augusta at Baldwin | Come closer to the pavement, then turn east |
| 12–20 s | Stay on Augusta past the Lao-Chinese Association and Fu-Kien Society to Dundas | Golden Patty, Sanagan’s, the pink corner and Global Cheese |
| 20–24 s | El Trompo, Golden Patty and Global Cheese in three strips, then Exile | Exile and the vintage row, then Film Café, Exile and Sanagan’s in three strips |
| 24–30.4 s | Head north past Vintage Depot and finish at Sanagan’s | Rejoin Augusta at the association buildings and lift over Dundas |

[routeData.py](routeData.py) gives the selected frames, landmarks and notes. [rides.py](rides.py) and [north.py](north.py) define the long takes. [signs.py](signs.py) defines the inserts. [assembly.py](assembly.py) controls the edit. [paths.py](paths.py) contains the five original tests. [plaque.json](plaque.json) is the replacement camera move for test shot B4.

## Rebuild the camera plan offline

From this directory, use the Python environment in [requirements.txt](requirements.txt). The original environment used Python 3.15. Start with a clean experiment directory. The planner refuses to overwrite a queue or saved take.

~~~sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python plan.py
python check_plan.py
python cameraRecords.py
python routeatlas.py
~~~

The check compares 2,169 records with the filmed camera export. Each route has 912 frame positions, counting the sign overlays separately. The CSV uses zero-based frames, metres in simulator space, yaw and pitch in radians, and vertical field of view in degrees. The maps use the checked-in building and street polygons. Camera changes will change the checksum. Review a new path before updating the reference in check_plan.py.

## Film locally

Use Bun, WebGPU-capable Chrome, FFmpeg with libx264 and ffprobe. At the repository root in a separate terminal, run the following commands.

~~~sh
bun install --frozen-lockfile
bun run build
HOST=127.0.0.1 PORT=4188 bun server.ts --prod
~~~

In this directory, with the planned queues still present, run each browser step in sequence. The scripts use the simulator’s internal camera and WebGPU buffers. Recheck those interfaces when upgrading the engine. Allow several gigabytes for local frames. Pedestrians and traffic may vary between runs.

~~~sh
bun shoot.ts 1920
bun depth.ts 1920
bun shootroute.ts 1920
python traceCheck.py
bun renderMaps.ts
~~~

## Sound, export and review

Set TODE_MP3 to the absolute path of the original recording. All commands here are local. The publish and share scripts verify checksums and copy files into the ignored outputs directory.

~~~sh
ffmpeg -nostdin -i "$TODE_MP3" -vn -ar 48000 -ac 2 -f f32le source.f32
python sound.py
python theme2.py
python export.py A B C D E
python proof.py A B C D E
python publish.py A B C D E
python firstpackage.py
python contact.py
python exportRoutes.py A B
python proofRoutes.py A B
python shareRoutes.py A B
python routePackage.py
python routeContact.py
python package.py
python inspectRoutes.py
bun testRoutes.ts
~~~

Open outputs/Kensington-Routes.html alongside the two MP4 files. A and B switch cameras at the same timecode. Comma and period step one frame. The original proposal is in outputs/Kensington-First-Board.html. The optional scout and audio audition scripts document earlier variations. Some use macOS fonts or intermediate files from the original session.

Keep renders, captures, raw audio, virtual environments and generated review pages local. The directory ignore rules admit source files and the named planning inputs only. The simulator build does not import this experiment.

## One-minute B rushes

The camera follows a single spline from upper Augusta to Baldwin, south on Kensington, across the rooftops and back down Augusta. Two moving sign inserts overlay the continuous take at 16.90–19.55 and 46.25–49.85. The three cuts share the same picture and differ only in the music edit. Cafes follows the original verse, Tower brings forward the skyline line and Scratch calls back to the opening.

With the simulator running at http://127.0.0.1:4188 and this directory as the working directory, use a fresh ignored live/ folder for each take. Keep the original routes/ sign frames from the earlier shoot available. Use the same Python environment as the other studies and install FFmpeg on the path.

~~~sh
mkdir -p live
python minute.py tour
bun live.ts 640
python tails.py "$LOCAL_MP3"
python daily.py /path/to/routes
~~~

The browser sends the simulator canvas directly to WebCodecs at ten samples per second of camera time. A slow machine may take longer than a minute. The review files repeat camera frames on a 30 fps timeline so inserts, fades and credits can run smoothly. Each full-length file has a matching ten-second excerpt under live/. Use a fresh take at full frame rate for finishing.

## Continuous master

The final flight starts above Augusta and Baldwin facing southeast. The lens keeps turning right after Golden Patty, looks back down Baldwin and turns into Kensington. After Exile the camera moves into the street to clear the fruit stand. The flight crosses the rooftops from Last Temptation to the Fu-Kien Society, then backs up Augusta past the Garden Car. No cutaways. The skyline holds for three seconds before the closing credit.

Use a fresh ignored live/ directory and the local production server on port 4188. The master uses Chrome with WebGPU and WebCodecs, FFmpeg, the Python environment above and Georgia Italic on macOS. In this directory run

~~~sh
mkdir -p live
python finalflight.py master
bun master.ts 1920
python crossmix.py "$LOCAL_MP3"
python finish.py
~~~

The approved camera keys live in finalflight.py. The earlier paths in loop.py, crossing.py and continuous.py document the progression from the Dundas loop to the rooftop crossing. The master advances the simulator at fixed 30 fps after 100 warm-up frames. It saves the opening depth masks separately for the vertical title reveal. Output is live/Kensington-Market.mp4. The simulator sound effects are mixed with the supplied music. Keep media and intermediate takes out of version control.

## Scouting and test cuts

From scouting/ run `python places.py && python build.py && python plan.py` to rebuild the location checklist and the earlier Dundas proposal. Kensington-Loop.html is the standalone shortlist and map template. The final path uses the rooftop crossing in place of Dundas.

The successive rushes pair loop.py with loopdaily.py and loopmix.py, crossing.py with crossdaily.py and crossmix.py, and continuous.py with continuity.py and the same crossing mix. For a short clearance and skyline check, run `python finalflight.py` without arguments and then `bun matte-live.ts 640` in a fresh working directory for captures (live/). Use the master commands above for the complete film.
