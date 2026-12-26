ROMANTIC MEMORY ROOM - UPDATED 3D MODELS

Six uploaded GLB models have been integrated into the existing Three.js room.

MODEL MAPPING
- octopus_plant.glb       -> Chậu cây (plant)
- popcorn_bowl.glb        -> Tô bắp rang (popcorn)
- scented_candle.glb      -> Nến thơm (candle)
- simple_tea_cup_set.glb  -> Bộ ấm chén (teapot interaction)
- strawberry_cake.glb    -> Bánh kem (cake)
- donuts.glb              -> Đĩa donut (reuses the existing cookies interaction)

IMPLEMENTATION
- Models are stored in public/assets/models/.
- MemoryRoomEngine.js loads them with Three.js GLTFLoader.
- Each imported model is automatically centered, grounded on the desk, and scaled
  to fit its intended place in the room.
- Existing interaction IDs are retained for plant, popcorn, candle, teapot, cake,
  and cookies/donuts. The candle glow, birthday flame, tea steam, camera zoom,
  and message popup behavior are retained where applicable.
- GLTFLoader is included in the existing `three` dependency; no extra package is needed.

RUN LOCALLY
1. Extract this project folder.
2. Open a terminal in the folder containing package.json.
3. Run: npm install
4. Run: npm run dev
5. Open the local URL printed by Vite.

NOTE
popcorn_bowl.glb is approximately 76 MB and contains a high-polygon model. It may
load more slowly than the other objects, especially on a slower connection.
