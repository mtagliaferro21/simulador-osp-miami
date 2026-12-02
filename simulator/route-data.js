"use strict";
// Native spherical training images; illustrative positions, not a verified field inventory.
window.OSP_ILLUSTRATED_ROUTE = [
  {
    "name": "Inicio del tramo",
    "src": "./photos/hialeah/route-1.webp?v=20261202-natural",
    "forward": [
      46.7,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.841543,
      -80.265024
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        24.6,
        76.8
      ],
      [
        "cover",
        79.8,
        70.1
      ],
      [
        "hydrant",
        29.8,
        63.4
      ],
      [
        "meter",
        25,
        69.3
      ],
      [
        "sewer",
        38,
        77
      ],
      [
        "light",
        35.5,
        47
      ],
      [
        "distribution",
        75,
        21
      ],
      [
        "fiber",
        70,
        37.7
      ],
      [
        "splice",
        79.2,
        34.2
      ],
      [
        "slack",
        84.3,
        36.8
      ],
      [
        "riser",
        76.1,
        58.8
      ],
      [
        "tree",
        21.5,
        41
      ]
    ]
  },
  {
    "name": "Power y Telco · Accesos UG",
    "src": "./photos/hialeah/route-4.webp?v=20261202-natural",
    "forward": [
      44.3,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.84148925,
      -80.26559175
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        15.3,
        81.1
      ],
      [
        "hydrant",
        23.3,
        65.1
      ],
      [
        "meter",
        17,
        73.6
      ],
      [
        "sewer",
        32.1,
        80.8
      ],
      [
        "light",
        30,
        46
      ],
      [
        "distribution",
        75,
        18
      ],
      [
        "fiber",
        69,
        36
      ],
      [
        "splice",
        79.5,
        32.4
      ],
      [
        "tree",
        16.5,
        40
      ],
      [
        "transformer",
        73.5,
        62.2
      ],
      [
        "telecom",
        85.7,
        65.3
      ],
      [
        "telcoCover",
        83.4,
        75.2
      ]
    ]
  },
  {
    "name": "Accesos a servicios",
    "src": "./photos/hialeah/route-2.webp?v=20261202-natural",
    "forward": [
      44.4,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.8414355,
      -80.2661595
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        15.8,
        81.7
      ],
      [
        "cover",
        86.1,
        75.4
      ],
      [
        "hydrant",
        23.5,
        65.6
      ],
      [
        "meter",
        16.8,
        74.9
      ],
      [
        "sewer",
        32.4,
        81.7
      ],
      [
        "light",
        29.9,
        46
      ],
      [
        "distribution",
        78.9,
        18.3
      ],
      [
        "fiber",
        71,
        34.9
      ],
      [
        "splice",
        83.3,
        31.7
      ],
      [
        "slack",
        89.1,
        35.6
      ],
      [
        "riser",
        80,
        60
      ],
      [
        "tree",
        16.9,
        42
      ]
    ]
  },
  {
    "name": "Fibra AE · Transición a UG",
    "src": "./photos/hialeah/route-5.webp?v=20261202-natural",
    "forward": [
      44.3,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.84138175,
      -80.26672725
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        17,
        82
      ],
      [
        "cover",
        85,
        76.4
      ],
      [
        "hydrant",
        23.8,
        66.8
      ],
      [
        "meter",
        18,
        74.9
      ],
      [
        "sewer",
        35.5,
        81
      ],
      [
        "light",
        30.3,
        46
      ],
      [
        "distribution",
        80,
        16.9
      ],
      [
        "fiber",
        70,
        34
      ],
      [
        "splice",
        84.8,
        31.2
      ],
      [
        "slack",
        91,
        35
      ],
      [
        "riser",
        80.8,
        63
      ],
      [
        "tree",
        16.8,
        40
      ],
      [
        "transformer",
        24.4,
        57.5
      ],
      [
        "telecom",
        17,
        63.4
      ]
    ]
  },
  {
    "name": "Final del tramo",
    "src": "./photos/hialeah/route-3.webp?v=20261202-natural",
    "forward": [
      46.7,
      62
    ],
    "back": [
      0,
      62
    ],
    "locationReference": [
      25.841328,
      -80.267295
    ],
    "referenceType": "illustrative-route-position",
    "assets": [
      [
        "drain",
        22.3,
        76.4
      ],
      [
        "cover",
        80,
        70.5
      ],
      [
        "hydrant",
        29.7,
        63.4
      ],
      [
        "meter",
        24.6,
        69.1
      ],
      [
        "sewer",
        36.4,
        77.1
      ],
      [
        "light",
        35.5,
        47
      ],
      [
        "distribution",
        75.5,
        20.5
      ],
      [
        "fiber",
        70,
        37.7
      ],
      [
        "splice",
        79.2,
        34.2
      ],
      [
        "slack",
        84.3,
        36.8
      ],
      [
        "riser",
        76.2,
        58.8
      ],
      [
        "tree",
        21.4,
        42.3
      ]
    ]
  }
];

// Stable numbering: existing assets retain their numbers across all viewpoints.
window.OSP_ROUTE_ASSET_IDS = [...new Set(window.OSP_ILLUSTRATED_ROUTE.flatMap(node=>node.assets.map(([id])=>id)))];
// Older three-point albums keep their visits at the corresponding original scenes.
window.OSPRestoreRouteVisits = function(data) {
  const stored=Array.isArray(data.visited)?data.visited:[];
  const indices=data.routeVersion===2?stored:stored.filter(n=>Number.isInteger(n)&&n>=0&&n<3).map(n=>n*2);
  return [...new Set(indices.filter(n=>Number.isInteger(n)&&n>=0&&n<window.OSP_ILLUSTRATED_ROUTE.length))].sort((a,b)=>a-b);
};
