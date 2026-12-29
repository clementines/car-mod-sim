import type { AccessView, CitedLine, LaborTime, ProcedureSource, ServiceProcedure, Vec3, VehicleId, ViewId } from '../../types';
import { ALL_PARTS } from '../parts';

const UNAVAILABLE = 'unavailable';

const GOLF_CFG = '2013 Volkswagen Golf TDI, 4D Hatchback, Standard Trans';
const EVO_LABOR_CFG = '2010–2015 Mitsubishi Lancer Evolution, 2.0L I4 Turbo 4B11T, AWD. The listing does not name the 5-speed or the Final Edition.';
const EVO_MANUAL_CFG = 'Evo X repair manual, Group 21B clutch. Printed clutch type: single dry disc, diaphragm spring pull type, hydraulic control. The fetched pages do not print Final Edition or model year.';
const F150_WHEEL_CFG = '2024-26MY F-150 (4X4 Super Crew Cab), Dark Trail Package, instruction sheet M-F150-W7. The aero-shield section names XL, STX, and XLT.';
const F150_LABOR_CFG = '2026 Ford F-150, 2.7L V6 EcoBoost. The page does not name SuperCrew or STX.';

const SRC = {
  golfFilter: {
    title: 'Particulate Filter With NOX Absorption Catalytic Converter',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Engine%20Mechanical/Exhaust/2.0L%20-%20Exhaust%20System%2C%20Emission%20Controls%20-%20Engine%20Code%28S%29%3A%20CJAA/26%20Exhaust%20System%2C%20Emission%20Controls/Removal%20And%20Installation/Particulate%20Filter%20With%20NOX%20Absorption%20Catalytic%20Converter/',
    configuration: `${GOLF_CFG}, engine code CJAA`,
  },
  golfFilterTorque: {
    title: 'Fastener Tightening Specification, CJAA exhaust',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Engine%20Mechanical/Exhaust/2.0L%20-%20Exhaust%20System%2C%20Emission%20Controls%20-%20Engine%20Code%28S%29%3A%20CJAA/26%20Exhaust%20System%2C%20Emission%20Controls/Specifications/Fastener%20Tightening%20Specification/',
    configuration: `${GOLF_CFG}, engine code CJAA`,
  },
  golfFilterLabor: {
    title: 'Volkswagen technical bulletin 2034898, 01 16 09',
    url: 'https://static.nhtsa.gov/odi/tsbs/2016/SB-10089088-0699.pdf',
    configuration: '2010-2014 Golf, 2.0L TDI (CJAA), transmission code All',
  },
  golfClutchSachs: {
    title: 'Clutch, SACHS',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Transmission/Clutch%20-%20Manual%20Transmission%2002Q/30%20Clutch/Removal%20And%20Installation/Clutch%2C%20SACHS/',
    configuration: `${GOLF_CFG}, manual transmission 02Q`,
  },
  golfClutchLuk: {
    title: 'Clutch, LUK',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Transmission/Clutch%20-%20Manual%20Transmission%2002Q/30%20Clutch/Removal%20And%20Installation/Clutch%2C%20LUK/',
    configuration: `${GOLF_CFG}, manual transmission 02Q`,
  },
  golfClutchMaker: {
    title: 'Determining Clutch Manufacturer',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Transmission/Clutch%20-%20Manual%20Transmission%2002Q/30%20Clutch/General%20Information/Determining%20Clutch%20Manufacturer/',
    configuration: `${GOLF_CFG}, manual transmission 02Q`,
  },
  golfClutchTorque: {
    title: 'Clutch fastener tightening specifications',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Transmission/Clutch%20-%20Manual%20Transmission%2002Q/30%20Clutch/Specifications/Fastener%20Tightening%20Specifications/',
    configuration: `${GOLF_CFG}, manual transmission 02Q`,
  },
  golfTransRemove: {
    title: 'TRANSMISSION [For engine(s) CJAA]: Removing',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Transmission/Manual%20Trans/Controls%2C%20Housing%20-%20Manual%20Transmission%2002Q/34%20Controls%2C%20Housing/Removal%20And%20Installation/TRANSMISSION%20%5BFor%20engine%28s%29%20CJAA%5D/Removing/',
    configuration: `${GOLF_CFG}, engine code CJAA, manual transmission 02Q`,
  },
  golfLaborIndex: {
    title: 'Labor Times index',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Labor%20Times/',
    configuration: GOLF_CFG,
  },
  golfMuffler: {
    title: 'Muffler And Mounts Overview',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%204D%20Hatchback%2C%20Standard%20Trans/Repair%20and%20Diagnosis/Engine%20Mechanical/Exhaust/2.0L%20-%20Exhaust%20System%2C%20Emission%20Controls%20-%20Engine%20Code%28S%29%3A%20CJAA/26%20Exhaust%20System%2C%20Emission%20Controls/Description%20And%20Operation/Muffler%20And%20Mounts%20Overview/',
    configuration: `${GOLF_CFG}, engine code CJAA`,
  },
  evoClutch: {
    title: 'Evo X repair manual, Group 21B clutch removal and installation',
    url: 'http://www.roadraceengineering.com/evo/tech/manual/Manual%20-%20EVO%20X/EVO%20X%20Repair%20Manual/GR00002600-21B.pdf',
    configuration: EVO_MANUAL_CFG,
  },
  evoClutchLabor: {
    title: 'Open Labor Project, clutch kit labor time',
    url: 'https://openlaborproject.com/portal/mitsubishi/lancer-evolution/2010/2.0l-i4-turbo-4b11t/awd/labor/clutch-kit/',
    configuration: EVO_LABOR_CFG,
  },
  evoTcsst: {
    title: 'TSB-16-22-001 TC-SST clutch assembly replacement',
    url: 'https://evoscan.github.io/evoscan-manuals/bulletins/TSB-16-22-001_201607_TC-SST%20TRANSMISSION%20CLUTCH%20ASSEMBLY%20REPLACEMENT%20PROCEDURES.pdf',
    configuration: '2008-2015 Lancer Evolution with TC-SST',
  },
  f150Wheel: {
    title: 'Ford Performance instruction sheet M-F150-W7',
    url: 'https://performanceparts.ford.com/download/instructionsheets/IS_M-F150-W7_091525.PDF',
    configuration: F150_WHEEL_CFG,
  },
  f150Labor: {
    title: '2026 Ford F-150 2.7L V6 EcoBoost labor times',
    url: 'https://freelabortimes.com/ford/f-150/2026/2.7l-v6-ecoboost/',
    configuration: F150_LABOR_CFG,
  },
  lemonTwoDoor: {
    title: 'Diesel Exhaust Particulate Filter Assembly: Remove & Replace',
    url: 'https://lemon-manuals.la/Volkswagen/2013/Golf%20TDI%2C%202D%20Hatchback%2C%20Standard%20Trans/Labor%20Times/Other%20Variant/Engine%20Mechanical/Auxiliary%20Emission%20Control%20Systems/Diesel%20Exhaust%20Particulate%20Filter%20Assembly/Remove%20%26%20Replace/',
    configuration: '2013 Volkswagen Golf TDI, 2D Hatchback. The page warns it is the Automatic DCT Trans variant.',
  },
} as const satisfies Record<string, ProcedureSource>;

function line(text: string, source: ProcedureSource): CitedLine {
  return { text, source };
}

function missing(what = UNAVAILABLE): CitedLine {
  return { text: what };
}

const SLOT_VIEW: Record<string, { accessView: AccessView; view: ViewId; axis: Vec3 }> = {
  clutch: { accessView: 'clutch', view: 'drivetrain', axis: [0, 0, -1] },
  catback: { accessView: 'catback', view: 'underbody', axis: [-1, 0, 0] },
  downpipe: { accessView: 'catback', view: 'underbody', axis: [1, 0, 0] },
  testPipe: { accessView: 'catback', view: 'underbody', axis: [-1, 0, 0] },
  dpf: { accessView: 'filter', view: 'underbody', axis: [0, -1, 0] },
  rims: { accessView: 'wheel', view: 'wheel', axis: [0, 0, 1] },
  tires: { accessView: 'wheel', view: 'wheel', axis: [0, 0, 1] },
  intake: { accessView: 'engine', view: 'engineBay', axis: [0, 1, 0] },
  turboInlet: { accessView: 'engine', view: 'engineBay', axis: [1, 0, 0] },
  boostSolenoid: { accessView: 'engine', view: 'engineBay', axis: [0, 1, 0] },
  tune: { accessView: 'engine', view: 'engineBay', axis: [0, 1, 0] },
  suspension: { accessView: 'suspension', view: 'wheel', axis: [0, 1, 0] },
  spoiler: { accessView: 'body', view: 'rear34', axis: [0, 1, 0] },
  frontLip: { accessView: 'body', view: 'front34', axis: [1, 0, 0] },
  mudflaps: { accessView: 'body', view: 'rear34', axis: [0, 0, 1] },
  bedCover: { accessView: 'body', view: 'rear34', axis: [0, 1, 0] },
  steps: { accessView: 'body', view: 'side', axis: [0, 0, 1] },
  bedRack: { accessView: 'body', view: 'rear34', axis: [0, 1, 0] },
  lightBar: { accessView: 'lighting', view: 'front34', axis: [0, 1, 0] },
  neon: { accessView: 'lighting', view: 'underbody', axis: [0, -1, 0] },
  lightTint: { accessView: 'lighting', view: 'front34', axis: [1, 0, 0] },
  tint: { accessView: 'glass', view: 'side', axis: [0, 0, 1] },
  gaugePod: { accessView: 'cabin', view: 'interior', axis: [0, 0, -1] },
  gaugeWideband: { accessView: 'cabin', view: 'interior', axis: [0, 0, -1] },
  gaugeBoost: { accessView: 'cabin', view: 'interior', axis: [0, 0, -1] },
};

function base(vehicleId: VehicleId, partId: string, slot: string, note: string): ServiceProcedure {
  const view = SLOT_VIEW[slot] ?? { accessView: 'body' as const, view: 'front34' as const, axis: [0, 1, 0] as Vec3 };
  return {
    vehicleId,
    partId,
    assembly: missing(),
    accessView: view.accessView,
    view: view.view,
    removalAxis: view.axis,
    pieces: [],
    orderAvailable: false,
    accessParts: [missing()],
    removal: [missing()],
    installation: [missing()],
    fasteners: [missing()],
    oneTime: [missing()],
    fluids: [missing()],
    tools: [missing()],
    labor: null,
    sources: [],
    unavailableNote: note,
  };
}

function golfFilter(partId: string, deletePart: boolean): ServiceProcedure {
  const src = SRC.golfFilter;
  const torque = SRC.golfFilterTorque;
  const laborSrc = SRC.golfFilterLabor;
  const removal = [
    'Remove the engine cover.',
    'Remove the intake tube between the mass airflow sensor G70 and the adapter.',
    'Disconnect the orange connector for exhaust gas temperature sensor 2 G448 and the black connector for heated oxygen sensor G39.',
    'Disconnect the brown connector for exhaust gas temperature sensor 3 G495.',
    'Disconnect differential pressure sensor G505, remove its bracket, and lay it aside with the control lines connected.',
    'Remove the heat shield, disconnect exhaust pressure sensor 1 G450, and lay the sensor bracket aside with the control line to the particulate filter connected.',
    'Remove the noise insulation.',
    'Remove the right drive axle heat shield.',
    'Remove the lower bracket for the particulate filter. Use wrench SW 13 T10384 for the nuts above the bracket.',
    'Remove the exhaust gas recirculation filter.',
    'Remove the particulate filter from the upper bracket and remove the bracket from the cylinder head.',
    'Remove the clamp between the particulate filter and the turbocharger.',
    'Pull the underbody cover downward.',
    'Disconnect exhaust gas temperature sensor 4 G648 and oxygen sensor G130, and guide the lines out from the underbody.',
    'Remove the NOx reduction catalytic converter mount on the subframe.',
    'Lower the subframe approximately 6 cm. Locating pins T10096 secure the subframe.',
    'Remove the tunnel bridge.',
    'Remove the clamp between the NOx reduction catalytic converter and the exhaust door control unit. Do not bend the flex coupling more than 10 degrees. Secure it with transportation lock T10404.',
    'Disconnect the clamp between the NOx reduction catalytic converter and the particulate filter, and remove the NOx reduction catalytic converter.',
    'Remove the particulate filter. Watch the electrical wires and components.',
  ].map((text) => line(text, src));
  const installation = [
    'Install the particulate filter. Keep the flex coupling from bending more than 10 degrees, and secure it with transportation lock T10404.',
    'Install the subframe.',
    'Install a new gasket and a new clamp between the NOx reduction catalytic converter and the exhaust door control unit.',
    'Install the new seal and the new clamp between the NOx reduction catalytic converter and the particulate filter.',
    'Install the tunnel bridge.',
    'Position the lower bracket with the nuts on the cylinder block and on the particulate filter. Do not tighten yet.',
    'Position the new clamp with a new gasket between the particulate filter and the turbocharger. Do not tighten yet.',
    'Install the EGR filter.',
    'Position a new clamp between the particulate filter and the EGR filter. Do not tighten yet.',
    'Position the particulate filter on the upper bracket with the bolt. Do not tighten yet.',
    'Tighten in this order: NOx converter mount to the subframe, clamp between the particulate filter and the turbocharger, lower bracket to the cylinder block, lower bracket to the particulate filter, upper bracket to the particulate filter, upper bracket to the cylinder head, clamp between the particulate filter and the EGR filter.',
    'If the particulate filter was replaced, set the soot-load adaptation to 0 in guided functions, then road-test.',
    'Install the engine cover.',
  ].map((text) => line(text, src));
  return {
    vehicleId: 'golfTdi',
    partId,
    assembly: line('Particulate filter with NOx absorption catalytic converter. Removal and installation of the filter assembly.', src),
    accessView: 'filter',
    view: 'underbody',
    removalAxis: [0, -1, 0],
    pieces: [
      'Engine cover',
      'Intake tube',
      'G448 and G39 connectors',
      'G495 connector',
      'Differential pressure sensor G505',
      'Exhaust pressure sensor G450',
      'Noise insulation',
      'Drive axle heat shield',
      'Lower bracket',
      'EGR filter',
      'Upper bracket',
      'Turbocharger clamp',
      'Underbody cover',
      'G648 and G130 connectors',
      'NOx converter mount',
      'Subframe',
      'Tunnel bridge',
      'Exhaust door clamp',
      'NOx reduction catalytic converter',
      'Particulate filter',
    ].map((name, i) => ({ callout: i + 1, name })),
    orderAvailable: true,
    accessParts: [
      line('Subframe, lowered about 6 cm and held with locating pins T10096.', src),
      line('Tunnel bridge.', src),
      line('Underbody cover.', src),
      line('Right drive axle heat shield.', src),
    ],
    removal,
    installation,
    fasteners: [
      line('Particulate filter bracket to cylinder block nut: 23 Nm.', torque),
      line('Particulate filter bracket to cylinder head nut: 23 Nm.', torque),
      line('Particulate filter to bracket nut: 23 Nm.', torque),
      line('Particulate filter to turbocharger securing clamp: 7 Nm. Always replace.', torque),
      line('Particulate filter to NOx absorption catalytic converter securing clamp: 7 Nm. Always replace.', torque),
      line('EGR filter to particulate filter securing clamp: 3.5 Nm.', torque),
      line('Tunnel bridge to underbody nut: 23 Nm.', torque),
    ],
    oneTime: [line('Replace the self-locking nuts, seals, gaskets, and clamps.', src)],
    fluids: [missing()],
    tools: [
      'Locating pins T10096',
      'Wrench SW 13 T10384',
      'Torque wrench V.A.G 1331',
      'Torque wrench V.A.G 1332',
      'Engine/gearbox jack V.A.G 1383 A',
      'Hose clip pliers VAS 6362',
      'Transportation lock T10404',
    ].map((text) => line(text, src)),
    labor: {
      operation: '26741931 Remove and Install Particle Filter (Includes EGR Filter Replacement)',
      time: '330 TU',
      label: 'Time units as published. The bulletin does not state a conversion to hours.',
      source: laborSrc,
    },
    sources: [src, torque, laborSrc, SRC.lemonTwoDoor, SRC.golfLaborIndex],
    unavailableNote: deletePart
      ? 'This record is removal and installation of the particulate-filter assembly. No public page used here describes a delete. The 4.5 hour LEMON listing is for a 2013 Golf TDI 2-door page that warns it is the automatic DCT variant, so that hour figure is not used. The 4-door labor-times index says labor times are only available for the 2-door automatic DCT variant.'
      : 'The 4.5 hour LEMON listing is for a 2013 Golf TDI 2-door page that warns it is the automatic DCT variant, so that hour figure is not used. The 4-door labor-times index says labor times are only available for the 2-door automatic DCT variant. Hours stay in the published time units.',
  };
}

function golfClutch(): ServiceProcedure {
  const sachs = SRC.golfClutchSachs;
  const luk = SRC.golfClutchLuk;
  const maker = SRC.golfClutchMaker;
  const torque = SRC.golfClutchTorque;
  const trans = SRC.golfTransRemove;
  const removal = [
    line('Determine whether the installed clutch is Sachs or LuK. A round flywheel contour is Sachs. A squared contour, or a round contour with a circulated depression, is LuK.', maker),
    line('Remove the transmission. The CJAA removal page starts by disconnecting the battery ground, removing the battery, disconnecting the shift cables, clamping the clutch hose, and removing the starter.', trans),
    line('Install flywheel retainer 3067 and loosen the pressure-plate bolts diagonally and in small steps.', sachs),
    line('Remove the pressure plate and the clutch disc.', sachs),
  ];
  const installation = [
    line('Installation is the reverse of removal. Allocate the pressure plate and clutch disc to the engine code.', sachs),
    line('The clutch disc side marked Getriebeseite faces the transmission. On a Sachs clutch the spring cage also faces the transmission.', sachs),
    line('Apply a very thin coat of clutch-spline grease G 000 100. Center the disc. Tighten the bolts in small steps and in a diagonal sequence.', sachs),
    line('A LuK clutch uses the same removal order. With a new LuK pressure plate, both edges of the adjusting ring must sit between the two notches.', luk),
    line('Install the transmission.', sachs),
  ];
  return {
    vehicleId: 'golfTdi',
    partId: 'golf-stock-clutch',
    assembly: line('Factory Sachs or LuK clutch and dual-mass flywheel, manual transmission 02Q.', maker),
    accessView: 'clutch',
    view: 'drivetrain',
    removalAxis: [0, 0, -1],
    pieces: [
      { callout: 1, name: 'Transmission' },
      { callout: 2, name: 'Flywheel retainer 3067' },
      { callout: 3, name: 'Pressure plate' },
      { callout: 4, name: 'Clutch disc' },
    ],
    orderAvailable: true,
    accessParts: [
      line('Engine, supported on engine support bridge 10-222 A while the transmission is removed.', trans),
      line('Subframe. The transmission is swung out over the subframe.', trans),
      line('Dual-mass flywheel, which stays with the engine.', sachs),
    ],
    removal,
    installation,
    fasteners: [
      line('Pressure plate to dual-mass flywheel bolt: M6 13 Nm, M7 20 Nm. Loosen and tighten in small steps and in a diagonal sequence.', torque),
      line('Slave cylinder with release bearing to transmission bolt: 12 Nm without locking compound on a metal housing, 15 Nm with locking compound. Always replace.', torque),
    ],
    oneTime: [line('Slave-cylinder bolts and the listed pedal and bracket fasteners are marked always replace.', torque)],
    fluids: [line('Grease for clutch plate splines G 000 100.', sachs)],
    tools: [
      line('Flywheel retainer 3067', sachs),
      line('Torque wrench V.A.G 1331', sachs),
      line('Centering pin T10097', sachs),
      line('Centering mandrel 3176, for a crankshaft with a smaller diameter', sachs),
      line('Engine support bridge 10-222 A, transmission support 3282, and engine/transmission jack V.A.G 1383 A', trans),
    ],
    labor: null,
    sources: [maker, sachs, luk, torque, trans, SRC.golfLaborIndex],
    unavailableNote: 'Clutch labor hours are unavailable. The 4-door labor-times index says labor times are only available for the 2013 Golf TDI 2-door automatic DCT variant.',
  };
}

function golfCatback(partId: string): ServiceProcedure {
  const src = SRC.golfMuffler;
  const rec = base('golfTdi', partId, 'catback', 'The public page is a muffler and mounts overview, not a removal order. Removal steps, installation steps, and labor hours are unavailable.');
  return {
    ...rec,
    assembly: line('Rear muffler, exhaust pipe, suspended mounts, and tunnel bridge.', src),
    accessParts: [
      line('Suspended mounts. Replace if damaged.', src),
      line('Retaining loop. Replace if damaged.', src),
      line('Repair clamping sleeve, used when the exhaust pipe and rear muffler are replaced separately.', src),
      line('Tunnel bridge.', src),
    ],
    fasteners: [
      line('Suspended-mount bolt: 23 Nm. Always replace.', src),
      line('Exhaust-pipe bolt or nut: 23 Nm.', src),
    ],
    oneTime: [line('Suspended-mount bolt: always replace. Suspended mounts and the retaining loop: replace if damaged.', src)],
    sources: [src],
  };
}

function evoClutch(partId: string, stock: boolean): ServiceProcedure {
  const manual = SRC.evoClutch;
  const laborSrc = SRC.evoClutchLabor;
  const labor: LaborTime = {
    operation: 'Clutch kit',
    time: '7.5 hr',
    label: 'Book-style estimate, range 6–9 hr. Not expert-verified. The listing does not name the 5-speed.',
    source: laborSrc,
  };
  if (!stock) {
    const rec = base(
      'evoXFE',
      partId,
      'clutch',
      'The public Group 21B page is for the single dry-disc clutch. This catalog part is a twin-plate kit, so that removal order is not used. TSB-16-22-001 is for the TC-SST twin-clutch, not this 5-speed, and is not used. The 7.5 hour figure is the Open Labor Project clutch-kit estimate for the 2010-2015 Lancer Evolution.',
    );
    return { ...rec, labor, sources: [laborSrc, manual, SRC.evoTcsst] };
  }
  const removal = [
    'Clutch cover.',
    'Clutch disc.',
    'Sealing cap.',
    'Release fork shaft.',
    'Release bearing.',
    'Release fork.',
    'Spring support.',
    'Packing.',
    'Release fork boot.',
    'Clutch fluid line bracket.',
    'Clip bracket.',
    'Clip.',
  ].map((text, i) => line(`${i + 1}. ${text}`, manual));
  return {
    vehicleId: 'evoXFE',
    partId,
    assembly: line('Single dry-disc clutch. The overhaul page lists the clutch cover, disc, and release parts.', manual),
    accessView: 'clutch',
    view: 'drivetrain',
    removalAxis: [0, 0, -1],
    pieces: removal.map((step, i) => ({ callout: i + 1, name: step.text.replace(/^\d+\.\s/, '') })),
    orderAvailable: true,
    accessParts: [
      line('Clutch housing. The sealing cap is pressed into the end face of the clutch housing.', manual),
      line('Flywheel, used to position the clutch disc on installation.', manual),
    ],
    removal,
    installation: [
      line('Install the release fork with the specified grease.', manual),
      line('Press-fit the sealing cap with special tool MD999601.', manual),
      line('Apply the specified grease to the clutch disc splines, position the disc on the flywheel, install the clutch cover, and tighten the bolts in diagonal order.', manual),
    ],
    fasteners: [
      line('Clutch cover mounting bolt: 18 ± 3 N·m (13 ± 1 ft-lb).', manual),
      line('Release fork shaft mounting bolt: 10 ± 2 N·m (88 ± 17 in-lb).', manual),
      line('Clutch fluid line bracket mounting bolt: 24 ± 4 N·m (17 ± 2 ft-lb).', manual),
      line('Clip bracket mounting bolt: 24 ± 4 N·m (17 ± 2 ft-lb).', manual),
    ],
    oneTime: [missing()],
    fluids: [line('Clutch disc spline and release-fork grease: Mitsubishi part number 0101011 or equivalent.', manual)],
    tools: [line('MD999601 valve stem seal installer, used to install the sealing cap.', manual)],
    labor,
    sources: [manual, laborSrc, SRC.evoTcsst],
    unavailableNote: 'The overhaul page does not list the transmission-removal steps that expose the clutch. TSB-16-22-001 is the TC-SST procedure and is not used for this 5-speed. A public 2014 Mitsubishi page that lists clutch-cable removal was not used, because this car uses a hydraulic clutch.',
  };
}

function f150Wheel(partId: string, tire: boolean): ServiceProcedure {
  const src = SRC.f150Wheel;
  const laborSrc = SRC.f150Labor;
  const removal = [
    'With the vehicle in NEUTRAL, position it on a hoist.',
    'If equipped, remove the center cap.',
    'The sheet prints step 3 notices about wheel nuts and says to use a metric hexagonal socket. The action sentence for step 3 is not present in the extracted sheet text.',
    'Remove the valve stem core and fully deflate the tire. Do not pull the valve stem, because it is connected to the TPMS sensor.',
    'Separate the tire beads from the wheel without moving the beads past the wheel mid-plane.',
    'Dismount the outer bead, then the inner bead.',
    'If a new tire or wheel is installed, remove and discard the TPMS sensor screw and the valve stem.',
  ].map((text) => line(text, src));
  const installation = [
    'Install the new valve stem and TPMS sensor assembly. Sensor-screw torque: 13 lb-in (1.5 Nm).',
    'Mount the tire beads and seat them. Do not exceed 40 psi above the maximum sidewall pressure.',
    'Clean the wheel and hub mounting surfaces. Apply anti-seize only to the wheel pilot bore and hub pilot.',
    'Install the wheel and tire and install the wheel nuts. Tighten the nuts finger tight first.',
    'Tighten the wheel nuts in a star pattern to 150 lb-ft (204 Nm), with the vehicle resting on the tires.',
    'If equipped, install the center cap. Retighten the wheel nuts within 100 miles (160 km).',
  ].map((text) => line(text, src));
  return {
    vehicleId: 'f150Stx',
    partId,
    assembly: line(tire ? 'Tire, wheel, wheel nuts, and TPMS sensor, as covered by the wheel instruction sheet.' : 'Wheel, tire, wheel nuts, center cap, and TPMS sensor.', src),
    accessView: 'wheel',
    view: 'wheel',
    removalAxis: [0, 0, 1],
    pieces: [
      { callout: 1, name: 'Center cap' },
      { callout: 2, name: 'Wheel nuts' },
      { callout: 3, name: 'Wheel and tire' },
      { callout: 4, name: 'Valve stem and TPMS sensor' },
    ],
    orderAvailable: true,
    accessParts: [
      line('Wheel hub and brake disc mounting surface, which stay on the vehicle.', src),
      line('Hoist jacking points. The sheet says only the specified jacking points may be used.', src),
    ],
    removal,
    installation,
    fasteners: [
      line('Wheel nuts: 150 lb-ft (204 Nm), star pattern, clean dry threads, vehicle resting on the tires.', src),
      line('TPMS sensor-to-valve stem screw: 13 lb-in (1.5 Nm).', src),
    ],
    oneTime: [line('A new valve stem must be installed whenever a new tire or wheel is installed.', src)],
    fluids: [line('Motorcraft High Temperature Nickel Anti-Seize Lubricant XL-2, applied only to the wheel pilot bore and hub pilot.', src)],
    tools: [
      line('Metric hexagonal socket.', src),
      line('Wooden block, listed as general equipment for the valve stem.', src),
      line('TPMS tool 204-D081A, used when training sensors.', src),
    ],
    labor: tire
      ? {
          operation: 'Tire Mount and Balance',
          time: '0.9 hr',
          label: 'Range 0.7 to 1.1 hr. Flat-rate time from the Open Labor Project. This is a tire job, not a single-wheel swap.',
          source: laborSrc,
        }
      : null,
    sources: tire ? [src, laborSrc] : [src, laborSrc],
    unavailableNote: tire
      ? 'The 2026 2.7L labor page lists tire mount and balance. It does not list a single-wheel swap.'
      : 'A single-wheel hour is unavailable. The 2026 F-150 2.7L labor page lists tire mount and balance at 0.9 hr, tire balance, tire rotation, and TPMS jobs, and does not list a single-wheel swap. The regional-package sheet is not used: its product page says it is not compatible with STX.',
  };
}

function sourced(vehicleId: VehicleId, partId: string): ServiceProcedure | null {
  if (vehicleId === 'golfTdi' && (partId === 'golf-stock-dpf' || partId === 'golf-dpf-delete')) return golfFilter(partId, partId === 'golf-dpf-delete');
  if (vehicleId === 'golfTdi' && partId === 'golf-stock-clutch') return golfClutch();
  if (vehicleId === 'golfTdi' && (partId === 'golf-stock-exhaust' || partId === 'golf-catback')) return golfCatback(partId);
  if (vehicleId === 'evoXFE' && partId === 'evo-stock-clutch') return evoClutch(partId, true);
  if (vehicleId === 'evoXFE' && partId === 'evo-clutch-kit-exedy') return evoClutch(partId, false);
  if (vehicleId === 'f150Stx' && partId.startsWith('f150-') && ALL_PARTS.find((p) => p.id === partId)?.slot === 'rims') return f150Wheel(partId, false);
  if (vehicleId === 'f150Stx' && ALL_PARTS.find((p) => p.id === partId)?.slot === 'tires') return f150Wheel(partId, true);
  return null;
}

function noteFor(vehicleId: VehicleId, partId: string, slot: string): string {
  if (vehicleId === 'golfTdi' && partId === 'golf-clutch-sbc-stage2') {
    return 'The public 4-door Golf TDI clutch pages are for the factory Sachs or LuK clutch. No public procedure for the South Bend Stage 2 Daily clutch was used.';
  }
  if (vehicleId === 'evoXFE' && partId === 'tomei-tb6090-mt02a') {
    return 'A public installation sheet at rs-e.co.jp/manuals/RB6090-MT02A.pdf describes a muffler kit, but the extracted sheet does not print TB6090-MT02A or the Final Edition, so it is not used as this part’s procedure.';
  }
  if (slot === 'dpf') return 'No matching public filter procedure was found for this part.';
  return 'No public repair page or labor listing matched this vehicle and catalog part.';
}

export const PROCEDURES: ServiceProcedure[] = ALL_PARTS.flatMap((part) =>
  part.fits.map((vehicleId) => sourced(vehicleId, part.id) ?? base(vehicleId, part.id, part.slot, noteFor(vehicleId, part.id, part.slot))),
);

const BY_KEY = new Map(PROCEDURES.map((p) => [`${p.vehicleId}:${p.partId}`, p]));

export function procedureFor(vehicleId: VehicleId, partId: string): ServiceProcedure | undefined {
  return BY_KEY.get(`${vehicleId}:${partId}`);
}
