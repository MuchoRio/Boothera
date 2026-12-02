export interface CouplePoseVector {
  id: string;
  leftPaths: readonly string[];
  rightPaths: readonly string[];
  accentPaths?: readonly string[];
}

export const COUPLE_POSE_VECTORS: Record<string, CouplePoseVector> = {
  'big-heart': {
    id: 'big-heart',
    leftPaths: [
      'M 200 106 C 178 70, 122 72, 122 118 C 122 162, 172 192, 200 218',
      'M 108 168 Q 92 204 102 246',
    ],
    rightPaths: [
      'M 200 106 C 222 70, 278 72, 278 118 C 278 162, 228 192, 200 218',
      'M 292 168 Q 308 204 298 246',
    ],
  },
  'mini-heart': {
    id: 'mini-heart',
    leftPaths: [
      'M 200 132 C 188 112, 160 114, 160 138 C 160 160, 186 178, 200 194',
      'M 136 184 L 166 156 M 148 198 L 182 178',
    ],
    rightPaths: [
      'M 200 132 C 212 112, 240 114, 240 138 C 240 160, 214 178, 200 194',
      'M 264 184 L 234 156 M 252 198 L 218 178',
    ],
  },
  'cheek-lean': {
    id: 'cheek-lean',
    leftPaths: [
      'M 118 96 Q 162 94 176 138 Q 186 174 154 202',
      'M 86 244 Q 134 214 190 232',
    ],
    rightPaths: [
      'M 282 96 Q 238 94 224 138 Q 214 174 246 202',
      'M 314 244 Q 266 214 210 232',
    ],
    accentPaths: [
      'M 200 72 C 192 60, 178 64, 178 75 C 178 86, 194 94, 200 100 C 206 94, 222 86, 222 75 C 222 64, 208 60, 200 72 Z',
    ],
  },
  'side-peace': {
    id: 'side-peace',
    leftPaths: [
      'M 54 196 L 44 132 Q 44 122 52 126 L 64 176 L 78 128 Q 86 126 86 136 L 78 192',
      'M 52 196 C 46 214, 54 230, 72 228 C 84 226, 88 212, 84 196',
      'M 78 194 Q 90 194 86 208 Q 74 212 68 202',
    ],
    rightPaths: [
      'M 346 196 L 356 132 Q 356 122 348 126 L 336 176 L 322 128 Q 314 126 314 136 L 322 192',
      'M 348 196 C 354 214, 346 230, 328 228 C 316 226, 312 212, 316 196',
      'M 322 194 Q 310 194 314 208 Q 326 212 332 202',
    ],
  },
  'finger-gun': {
    id: 'finger-gun',
    leftPaths: [
      'M 86 184 L 116 184 L 122 152 Q 128 144 132 154 L 132 178 L 176 178 Q 184 184 174 190 L 136 190',
      'M 136 190 Q 148 198 134 206 L 114 206 Q 100 206 96 194',
      'M 184 178 L 194 174 M 184 190 L 194 194',
    ],
    rightPaths: [
      'M 232 132 L 246 118 M 252 140 L 270 132 M 234 152 L 250 162',
      'M 294 114 L 290 144',
      'M 290 156 A 2 2 0 1 1 289.9 156',
      'M 254 236 Q 292 182 346 232',
    ],
  },
  'serious-blep': {
    id: 'serious-blep',
    leftPaths: [
      'M 42 84 L 42 58 L 68 58 M 158 58 L 158 84',
      'M 54 218 L 70 218 M 78 226 L 94 226 M 102 218 L 118 218',
    ],
    rightPaths: [
      'M 272 198 Q 300 210 328 198',
      'M 288 203 L 288 226 C 288 240, 312 240, 312 226 L 312 203',
      'M 300 206 L 300 226',
      'M 264 116 L 268 106 M 336 116 L 332 106',
    ],
  },
  'shy-smug': {
    id: 'shy-smug',
    leftPaths: [
      'M 48 172 L 56 158 M 60 174 L 68 160 M 72 172 L 80 158',
      'M 122 172 L 130 158 M 134 174 L 142 160 M 146 172 L 154 158',
      'M 156 80 Q 166 96 156 104 Q 146 96 156 80 Z',
    ],
    rightPaths: [
      'M 280 198 Q 290 210 300 198 Q 310 210 320 198',
      'M 346 68 L 346 92 M 334 80 L 358 80',
      'M 262 126 Q 274 118 286 126',
    ],
  },
  'grumpy-prop': {
    id: 'grumpy-prop',
    leftPaths: [
      'M 142 74 Q 152 80 142 88 M 166 74 Q 156 80 166 88',
      'M 146 66 Q 154 76 162 66 M 146 96 Q 154 86 162 96',
      'M 72 118 L 94 128 M 128 118 L 106 128',
    ],
    rightPaths: [
      'M 254 86 L 346 86',
      'M 266 86 L 274 42 L 326 42 L 334 86',
      'M 282 56 L 318 56 L 318 74 L 282 74 Z',
    ],
  },
  'jealous-snack': {
    id: 'jealous-snack',
    leftPaths: [
      'M 134 134 L 178 134 L 166 124 M 178 134 L 166 144',
      'M 134 154 L 178 154 L 166 146 M 178 154 L 166 162',
      'M 64 114 L 116 126',
    ],
    rightPaths: [
      'M 278 206 L 300 264 L 322 206 Z',
      'M 284 222 L 316 222 M 290 238 L 310 238',
      'M 276 206 Q 272 190 290 188 Q 282 174 300 164 Q 318 174 310 188 Q 328 190 324 206',
    ],
  },
  'shoulder-rest': {
    id: 'shoulder-rest',
    leftPaths: [
      'M 56 238 Q 108 188 154 198 Q 182 206 196 224',
      'M 112 104 Q 156 106 168 148',
    ],
    rightPaths: [
      'M 344 238 Q 292 188 246 198 Q 218 206 204 224',
      'M 222 146 Q 238 118 268 124 Q 292 130 296 158',
    ],
  },
  'frame-hug': {
    id: 'frame-hug',
    leftPaths: [
      'M 72 152 Q 112 96 196 116',
      'M 176 108 L 196 116 L 180 128',
      'M 196 198 Q 146 218 106 200',
    ],
    rightPaths: [
      'M 328 152 Q 288 96 204 116',
      'M 204 198 Q 254 218 294 200',
      'M 224 190 L 204 198 L 220 210',
    ],
  },
  'crown-halo': {
    id: 'crown-halo',
    leftPaths: [
      'M 64 84 L 60 50 L 82 68 L 100 40 L 118 68 L 140 50 L 136 84 Z',
      'M 72 92 L 128 92',
    ],
    rightPaths: [
      'M 256 62 A 44 13 0 1 1 344 62 A 44 13 0 1 1 256 62 Z',
      'M 264 62 A 36 8 0 1 1 336 62 A 36 8 0 1 1 264 62 Z',
      'M 352 44 L 360 36 M 248 44 L 240 36',
    ],
  },
};

export function getCouplePoseVector(poseId: string): CouplePoseVector {
  return COUPLE_POSE_VECTORS[poseId] ?? COUPLE_POSE_VECTORS['big-heart']!;
}
