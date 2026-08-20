
# Hospital Staff Indoor Location Tracking — BLE Prototype
A simple indoor staff-location tracking system using ESP32 BLE beacons and an Android phone.
## Concept
Each room contains one ESP32.
The ESP32 continuously broadcasts a BLE signal containing a unique Beacon ID.
The doctor's Android phone scans for nearby BLE beacons and uses the signal strength (RSSI) to determine the nearest room.
```text
Room 101                 Room 102                 Room 201
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   ESP32 #1   │         │   ESP32 #2   │         │   ESP32 #3   │
│   Beacon A   │         │   Beacon B   │         │   Beacon C   │
│     📡       │         │     📡       │         │     📡       │
└──────┬───────┘         └──────┬───────┘         └──────┬───────┘
       │                        │                        │
       └────────────── BLE ─────┴────────────────────────┘
                                  ↓
                         Doctor's Android Phone
                                  ↓
                            Android App
                                  ↓
                             Backend API
                                  ↓
                           Admin Dashboard

Hardware

Per Room

Component	Quantity
ESP32	1
5V USB Power Adapter	1
USB Cable	1

3-Room Prototype

Component	Quantity	Estimated Cost
ESP32	3	₹1800
5V USB Adapter + Cable 3 => ₹750
pvc box 3 ₹150

The ESP32 itself acts as the BLE beacon. A separate commercial BLE beacon is not required.

⸻

How It Works

Each ESP32 has a unique Beacon ID.

Example:

ESP32 #1 → BEACON_ROOM_101
ESP32 #2 → BEACON_ROOM_102
ESP32 #3 → BEACON_ROOM_201

The Android phone scans for these BLE advertisements.

Example scan:

BEACON_ROOM_101 → RSSI: -42
BEACON_ROOM_102 → RSSI: -78
BEACON_ROOM_201 → RSSI: -95

The strongest signal is normally the closest beacon.

Therefore:

BEACON_ROOM_101
        ↓
Floor 1
        ↓
Room 101

⸻

Location Flow

Doctor enters Room 101

ESP32 #1
   ↓
BLE Advertisement
   ↓
Android Phone
   ↓
RSSI Analysis
   ↓
Room 101
   ↓
Backend API
   ↓
Database

Database:

{
  "staffId": "doctor_001",
  "floor": 1,
  "room": "101",
  "beaconId": "BEACON_ROOM_101"
}

Doctor moves to Room 102

The phone detects:

BEACON_ROOM_101 → -82
BEACON_ROOM_102 → -43
BEACON_ROOM_201 → -91

After the signal remains stable:

Doctor
  ↓
Floor 1
  ↓
Room 102

The backend updates the current location.

⸻

ESP32 BLE Beacon

The ESP32 does not need to connect to Wi-Fi.

It only broadcasts BLE advertisements.

Example Arduino code:

#include <BLEDevice.h>
#include <BLEUtils.h>
#include <BLEAdvertising.h>
#define BEACON_ID "BEACON_ROOM_101"
void setup() {
  Serial.begin(115200);
  BLEDevice::init(BEACON_ID);
  BLEAdvertising *advertising =
      BLEDevice::getAdvertising();
  BLEAdvertisementData advertisementData;
  advertisementData.setName(BEACON_ID);
  advertising->setAdvertisementData(
      advertisementData
  );
  advertising->start();
  Serial.println("BLE Beacon Started");
}
void loop() {
  delay(1000);
}

For the other rooms, change:

#define BEACON_ID "BEACON_ROOM_101"

to:

#define BEACON_ID "BEACON_ROOM_102"

and:

#define BEACON_ID "BEACON_ROOM_201"

⸻

Recommended Beacon Mapping

Instead of hardcoding the room information into the Android app, maintain the mapping in the backend.

Beacon ID              Location
------------------------------------------------
BEACON_ROOM_101        Floor 1 / Room 101
BEACON_ROOM_102        Floor 1 / Room 102
BEACON_ROOM_201        Floor 2 / Room 201

Database example:

CREATE TABLE rooms (
    id UUID PRIMARY KEY,
    name VARCHAR(100),
    floor INTEGER,
    beacon_id VARCHAR(100) UNIQUE
);

⸻

Staff Location

CREATE TABLE staff_locations (
    id UUID PRIMARY KEY,
    staff_id UUID,
    room_id UUID,
    beacon_id VARCHAR(100),
    rssi INTEGER,
    updated_at TIMESTAMP
);

The system can maintain:

Doctor
├── Current Floor
├── Current Room
├── Beacon ID
├── RSSI
└── Last Updated

Example:

{
  "staffId": "doctor_001",
  "currentLocation": {
    "floor": 1,
    "room": "101"
  },
  "beaconId": "BEACON_ROOM_101",
  "rssi": -42,
  "lastUpdated": "2026-08-21T01:30:00"
}

⸻

Important: RSSI Filtering

Do not immediately change the doctor’s location whenever a different beacon becomes stronger.

BLE RSSI fluctuates because of:

* Walls
* People
* Doors
* Medical equipment
* Phone orientation
* Distance

Instead:

Scan BLE
   ↓
Collect readings for 5 seconds
   ↓
Calculate average/filtered RSSI
   ↓
Determine strongest beacon
   ↓
Confirm it remains strongest
   ↓
Update location

Example:

10:30:01  Room 101 → -45
10:30:02  Room 101 → -43
10:30:03  Room 101 → -47
10:30:04  Room 101 → -44
10:30:05  Room 101 → -42
             ↓
Confirmed: Room 101

⸻

System Architecture

                 ┌───────────────────┐
                 │   ESP32 Beacon 1  │
                 │   Room 101        │
                 └─────────┬─────────┘
                           │
                 ┌─────────▼─────────┐
                 │   ESP32 Beacon 2  │
                 │   Room 102        │
                 └─────────┬─────────┘
                           │
                 ┌─────────▼─────────┐
                 │   ESP32 Beacon 3  │
                 │   Room 201        │
                 └─────────┬─────────┘
                           │
                           │ BLE
                           ▼
                 ┌───────────────────┐
                 │ Android App       │
                 │                   │
                 │ BLE Scanner       │
                 │ RSSI Filter       │
                 │ Location Engine   │
                 └─────────┬─────────┘
                           │
                           │ HTTPS
                           ▼
                 ┌───────────────────┐
                 │ Next.js Backend   │
                 └─────────┬─────────┘
                           │
                           ▼
                 ┌───────────────────┐
                 │ PostgreSQL        │
                 └─────────┬─────────┘
                           │
                           ▼
                 ┌───────────────────┐
                 │ Admin Dashboard   │
                 │                   │
                 │ Dr. A             │
                 │ Floor 1 / Room101 │
                 └───────────────────┘

Prototype Stack

ESP32
   ↓
BLE
Android
   ↓
Kotlin / Android BLE APIs
Backend
   ↓
Next.js API Routes
Database
   ↓
PostgreSQL
Dashboard
   ↓
Next.js + React

Hardware Cost

Approximate prototype budget:

3 × ESP32              ₹1,050
3 × USB adapters         ₹450
3 × USB cables           ₹225
--------------------------------
Total                   ₹1,725

A budget of ₹1,500–₹2,000 should be enough for the 3-room prototype.

Prototype Goal

The first version should prove:

1. ESP32 broadcasts BLE.
2. Android detects BLE.
3. Android reads RSSI.
4. Android identifies the nearest beacon.
5. Beacon maps to a room.
6. Backend updates doctor’s current location.
7. Admin dashboard displays the doctor’s current floor and room.

Once this works reliably with 3 rooms, the system can be expanded to multiple floors and dozens/hundreds of rooms.