const fs = require("fs");
const path = require("path");

const seedAlerts = [
  {
    id: "conceal-003",
    riskLevel: "low",
    store: {
      id: "store-006",
      name: "Leeds MegaMall",
      location: "Entrance C",
    },
    camera: {
      id: 11,
      location: "Entrance C",
    },
    detection_video:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  },
  {
    id: "conceal-002",
    riskLevel: "medium",
    store: {
      id: "store-005",
      name: "Oxford Outlet",
      location: "Camera 2 Zone",
    },
    camera: {
      id: 2,
      location: "Camera 2 Zone",
    },
    detection_video:
      "https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8",
  },
  {
    id: "conceal-001",
    riskLevel: "high",
    store: {
      id: "store-004",
      name: "Camden Retail",
      location: "Exit A",
    },
    camera: {
      id: 9,
      location: "Exit A",
    },
    detection_video:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  },
  {
    id: "face-003",
    prediction: 92.1,
    individual: {
      id: "QE145",
      image_url: "https://randomuser.me/api/portraits/men/56.jpg",
    },
    store: {
      id: "store-003",
      name: "Bristol Central Market",
      location: "Gate 2",
    },
    camera: {
      id: 2,
      location: "Gate 2",
    },
    detection_image: "https://picsum.photos/seed/face003/300/200",
  },
  {
    id: "face-002",
    prediction: 88.9,
    individual: {
      id: "QE224",
      image_url: "https://randomuser.me/api/portraits/women/24.jpg",
    },
    store: {
      id: "store-002",
      name: "Soho Retail Hub",
      location: "Main Checkout",
    },
    camera: {
      id: 7,
      location: "Front Desk",
    },
    detection_image: "https://picsum.photos/seed/face002/300/200",
  },
  {
    id: "face-001",
    prediction: 97.4,
    individual: {
      id: "QE113",
      image_url: "https://randomuser.me/api/portraits/men/32.jpg",
    },
    store: {
      id: "store-001",
      name: "Camden Shop - Hove",
      location: "Entrance 4",
    },
    camera: {
      id: 4,
      location: "Entrance 4",
    },
    detection_image: "https://picsum.photos/seed/face001/300/200",
  },
  {
    id: "conceal-004",
    riskLevel: "low",
    store: {
      id: "store-007",
      name: "Manchester Plaza",
      location: "Lobby",
    },
    camera: {
      id: 15,
      location: "Lobby",
    },
    detection_video:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  },
  {
    id: "conceal-005",
    riskLevel: "medium",
    store: {
      id: "store-008",
      name: "Liverpool Central",
      location: "Entrance B",
    },
    camera: {
      id: 6,
      location: "Entrance B",
    },
    detection_video:
      "https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8",
  },
  {
    id: "face-004",
    prediction: 91.2,
    individual: {
      id: "QE301",
      image_url: "https://randomuser.me/api/portraits/men/76.jpg",
    },
    store: {
      id: "store-009",
      name: "Glasgow Mall",
      location: "Exit D",
    },
    camera: {
      id: 8,
      location: "Exit D",
    },
    detection_image: "https://picsum.photos/seed/face004/300/200",
  },
  {
    id: "face-005",
    prediction: 86.7,
    individual: {
      id: "QE402",
      image_url: "https://randomuser.me/api/portraits/women/65.jpg",
    },
    store: {
      id: "store-010",
      name: "Edinburgh Market",
      location: "Main Hall",
    },
    camera: {
      id: 12,
      location: "Main Hall",
    },
    detection_image: "https://picsum.photos/seed/face005/300/200",
  },
  {
    id: "conceal-006",
    riskLevel: "high",
    store: {
      id: "store-011",
      name: "Leicester Retail Hub",
      location: "Parking Entrance",
    },
    camera: {
      id: 3,
      location: "Parking Entrance",
    },
    detection_video:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  },
  {
    id: "face-006",
    prediction: 94.5,
    individual: {
      id: "QE507",
      image_url: "https://randomuser.me/api/portraits/men/88.jpg",
    },
    store: {
      id: "store-012",
      name: "Birmingham Central",
      location: "Gate 1",
    },
    camera: {
      id: 9,
      location: "Gate 1",
    },
    detection_image: "https://picsum.photos/seed/face006/300/200",
  },
  {
    id: "face-007",
    prediction: 80.4,
    individual: {
      id: "QE609",
      image_url: "https://randomuser.me/api/portraits/women/90.jpg",
    },
    store: {
      id: "store-013",
      name: "Leeds Arcade",
      location: "Center Hall",
    },
    camera: {
      id: 14,
      location: "Center Hall",
    },
    detection_image: "https://picsum.photos/seed/face007/300/200",
  },
  {
    id: "conceal-007",
    riskLevel: "medium",
    store: {
      id: "store-014",
      name: "Sheffield Central Mall",
      location: "Entrance A",
    },
    camera: {
      id: 10,
      location: "Entrance A",
    },
    detection_video:
      "https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8",
  },
  {
    id: "face-008",
    prediction: 93,
    individual: {
      id: "QE710",
      image_url: "https://randomuser.me/api/portraits/men/12.jpg",
    },
    store: {
      id: "store-015",
      name: "York Retail Hub",
      location: "Exit B",
    },
    camera: {
      id: 5,
      location: "Exit B",
    },
    detection_image: "https://picsum.photos/seed/face008/300/200",
  },
  {
    id: "face-009",
    prediction: 89.8,
    individual: {
      id: "QE811",
      image_url: "https://randomuser.me/api/portraits/women/42.jpg",
    },
    store: {
      id: "store-016",
      name: "Nottingham Central",
      location: "Lobby",
    },
    camera: {
      id: 13,
      location: "Lobby",
    },
    detection_image: "https://picsum.photos/seed/face009/300/200",
  },
  {
    id: "conceal-008",
    riskLevel: "low",
    store: {
      id: "store-017",
      name: "Derby Mall",
      location: "Main Entrance",
    },
    camera: {
      id: 16,
      location: "Main Entrance",
    },
    detection_video:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
  },
  {
    id: "face-010",
    prediction: 95.6,
    individual: {
      id: "QE912",
      image_url: "https://randomuser.me/api/portraits/men/30.jpg",
    },
    store: {
      id: "store-018",
      name: "Cardiff Central",
      location: "Gate 3",
    },
    camera: {
      id: 17,
      location: "Gate 3",
    },
    detection_image: "https://picsum.photos/seed/face010/300/200",
  },
  {
    id: "face-011",
    prediction: 87.2,
    individual: {
      id: "QE1013",
      image_url: "https://randomuser.me/api/portraits/women/51.jpg",
    },
    store: {
      id: "store-019",
      name: "Bournemouth Mall",
      location: "Entrance C",
    },
    camera: {
      id: 18,
      location: "Entrance C",
    },
    detection_image: "https://picsum.photos/seed/face011/300/200",
  },
  {
    id: "conceal-009",
    riskLevel: "high",
    store: {
      id: "store-020",
      name: "Brighton Central",
      location: "Exit A",
    },
    camera: {
      id: 19,
      location: "Exit A",
    },
    detection_video:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  },
  {
    id: "face-012",
    prediction: 90.3,
    individual: {
      id: "QE1114",
      image_url: "https://randomuser.me/api/portraits/men/44.jpg",
    },
    store: {
      id: "store-021",
      name: "Coventry Mall",
      location: "Main Hall",
    },
    camera: {
      id: 20,
      location: "Main Hall",
    },
    detection_image: "https://picsum.photos/seed/face012/300/200",
  },
];

function generateTimestamp(index) {
  // Spread timestamps over last 60 minutes
  const now = new Date();
  const pastTime = new Date(
    now.getTime() - (index * 2 + Math.random()) * 60 * 1000
  );
  return pastTime.toISOString("");
}

const alertsWithTimestamps = seedAlerts.map((alert, idx) => ({
  ...alert,
  timestamp: generateTimestamp(idx),
}));

const dbFile = path.join(__dirname, "db.json");
let dbData = { alerts: [] };

if (fs.existsSync(dbFile)) {
  dbData = JSON.parse(fs.readFileSync(dbFile, "utf8"));
}

dbData.alerts = [...alertsWithTimestamps, ...dbData.alerts];

fs.writeFileSync(dbFile, JSON.stringify(dbData, null, 2), "utf8");

console.log(`Seeded ${alertsWithTimestamps.length} alerts into db.json`);
