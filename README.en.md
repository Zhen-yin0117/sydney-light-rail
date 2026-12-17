# Sydney Light Rail

[Play online](https://zhen-yin0117.github.io/sydney-light-rail/) · [中文说明](README.md) · [Download the standalone simulator](https://github.com/Zhen-yin0117/sydney-light-rail/raw/refs/heads/main/george/site/index.html)

Ride a tram through George Street, follow the harbour at Pyrmont or take the Kingsford branch at Moore Park. The city is drawn in real time with Three.js, using OpenStreetMap geometry, manually modelled landmarks and synthetic station announcements.

## Take a ride

Open the online simulator in a WebGL browser, or download the standalone HTML for offline use. The renderer, map, textures and audio are bundled into one file. Controls are in Chinese and stop names and announcements are in English. Sound starts when you enable it.

| Line | Trip | Try this URL fragment |
| --- | --- | --- |
| L1 | Central Grand Concourse → Dulwich Hill | `#darling` for Cockle Bay |
| L2 | Circular Quay → Randwick | `#wynyard` for George Street |
| L3 | Circular Quay → Juniors Kingsford | `#fork` for the junction |

Drag to orbit and scroll to zoom. Select a stop to approach its platform. Press **Space** to pause, **1–5** to change cameras, **M** for the map, **B** for the shop directory, **S** for sound or **H** to hide controls. The sun icon controls time and weather.

This is an unofficial, stylised simulation. Timetables, traffic, elevations, storefronts and platform details are approximations. It does not provide live travel information.

## Build and test

Use Node.js 22 or newer. No npm install is required.

```sh
git clone https://github.com/Zhen-yin0117/sydney-light-rail.git
cd sydney-light-rail/george
node bundle.cjs
node verify.cjs
node fronts-test.cjs
```

Open `george/site/index.html` after building. For optional geometry checks, install Shapely 2 in a Python environment and run `sh signs-check.sh` from `george`. This tests static clearance around 196 sign assemblies. The checked-in JSON files are sufficient for the standard build.

| Area | Files under `george/` |
| --- | --- |
| Tracks, timetable, trams | `core.js`, `schedule.js`, `tram.js` |
| Buildings and platforms | `architecture.js`, `street.js`, `wayfinding.js`, `inner.js`, `l2.js` |
| Harbour and street activity | `harbour.js`, `seafront.js`, `motion.js`, `neighbourhood.js` |
| Cameras, controls and sound | `ride.js`, `ui.html`, `climate.js`, `sound.js` |

### Optional local calibration

The public build uses OSM stops. The historical [Transport for NSW reference layer](https://www.arcgis.com/home/item.html?id=7e82978a46f146c791eaf79af4cfc071), local offsets and comparison reports are excluded. The calibration scripts expect the original feature order and geographic bounds. Only use them if you have authorised matching snapshots (`ref12.txt` stations, `ref13.txt` lines and `ref23.txt` [city stops](https://www.arcgis.com/home/item.html?id=1d9f62232b174d6abe8f1b932dfa6404), all GeoJSON). With NumPy, SciPy and Shapely 2, run `python3 calibrate.py`, `python3 audit.py`, `node verify.cjs --local-calibration` and `node bundle.cjs --local-calibration`. The resulting private build stays in the ignored `site-private/` directory.

## Credits and licensing

- Original project code is released under the [MIT License](LICENSE).
- Street, track and building data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). OSM extracts and derived map databases are available in this repository under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The MIT license does not replace that license.
- The bundled Three.js library retains its [own MIT notice](george/THREE-LICENSE.txt).
- Announcements were synthesised with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) using the bf_emma voice. Model weights are not included. Shop names and marks belong to their respective owners. See the [Chinese notes](README.zh-CN.md) for additional visual references.
