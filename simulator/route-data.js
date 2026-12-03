"use strict";
// Educational recreations based on distinct user reference positions; not surveyed assets.
window.OSP_ILLUSTRATED_ROUTE = [
  {
    "name": "Inicio · Hidrante",
    "src": "./photos/hialeah/route-1.webp?v=20261203-review2",
    "forward": [
      49.5,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.84153577212037,
      -80.26489624342352
    ],
    "referenceType": "illustrative-route-position",
    "sourceReferencePoint": 1,
    "assets": [
      [
        "hydrant",
        70,
        58.5
      ],
      [
        "meter",
        76,
        62.6
      ],
      [
        "sewer",
        41.7,
        77
      ],
      [
        "light",
        36.9,
        39.6
      ],
      [
        "distribution",
        61.4,
        37.2
      ],
      [
        "tree",
        30.2,
        40.9
      ]
    ]
  },
  {
    "name": "Poste con transformador · Power y Telco",
    "src": "./photos/hialeah/route-4.webp?v=20261203-review2",
    "forward": [
      43.8,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.84153058361141,
      -80.2652466045382
    ],
    "referenceType": "illustrative-route-position",
    "sourceReferencePoint": 2,
    "assets": [
      [
        "distribution",
        73.3,
        24.8
      ],
      [
        "fiber",
        66.8,
        30.1
      ],
      [
        "splice",
        79.8,
        28.3
      ],
      [
        "transformer",
        69.3,
        63.9
      ],
      [
        "telecom",
        77,
        65.3
      ],
      [
        "telcoCover",
        82,
        71.9
      ],
      [
        "light",
        38.3,
        44.2
      ],
      [
        "tree",
        58.3,
        46
      ]
    ]
  },
  {
    "name": "Tapa de acceso · Aproximación al cruce",
    "src": "./photos/hialeah/route-2.webp?v=20261203-review2",
    "forward": [
      44.6,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.84152866053141,
      -80.26550212311669
    ],
    "referenceType": "illustrative-route-position",
    "sourceReferencePoint": 3,
    "assets": [
      [
        "cover",
        80.3,
        73.3
      ],
      [
        "distribution",
        63.7,
        32
      ],
      [
        "fiber",
        74.4,
        33.3
      ],
      [
        "splice",
        78.6,
        33.9
      ],
      [
        "light",
        22.3,
        40.6
      ],
      [
        "tree",
        52.8,
        44.5
      ]
    ]
  },
  {
    "name": "Drenaje · Tramo después del cruce",
    "src": "./photos/hialeah/route-5.webp?v=20261203-review2",
    "forward": [
      50.1,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.84148504220066,
      -80.26637542263931
    ],
    "referenceType": "illustrative-route-position",
    "sourceReferencePoint": 6,
    "assets": [
      [
        "drain",
        67,
        77.7
      ],
      [
        "hydrant",
        93.3,
        57.4
      ],
      [
        "meter",
        86.2,
        73.8
      ],
      [
        "sewer",
        20.6,
        74.4
      ],
      [
        "light",
        34.1,
        41.4
      ],
      [
        "distribution",
        57.7,
        43.1
      ],
      [
        "tree",
        78.9,
        36.1
      ]
    ]
  },
  {
    "name": "Final · Alumbrado y fibra OH",
    "src": "./photos/hialeah/route-3.webp?v=20261203-review2",
    "forward": [
      47.6,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.84144746177714,
      -80.2666812922434
    ],
    "referenceType": "illustrative-route-position",
    "sourceReferencePoint": 7,
    "assets": [
      [
        "light",
        22.2,
        41.6
      ],
      [
        "distribution",
        74.1,
        26.9
      ],
      [
        "fiber",
        64.8,
        34
      ],
      [
        "splice",
        69.2,
        32.9
      ],
      [
        "slack",
        71.8,
        32.6
      ],
      [
        "riser",
        74.9,
        55.6
      ],
      [
        "cover",
        77.7,
        65.2
      ],
      [
        "tree",
        86.2,
        37
      ]
    ]
  }
];

// These generated sources include duplicated rear-road margins. Calibrate the
// usable revolution instead of projecting both copies as separate streets.
// Anchor coordinates undergo the same mapping as the source pixels.
const routeLongitudeRanges = [[.026,.982],[.026,.994],[.003,.988],[.006,.984],[.006,.994]];
window.OSP_ILLUSTRATED_ROUTE.forEach((node,index)=>{
  const range=routeLongitudeRanges[index];
  const remap=x=>(x/100-range[0])/(range[1]-range[0])*100;
  node.longitudeRange=range;
  node.assets=node.assets.map(([id,x,y])=>[id,remap(x),y]);
  node.forward=[remap(node.forward[0]),node.forward[1]];
  node.back=[0,node.back[1]];
  node.details=[{src:`./photos/hialeah/details/point-${index+1}-back.webp?v=20261203-review2`,yaw:180,pitch:0,angle:45}];

});

// Keep numbering stable independently of which viewpoint contains each asset.
window.OSP_ROUTE_ASSET_IDS = ["drain", "cover", "hydrant", "meter", "sewer", "light", "distribution", "fiber", "splice", "slack", "riser", "tree", "transformer", "telecom", "telcoCover"];
// Older three-point albums keep their visits at the corresponding original scenes.
window.OSPRestoreRouteVisits = function(data) {
  const stored=Array.isArray(data.visited)?data.visited:[];
  const indices=data.routeVersion===2?stored:stored.filter(n=>Number.isInteger(n)&&n>=0&&n<3).map(n=>n*2);
  return [...new Set(indices.filter(n=>Number.isInteger(n)&&n>=0&&n<window.OSP_ILLUSTRATED_ROUTE.length))].sort((a,b)=>a-b);
};
