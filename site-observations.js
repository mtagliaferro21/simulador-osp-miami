"use strict";
// Visual review of the official Google viewer, 2026-11-30. These are image
// observations, not a field survey, current-condition inventory or ownership record.
window.OSP_SITE_OBSERVATIONS = {
  reference: "833 E 21st St · one Street View step west of the starting panorama",
  panoramaId: "DTUFlRTiVORQ0FGZtSjORQ",
  latitude: 25.841530583611405,
  longitude: -80.2652466045382,
  reviewedDate: "2026-11-30",
  captureDate: null,
  assets: [
    {id:"pole",title:"Utility Poles",service:"OH · Utility support",status:"Visible in imagery",
      observation:"Wooden poles and overhead spans are visible on the north side of E 21st Street near the reference panorama.",
      verify:"Read asset tags and confirm owner, pole class, condition, attachment heights and authorization. Imagery does not establish attachment capacity."},
    {id:"power",title:"Pole-Mounted Transformer",service:"Power · OH",status:"Visible in imagery",
      observation:"A cylindrical pole-mounted unit with electrical conductors is visible on the near north-side wooden pole when looking upward. Its appearance is consistent with a distribution transformer.",
      verify:"Confirm equipment ID, owner, voltage and operating status using field identification and utility records. Do not infer electrical clearances from the image."},
    {id:"telco",title:"Overhead Cable & Hardware",service:"Telco · OH candidate",status:"Visible; service type unconfirmed",
      observation:"Lower overhead cables, loops and elongated inline hardware are visible near the north-side pole. They are consistent with communications attachments.",
      verify:"The image does not establish fiber versus copper/coax, cable owner or capacity. Verify cable markings, closure IDs and operator records before labeling Fiber, Splice Closure or Slack Storage."},
    {id:"light",title:"Streetlighting",service:"Power · Lighting",status:"Visible in imagery",
      observation:"Separate tall poles with luminaire arms are visible along the street, including the south side.",
      verify:"Confirm asset ID, owner, supply route and attachment restrictions. A lighting pole is not automatically available for telecom use."},
    {id:"vegetation",title:"Trees & Roadside Features",service:"Site features",status:"Visible in imagery",
      observation:"Trees, palms, sidewalks, curbs, driveways and fences are visible beside the roadway.",
      verify:"Verify tree protection requirements and field dimensions. Fences, curbs and sidewalk edges do not establish legal ROW or easement boundaries."},
    {id:"water",title:"Water",service:"Water · UG",status:"Not confirmed in reviewed views",
      observation:"A complete water-asset inventory has not been established from the reviewed panoramas.",
      verify:"Locate and document hydrants, meters and valves; obtain utility records and authorized field verification. Do not add assumed pipes or surface assets."},
    {id:"sewer",title:"Sanitary Sewer",service:"Sanitary Sewer · UG",status:"Not confirmed in reviewed views",
      observation:"No sanitary sewer network or positively identified sanitary access cover has been verified in this visual review.",
      verify:"Confirm cover markings, structure IDs, utility owner, pipe connectivity and invert data through records and permitted field work."},
    {id:"storm",title:"Stormwater",service:"Stormwater · UG",status:"Not confirmed in reviewed views",
      observation:"Curbs and gutters are visible, but a drainage-structure inventory and buried connections have not been established.",
      verify:"Identify actual inlets and outfalls along the segment. Verify structure IDs, connectivity, dimensions and elevations; curb appearance alone is insufficient."},
    {id:"ugtelco",title:"Handholes & OH-to-UG Transitions",service:"Telco / Power · UG candidate",status:"Not confirmed in reviewed views",
      observation:"The recreated handhole and riser from the previous illustration are not evidence of real assets at this location.",
      verify:"Find visible access structures and risers in the original imagery or field photos. Confirm asset IDs, service type, operator and documented connectivity."},
    {id:"gas",title:"Gas",service:"Gas · UG",status:"Not confirmed in reviewed views",
      observation:"Presence or absence of a gas system cannot be established from these reviewed images.",
      verify:"Consult the responsible utility and available records, then verify facilities through the appropriate field process."}
  ]
};
