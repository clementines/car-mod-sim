# Mod Shop — NFSU2-style car mod simulator

A browser garage for three specific vehicles:

| Vehicle | Id | Notes |
| --- | --- | --- |
| 2015 Mitsubishi Lancer Evolution Final Edition | `evoXFE` | Full aftermarket build sheet modeled (see below) |
| 2027 Chevrolet Traverse RS AWD | `traverseRs` | 2.5L turbo I4, 328 hp / 326 lb-ft, 8-speed automatic, 22" wheels. See Traverse RS below. |
| 2013 Volkswagen Golf TDI 4-door | `golfTdi` | 2.0L turbodiesel, 6-speed manual, FWD hatch. DPF delete and South Bend Stage 2 Daily clutch are modeled. |

Two modes:

- **Garage** — click a part to select it and open its exploded and cutaway labor views; Install and Remove are separate buttons. Change paint / wheels / tires / ride height / tint / lighting / aero, and inspect the result from showroom, wheel, engine bay, underbody, drivetrain and trunk X-ray cameras. The Evo X FE battery is modeled in the trunk. Stats (power, torque, weight, clutch capacity, ground clearance, tire size) and a fitment / compatibility checker update live.
- **Ergo Lab** — adjust seat track, seat height, cushion tilt, recline, steering wheel tilt and telescope (and pedal extenders when "unlock ranges" is on) for a driver of any stature. A **Leg / torso** slider keeps that stature and moves an estimated length from the trunk onto the legs, from average proportions to long legs and a short torso. Posture angles, headroom, knee clearance, sightlines over the hood and to signals, cluster visibility through the wheel and pillar-gauge glance angle are scored against published comfort ranges. Auto-fit finds the best settings; "Compare all 3" puts the same driver in every vehicle.

**Engine Start** plays a procedural idle for the selected engine (starter, firing-order pulse train, intake, turbo whistle, boost-solenoid tick); exhaust, intake and boost-control parts change the sound. **Rev** blips the throttle.

## Running

On Windows, double-click **`start.cmd`** (or run `.\start.ps1`). It checks for Node.js 20.19+ / 22.12+, installs dependencies when they are missing or stale, starts the dev server and opens the browser. If a dev server for this project is already running, it opens that one instead. Double-click **`stop.cmd`** (or run `.\stop.ps1`) to stop the dev and preview servers for this project only.

```powershell
.\start.ps1                       # dev server on http://localhost:5173
.\start.ps1 -Port 5180 -NoBrowser # pick a port, don't open a browser
.\start.ps1 -Lan                  # also reachable from other devices on your network
.\start.ps1 -Preview              # build and serve the production bundle
```

Or with npm directly:

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run lint
npm run ergo:check # prints ergonomics metrics for 5th / 50th / 95th percentile drivers in every vehicle
```

Builds autosave to `localStorage`. **Builds** saves / loads named builds; **Share** copies a URL with the build encoded in the hash.

Keyboard: **H** hides / shows the side panels (useful in the interior and driver's-eye views and on small screens).

## Evo X build sheet

All of these are installable from the menus (or at once with "Install all build-sheet parts"):

| Part number | What it is | Slot |
| --- | --- | --- |
| GRI 057033 | GrimmSpeed 3-port electronic boost control solenoid | Boost control |
| MAP EVOX-TP-GESI-O2 | MAP catted test pipe (GESi cat) with extra O2 bung | Test pipe / cat |
| EXE MM062HD + MAP EVOX-CMC-REV2-LHD+OEMCMC + ACT 884006P + MIT 2317A001 + RAD 20-0262 | Twin-plate clutch kit, CMC upgrade, Monoloc collar, OEM throwout bearing, fork stop — modeled as one clutch bundle | Clutch |
| MAP EVOX-O2E-REC-3D-BLK | MAP O2 eliminator downpipe, recirculated wastegate | Downpipe |
| MAP EVOX-TIP | MAP 3" turbo inlet pipe | Turbo inlet |
| EIB 6049.140 | Eibach Pro-Kit lowering springs | Springs |
| MAP EVOX-AI-Rev3-WB | MAP intake Rev3 with BCS vent port | Intake |
| REX R158 | Dual A-pillar gauge pod | Gauge pod |
| AEM 30-4110 | AEM UEGO wideband AFR gauge (sensor shown in the test-pipe bung) | Wideband gauge |
| AEM 30-4406 | AEM digital boost gauge | Boost gauge |
| RAL MF10-UR-BLK/WH | Rally Armor UR mud flaps, black with white logo | Mud flaps |
| TB6090-MT02A | Tomei Expreme Ti full titanium muffler kit (previously 440001). 80 mm main pipe, 152 mm silencer, 115 mm single tip, 34.5 lb lighter than the steel factory system. Tomei publishes no power figure. | Cat-back |

The compatibility checker knows how these interact: the downpipe / test pipe chain must mate, the wideband needs the extra bung, the gauges need the pod, the 3-port EBCS vents into the intake's port, the 3" intake wants the 3" inlet, the clutch must hold the engine's torque, and bolt-ons without a tune only deliver part of their gain.

The 2015 US Final Edition has cloth sport seats with red stitching. Mitsubishi marks heated front seats as not available on the FE, and CarBuzz lists cloth seats as standard and leather seats as not available. RECARO leather heated seats are an installable interior mod. RECARO's Evolution X OEM page lists seat heating and leather, leather/fabric, or fabric covers. Seat weight is unpublished, so the mod does not change curb weight. Labor stays unavailable.

## Labor views

Selecting a catalog part opens two garage drawings and a labor panel:

- **Exploded** separates sourced assembly pieces along the removal axis and numbers them in the public removal order. When that order is not on a matching public page, the part is shown with **Order unavailable**.
- **Cutaway** uses the X-ray cameras and marks the access path named by the source. Clutch, cat-back, diesel particulate filter, and wheel jobs use different access drawings.

The panel lists assembly, access parts, removal, installation, fasteners, one-time hardware, fluids, tools, and labor time. Each cited line carries its source title, URL, and the vehicle configuration printed on that page. Anything a matching public page does not support for this vehicle is marked **unavailable**. Steps, fasteners, tools, and hours come only from publicly posted repair pages and labor listings. Paint is not a catalog part.

Sourced records currently cover the Evo X factory clutch (Group 21B removal order; Open Labor Project 7.5 hr book-style estimate for 2010–2015 Lancer Evolution 2.0L I4 Turbo 4B11T AWD), the Golf TDI factory clutch and cat-back, and the Golf particulate-filter assembly as workshop removal and installation of that assembly (VW bulletin 26741931, 330 TU for 2010–2014 Golf CJAA). The Golf filter records describe filter-assembly service. Other parts, including Traverse RS parts, aftermarket clutches, and the Tomei muffler, stay unavailable until a matching public page is found.

## Traverse RS

The modeled car is the 2027 Chevrolet Traverse RS, set up as AWD. Factory equipment is a 2.5L turbo I4 (328 hp / 326 lb-ft), an 8-speed automatic, 22" high-gloss black wheels, 275/45R22 tires, and a black roof. Spec-sheet dimensions used for the body are 204.49 in length, 79.57 in width without mirrors, 69.57 in height, 121 in wheelbase, and 4,793 lb curb weight. Chevrolet's own page rounds length to 204.4 in and lists overall width with mirrors as 87.8 in. Rim width, idle speed, cabin hard points, and adjustment ranges are estimates.

These are installable from the Traverse menus:

| Part | What it is | Slot |
| --- | --- | --- |
| Lowering springs | About 1.2" lower. Ride height and weight are estimates. | Springs / lift |
| 20x8.5 and 22x9 wheels | Aftermarket rim options beside the factory 22" black wheels | Rims |
| 275/50R20 | All-season tire sized for a 20" wheel | Tires |
| Cold air intake | Generic intake. Power and torque gains are estimates. | Intake |
| Dual-tip cat-back | Generic exhaust. Power and torque gains are estimates. | Cat-back |
| Performance tune | Generic ECU calibration. Power and torque gains are estimates. | ECU |
| Roof spoiler, front lip, running boards, mud flaps | Visual body parts. Spoiler and running-board weights are estimates. | Body Kit |

Traverse labor views stay unavailable until a matching public repair page or labor listing is found. Saved F-150 builds are ignored when the stored vehicle id is no longer in the garage.

## Golf TDI mods

These are installable from the Golf menus:

| Part | What it is | Slot |
| --- | --- | --- |
| DPF delete pipe | Straight pipe in place of the factory diesel particulate filter. Not emissions legal. Power and weight changes are estimates. | DPF |
| K70468-HD-O | South Bend Stage 2 Daily clutch. Retailer listings rate it at 395 lb-ft and keep the dual-mass flywheel. | Clutch |

## Accuracy and approximations

- **Bodies are procedural stand-ins** built at the real wheelbase, length, width, height, track and tire size. Shapes are simplified; they are not scanned or licensed models.
- **Part geometry is approximate.** Positions, pipe routing and sizes are plausible, not measured from the parts. The Evo battery sits in the trunk, as Mitsubishi specifies; its passenger-side placement and case size are estimates.
- **Power / torque gains are estimates** (marked `EST.`) unless the manufacturer publishes a figure. Real results depend on the tune, fuel and dyno. The Tomei muffler's 34.5 lb reduction is Tomei's published figure. The Golf DPF delete gains stay estimates.
- **Ergonomics** use anthropometric segment ratios scaled by stature and a 2D two-bone IK model of the driver. The Leg / torso slider is an estimate: at the long-leg end it transfers 4% of stature from the trunk onto the thighs and shanks, and foot, arm, and head sizes stay on stature. Cabin hard points (H-point, heel point, wheel center, cluster, headliner) are estimated from published headroom / legroom figures, and adjustment ranges are estimates for each vehicle. Comfort ranges follow published preferred-driving-posture studies (Porter & Gyi; Hanson et al.). Treat the scores as comparative, not as a substitute for sitting in the car.
- **Engine sound is synthesized**, not recorded. It follows each engine's cylinder count, firing order and idle speed. The Golf TDI uses a lower, diesel idle.
- **Labor views** cite public repair pages and labor listings and label each citation with that page's vehicle configuration. A page for a different body, transmission, or engine appears only in the unavailable note. Forum posts and shop quotes stay out of the procedure and hour fields. Golf filter labor is the VW bulletin figure of 330 TU for 2010–2014 Golf CJAA. Evo clutch labor is the Open Labor Project 7.5 hr book-style estimate. Traverse RS labor stays unavailable.

## Dropping in real 3D models (.glb)

If a file exists at `public/models/<vehicleId>.glb` (`evoXFE.glb`, `traverseRs.glb`, `golfTdi.glb`), it replaces the procedural body in showroom views. X-ray views keep the ghosted procedural shell, and the procedural wheels, cabin and part meshes stay in place.

Author the model in the **vehicle frame**:

- meters, **+X forward**, **+Y up**, **+Z to the passenger side** (the driver sits at −Z, left-hand drive)
- origin **on the ground plane, midway between the axles**, on the centerline

Node and material naming:

| Name | Effect |
| --- | --- |
| `wheel_FL`, `wheel_FR`, `wheel_RL`, `wheel_RR` (any node starting `wheel_`) | Hidden; the simulator draws wheels and tires so rim / tire / lift mods work |
| `anchor_<name>` (empty) | Overrides the part-mount anchor `<name>`, e.g. `anchor_engine`, `anchor_turbo`, `anchor_airbox`, `anchor_bcs`, `anchor_downpipeEnd`, `anchor_testPipeEnd`, `anchor_muffler`, `anchor_transmission`, `anchor_clutch`, `anchor_gaugePod`, `anchor_dashTop`, `anchor_spoiler`, `anchor_roof`, `anchor_exhaustStart`, `anchor_dpf`, `anchor_dpfEnd`, `anchor_tailpipe`, `anchor_transferCase`, `anchor_bedCenter` |
| material name containing `paint`, or node name starting `body` | Gets the selected paint color / finish |
| material name containing `glass` | Gets the selected window tint opacity |

## Project layout

```
src/
  data/          vehicles, parts catalog, derived values, stats, compatibility rules
  data/service/  sourced install / removal procedures and labor times
  scene/         r3f garage, camera rig, procedural bodies / wheels / cabin, part meshes, labor views
  ergo/          anthropometry, comfort ranges, kinematics, auto-fit, manikin, 2D side view
  audio/         Web Audio engine synth
  ui/            HUD panels (menu, paint, stats, labor, ergo, compare, builds)
scripts/         ergo-check.ts (headless metrics dump)
```

Stack: Vite, React 19, TypeScript, three.js with @react-three/fiber and drei, zustand.
