import React from 'react';

interface LotusLogoProps {
  variant?: 'light' | 'dark' | 'watermark';
  height?: number | string;
  width?: number | string;
  className?: string;
  showTagline?: boolean;
}

/**
 * Lotus Capital Vector Brand Logo
 * - Emblem Petals & Center: Exact original proportions and vector paths.
 * - Brand Name "LOTUS CAPITAL": Exclusively rendered in Felix Titling.
 * - Divider Line & Tagline: Original geometry and positioning preserved.
 * - Watermark variant: ONLY renders the lotus emblem icon, never the wordmark or divider rule.
 */
const EMBLEM_PATH =
  "M 360 215 L 353 217 L 349 224 L 350 229 L 354 237 L 359 243 L 367 232 L 369 226 L 368 220 L 365 217 Z M 382 212 L 378 214 L 376 217 L 375 224 L 377 228 L 385 236 L 390 239 L 394 227 L 394 217 L 388 212 Z M 336 212 L 330 212 L 324 218 L 324 227 L 328 239 L 332 237 L 341 228 L 343 224 L 343 219 L 341 215 Z M 401 205 L 399 209 L 400 217 L 408 223 L 418 227 L 418 222 L 419 221 L 418 207 L 412 202 L 406 202 Z M 314 203 L 306 202 L 301 206 L 299 212 L 300 228 L 312 222 L 318 217 L 319 209 L 317 205 Z M 366 190 L 362 194 L 362 199 L 370 210 L 374 202 L 375 194 L 371 190 Z M 352 190 L 347 190 L 343 194 L 343 198 L 348 210 L 356 199 L 356 194 Z M 423 188 L 420 192 L 420 200 L 422 203 L 428 206 L 442 209 L 441 199 L 437 189 L 432 186 L 427 186 Z M 295 188 L 291 186 L 286 186 L 281 189 L 278 196 L 276 209 L 287 207 L 296 203 L 298 200 L 298 192 Z M 385 185 L 380 189 L 380 195 L 388 202 L 392 203 L 393 189 L 389 185 Z M 333 185 L 330 185 L 326 187 L 325 189 L 325 199 L 327 204 L 338 195 L 338 189 Z M 400 176 L 396 181 L 397 187 L 411 193 L 409 179 L 406 176 Z M 318 176 L 312 176 L 310 178 L 307 193 L 321 187 L 322 180 Z M 369 175 L 368 176 L 372 182 Z M 349 175 L 346 182 L 350 176 Z M 387 167 L 389 173 L 389 168 Z M 331 167 L 329 168 L 329 173 Z M 436 171 L 436 179 L 440 184 L 444 185 L 458 185 L 461 184 L 456 173 L 450 166 L 447 165 L 441 166 Z M 282 171 L 277 166 L 273 165 L 268 166 L 264 170 L 257 184 L 259 185 L 278 184 L 282 179 L 283 174 Z M 359 164 L 356 169 L 357 171 L 361 171 L 362 169 Z M 392 163 L 392 165 L 399 168 Z M 326 163 L 321 167 L 326 165 Z M 410 166 L 409 170 L 412 175 L 420 177 L 426 177 L 425 172 L 420 163 L 415 162 Z M 369 162 L 368 169 L 371 170 L 373 167 Z M 349 162 L 345 167 L 347 170 L 350 169 Z M 308 166 L 303 162 L 298 163 L 293 172 L 292 177 L 298 177 L 306 175 L 309 171 Z M 378 159 L 378 164 L 380 166 L 383 165 L 383 162 L 380 159 Z M 340 159 L 338 159 L 335 162 L 335 165 L 338 166 L 340 164 Z M 397 158 L 401 164 L 399 159 Z M 321 158 L 319 159 L 317 164 Z M 401 154 L 401 155 L 408 156 Z M 317 154 L 310 156 L 317 155 Z M 386 153 L 387 157 L 389 159 L 392 158 L 392 154 Z M 332 153 L 326 154 L 326 158 L 329 159 L 331 157 Z M 404 147 L 410 152 L 406 147 Z M 314 147 L 312 147 L 307 153 Z M 419 150 L 419 156 L 422 159 L 437 158 L 435 153 L 428 146 L 423 146 Z M 299 150 L 296 147 L 291 146 L 285 151 L 281 158 L 296 159 L 299 156 Z M 392 145 L 396 150 L 399 149 L 399 145 L 394 144 Z M 326 145 L 324 144 L 319 145 L 319 149 L 322 150 Z M 407 142 L 408 143 L 414 142 Z M 304 142 L 308 143 L 311 142 Z M 446 147 L 446 155 L 449 159 L 453 161 L 458 161 L 473 156 L 461 143 L 457 141 L 449 143 Z M 272 147 L 267 142 L 262 141 L 257 143 L 245 156 L 260 161 L 266 161 L 272 155 L 273 152 Z M 408 135 L 416 139 L 411 135 Z M 310 135 L 307 135 L 302 139 Z M 396 135 L 400 139 L 402 139 L 404 137 L 402 134 Z M 314 137 L 316 139 L 318 139 L 322 135 L 316 134 Z M 424 132 L 424 138 L 427 141 L 433 141 L 439 139 L 443 136 L 439 132 L 432 128 L 428 128 Z M 409 129 L 411 130 L 416 128 Z M 302 128 L 307 130 L 309 129 Z M 275 136 L 279 139 L 289 142 L 294 138 L 294 132 L 292 129 L 286 128 Z M 398 125 L 402 128 L 405 127 L 404 123 L 401 123 Z M 313 124 L 314 128 L 320 126 L 317 123 Z M 409 122 L 417 123 L 411 121 Z M 309 122 L 307 121 L 301 123 Z M 241 125 L 247 130 L 257 135 L 263 135 L 269 129 L 269 122 L 263 116 L 256 116 Z M 449 129 L 455 135 L 461 135 L 471 130 L 477 125 L 465 117 L 458 115 L 453 117 L 450 120 Z M 416 112 L 408 116 L 410 116 Z M 302 112 L 306 115 L 310 116 Z M 404 114 L 401 111 L 396 115 L 402 117 Z M 314 114 L 316 117 L 322 115 L 317 111 Z M 424 119 L 427 122 L 431 123 L 438 119 L 443 114 L 440 112 L 428 109 L 424 113 Z M 294 119 L 294 113 L 289 109 L 281 111 L 275 114 L 276 116 L 286 123 L 289 123 Z M 406 109 L 413 108 L 407 108 Z M 305 108 L 312 109 L 311 108 Z M 399 102 L 395 101 L 392 106 L 398 106 Z M 319 102 L 320 106 L 326 106 L 323 101 Z M 307 97 L 312 103 L 314 103 Z M 401 97 L 408 95 L 401 96 Z M 310 95 L 317 97 L 317 96 Z M 392 93 L 388 92 L 386 98 L 391 97 Z M 327 92 L 326 96 L 332 98 L 330 92 Z M 437 93 L 423 91 L 419 95 L 419 101 L 422 104 L 426 105 L 435 97 Z M 281 93 L 282 96 L 289 104 L 293 105 L 296 104 L 299 101 L 299 95 L 295 91 Z M 445 99 L 447 105 L 450 108 L 458 109 L 462 107 L 473 95 L 459 90 L 452 90 L 446 95 Z M 245 95 L 259 109 L 266 109 L 272 103 L 272 96 L 266 90 L 259 90 Z M 402 85 L 397 92 L 399 92 Z M 382 85 L 380 85 L 378 87 L 378 92 L 383 89 Z M 336 85 L 335 89 L 340 92 L 340 87 L 338 85 Z M 316 85 L 319 92 L 321 92 Z M 400 82 L 392 86 L 392 87 Z M 318 82 L 326 87 L 326 86 Z M 372 81 L 368 82 L 369 88 L 373 84 Z M 346 81 L 345 84 L 349 88 L 350 87 L 350 82 Z M 360 79 L 358 79 L 356 82 L 359 87 L 362 82 Z M 389 78 L 387 84 L 389 82 Z M 329 78 L 329 82 L 331 84 Z M 426 74 L 418 74 L 412 76 L 409 80 L 410 85 L 413 88 L 419 88 L 423 83 Z M 386 74 L 381 78 L 381 80 Z M 332 74 L 337 80 L 337 78 Z M 292 74 L 293 79 L 296 85 L 299 88 L 305 88 L 308 85 L 309 81 L 306 76 L 299 74 Z M 372 69 L 368 75 L 369 75 Z M 346 69 L 349 75 L 350 75 Z M 461 66 L 442 66 L 437 70 L 435 76 L 437 81 L 442 85 L 451 84 L 458 74 Z M 257 66 L 261 76 L 267 84 L 276 85 L 281 81 L 282 72 L 278 67 L 275 66 Z M 411 58 L 406 59 L 397 64 L 396 70 L 399 74 L 405 75 L 408 73 Z M 307 58 L 309 72 L 313 75 L 319 74 L 322 70 L 321 64 L 312 59 Z M 391 47 L 386 50 L 380 56 L 380 62 L 383 65 L 387 66 L 390 65 L 393 62 L 393 52 Z M 327 47 L 325 52 L 325 62 L 328 65 L 331 66 L 335 65 L 338 62 L 338 56 L 332 50 Z M 442 42 L 430 44 L 423 47 L 420 51 L 420 59 L 422 62 L 429 65 L 434 64 L 439 58 Z M 276 42 L 277 52 L 281 62 L 287 65 L 290 65 L 296 62 L 298 59 L 298 51 L 296 48 L 291 45 Z M 370 41 L 366 45 L 362 52 L 362 57 L 367 61 L 370 61 L 375 57 L 373 46 Z M 348 41 L 343 52 L 343 57 L 346 60 L 351 61 L 356 57 L 356 52 L 352 45 Z M 418 23 L 404 30 L 400 34 L 399 42 L 404 48 L 411 49 L 417 45 L 419 39 Z M 300 23 L 299 39 L 301 45 L 307 49 L 314 48 L 319 42 L 318 34 L 314 30 Z M 390 12 L 387 13 L 375 26 L 376 34 L 382 39 L 390 38 L 394 33 L 394 24 Z M 328 12 L 324 24 L 324 33 L 328 38 L 336 39 L 342 34 L 343 26 L 331 13 Z M 359 7 L 352 17 L 349 24 L 349 28 L 351 32 L 355 35 L 359 36 L 366 33 L 369 27 L 368 21 Z";
const CENTER_PETAL_PATH =
  "M 356 98 L 345 102 L 338 108 L 334 114 L 334 117 L 332 121 L 332 130 L 336 140 L 344 148 L 354 152 L 364 152 L 374 148 L 381 141 L 385 134 L 386 123 L 383 112 L 376 104 L 369 100 Z";

export const LotusLogo: React.FC<LotusLogoProps> = ({
  variant = 'light',
  height = 44,
  width = 'auto',
  className = '',
}) => {
  const isWatermark = variant === 'watermark';

  // Brand colors
  const primaryColor =
    variant === 'dark'
      ? '#123D67'
      : isWatermark
      ? 'rgba(215, 217, 220, 0.12)'
      : '#FFFFFF';

  const accentColor = isWatermark ? 'transparent' : '#E92332';

  // Watermark uses emblem-focused square viewBox
  const viewBox = isWatermark ? '235 0 250 250' : '0 0 725 405';
  const renderWidth = width === 'auto' ? (isWatermark ? height : 190) : width;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      height={height}
      width={renderWidth}
      className={className}
      role="img"
      aria-label={isWatermark ? 'Lotus Capital Emblem' : 'Lotus Capital — Partnering Wealth Creation'}
      preserveAspectRatio="xMinYMid meet"
      style={{
        display: 'block',
        overflow: 'hidden',
        contain: 'layout paint',
      }}
    >
      {/* 1. Lotus Emblem Petals (Vector paths) */}
      <path d={EMBLEM_PATH} fill={primaryColor} fillRule="evenodd" />

      {/* 2. Red Center Petal (Vector path) */}
      {!isWatermark && (
        <path d={CENTER_PETAL_PATH} fill={accentColor} fillRule="evenodd" />
      )}

      {/* 3. Brand Wordmark & Tagline: ONLY rendered in full logo variants, NEVER in watermark */}
      {!isWatermark && (
        <>
          <text
            x="359"
            y="316"
            textAnchor="middle"
            fill={primaryColor}
            className="lotus-logo-brand-title"
            style={{
              fontFamily: "'Felix Titling', 'Cinzel', Georgia, 'Times New Roman', serif",
              fontSize: '68px',
              fontWeight: 600,
              letterSpacing: '0.12em',
            }}
          >
            LOTUS CAPITAL
          </text>
          <rect x="26" y="335" width="666" height="3.5" rx="1.75" fill={primaryColor} opacity="0.9" />
          <text
            x="359"
            y="384"
            textAnchor="middle"
            fill={primaryColor}
            style={{
              fontFamily: "system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
              fontSize: '31px',
              fontWeight: 600,
              letterSpacing: '0.16em',
            }}
          >
            PARTNERING WEALTH CREATION
          </text>
        </>
      )}
    </svg>
  );
};

export default LotusLogo;
