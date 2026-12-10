export interface DiamondShapeDef {
  name: string;
  isExtra: boolean;
  svg: string;
}

export const DIAMOND_SHAPES: DiamondShapeDef[] = [
  {
    "name": "Round",
    "isExtra": false,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <circle cx=\"12\" cy=\"12\" r=\"9.4\"> </circle> <g stroke-width=\"0.45\"> <polygon points=\"12,7.2 15.4,8.6 16.8,12 15.4,15.4 12,16.8 8.6,15.4 7.2,12 8.6,8.6\"> </polygon> <polygon points=\"12,2.6 13.8,6.2 18.6,5.4 17.8,10.2 21.4,12 17.8,13.8 18.6,18.6 13.8,17.8 12,21.4 10.2,17.8 5.4,18.6 6.2,13.8 2.6,12 6.2,10.2 5.4,5.4 10.2,6.2\"> </polygon> <line x1=\"10.2\" y1=\"6.2\" x2=\"12\" y2=\"7.2\"> </line> <line x1=\"13.8\" y1=\"6.2\" x2=\"12\" y2=\"7.2\"> </line> <line x1=\"13.8\" y1=\"6.2\" x2=\"15.4\" y2=\"8.6\"> </line> <line x1=\"17.8\" y1=\"10.2\" x2=\"15.4\" y2=\"8.6\"> </line> <line x1=\"17.8\" y1=\"10.2\" x2=\"16.8\" y2=\"12\"> </line> <line x1=\"17.8\" y1=\"13.8\" x2=\"16.8\" y2=\"12\"> </line> <line x1=\"17.8\" y1=\"13.8\" x2=\"15.4\" y2=\"15.4\"> </line> <line x1=\"13.8\" y1=\"17.8\" x2=\"15.4\" y2=\"15.4\"> </line> <line x1=\"13.8\" y1=\"17.8\" x2=\"12\" y2=\"16.8\"> </line> <line x1=\"10.2\" y1=\"17.8\" x2=\"12\" y2=\"16.8\"> </line> <line x1=\"10.2\" y1=\"17.8\" x2=\"8.6\" y2=\"15.4\"> </line> <line x1=\"6.2\" y1=\"13.8\" x2=\"8.6\" y2=\"15.4\"> </line> <line x1=\"6.2\" y1=\"13.8\" x2=\"7.2\" y2=\"12\"> </line> <line x1=\"6.2\" y1=\"10.2\" x2=\"7.2\" y2=\"12\"> </line> <line x1=\"6.2\" y1=\"10.2\" x2=\"8.6\" y2=\"8.6\"> </line> <line x1=\"10.2\" y1=\"6.2\" x2=\"8.6\" y2=\"8.6\"> </line> </g> </svg>"
  },
  {
    "name": "Oval",
    "isExtra": false,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <ellipse cx=\"12\" cy=\"12\" rx=\"6.6\" ry=\"9.4\"> </ellipse> <g stroke-width=\"0.45\"> <polygon points=\"12,6.8 14.8,8.4 16,12 14.8,15.6 12,17.2 9.2,15.6 8,12 9.2,8.4\"> </polygon> <polygon points=\"12,2.6 14.2,5.6 16.8,5.2 16.4,9 18.6,12 16.4,15 16.8,18.8 14.2,18.4 12,21.4 9.8,18.4 7.2,18.8 7.6,15 5.4,12 7.6,9 7.2,5.2 9.8,5.6\"> </polygon> <line x1=\"9.8\" y1=\"5.6\" x2=\"12\" y2=\"6.8\"> </line> <line x1=\"14.2\" y1=\"5.6\" x2=\"12\" y2=\"6.8\"> </line> <line x1=\"14.2\" y1=\"5.6\" x2=\"14.8\" y2=\"8.4\"> </line> <line x1=\"16.4\" y1=\"9\" x2=\"14.8\" y2=\"8.4\"> </line> <line x1=\"16.4\" y1=\"9\" x2=\"16\" y2=\"12\"> </line> <line x1=\"16.4\" y1=\"15\" x2=\"16\" y2=\"12\"> </line> <line x1=\"16.4\" y1=\"15\" x2=\"14.8\" y2=\"15.6\"> </line> <line x1=\"14.2\" y1=\"18.4\" x2=\"14.8\" y2=\"15.6\"> </line> <line x1=\"14.2\" y1=\"18.4\" x2=\"12\" y2=\"17.2\"> </line> <line x1=\"9.8\" y1=\"18.4\" x2=\"12\" y2=\"17.2\"> </line> <line x1=\"9.8\" y1=\"18.4\" x2=\"9.2\" y2=\"15.6\"> </line> <line x1=\"7.6\" y1=\"15\" x2=\"9.2\" y2=\"15.6\"> </line> <line x1=\"7.6\" y1=\"15\" x2=\"8\" y2=\"12\"> </line> <line x1=\"7.6\" y1=\"9\" x2=\"8\" y2=\"12\"> </line> <line x1=\"7.6\" y1=\"9\" x2=\"9.2\" y2=\"8.4\"> </line> <line x1=\"9.8\" y1=\"5.6\" x2=\"9.2\" y2=\"8.4\"> </line> </g> </svg>"
  },
  {
    "name": "Pear",
    "isExtra": false,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M12 21.5C12 21.5 18.8 14.5 18.8 9A6.8 6.8 0 0 0 5.2 9c0 5.5 6.8 12.5 6.8 12.5z\"> </path> <g stroke-width=\"0.45\"> <polygon points=\"12,16.2 14.8,13.5 15.6,9.5 14.2,6.8 12,5.8 9.8,6.8 8.4,9.5 9.2,13.5\"> </polygon> <polygon points=\"12,2.2 14.5,4.8 17.5,5.2 16.8,8.5 18.8,10.2 16.2,13.5 16,16.5 12,21.5 8,16.5 7.8,13.5 5.2,10.2 7.2,8.5 6.5,5.2 9.5,4.8\"> </polygon> <line x1=\"12\" y1=\"5.8\" x2=\"12\" y2=\"2.2\"> </line> <line x1=\"14.2\" y1=\"6.8\" x2=\"14.5\" y2=\"4.8\"> </line> <line x1=\"9.8\" y1=\"6.8\" x2=\"9.5\" y2=\"4.8\"> </line> <line x1=\"15.6\" y1=\"9.5\" x2=\"16.8\" y2=\"8.5\"> </line> <line x1=\"8.4\" y1=\"9.5\" x2=\"7.2\" y2=\"8.5\"> </line> <line x1=\"14.8\" y1=\"13.5\" x2=\"16.2\" y2=\"13.5\"> </line> <line x1=\"9.2\" y1=\"13.5\" x2=\"7.8\" y2=\"13.5\"> </line> <line x1=\"12\" y1=\"16.2\" x2=\"12\" y2=\"21.5\"> </line> </g> </svg>"
  },
  {
    "name": "Emerald",
    "isExtra": false,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7.2,2.4 16.8,2.4 19.6,5.2 19.6,18.8 16.8,21.6 7.2,21.6 4.4,18.8 4.4,5.2\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"7.9,3.6 16.1,3.6 18.4,5.9 18.4,18.1 16.1,20.4 7.9,20.4 5.6,18.1 5.6,5.9\"> </polygon> <polygon points=\"8.6,4.8 15.4,4.8 17.2,6.6 17.2,17.4 15.4,19.2 8.6,19.2 6.8,17.4 6.8,6.6\"> </polygon> <polygon points=\"9.3,6 14.7,6 16,7.3 16,16.7 14.7,18 9.3,18 8,16.7 8,7.3\"> </polygon> <line x1=\"7.2\" y1=\"2.4\" x2=\"9.3\" y2=\"6\"> </line> <line x1=\"16.8\" y1=\"2.4\" x2=\"14.7\" y2=\"6\"> </line> <line x1=\"4.4\" y1=\"5.2\" x2=\"8\" y2=\"7.3\"> </line> <line x1=\"19.6\" y1=\"5.2\" x2=\"16\" y2=\"7.3\"> </line> <line x1=\"4.4\" y1=\"18.8\" x2=\"8\" y2=\"16.7\"> </line> <line x1=\"19.6\" y1=\"18.8\" x2=\"16\" y2=\"16.7\"> </line> <line x1=\"7.2\" y1=\"21.6\" x2=\"9.3\" y2=\"18\"> </line> <line x1=\"16.8\" y1=\"21.6\" x2=\"14.7\" y2=\"18\"> </line> </g> </svg>"
  },
  {
    "name": "Heart",
    "isExtra": false,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M12 20.6s-8-4.4-9.6-9.6C1.2 6.8 4.1 3.6 7.6 3.6c2 0 3.5 1.1 4.4 2.6.9-1.5 2.4-2.6 4.4-2.6 3.5 0 6.4 3.2 5.2 7.4-1.6 5.2-9.6 9.6-9.6 9.6z\"> </path> <g stroke-width=\"0.45\"> <polygon points=\"12,8.2 15.2,6.8 18,8.5 17.6,12.2 15.2,15.2 12,17 8.8,15.2 6.4,12.2 6,8.5 8.8,6.8\"> </polygon> <polygon points=\"12,6.2 14.8,4.2 18.8,4.8 20.8,8.2 19.6,12.8 16.5,16.8 12,20.6 7.5,16.8 4.4,12.8 3.2,8.2 5.2,4.8 9.2,4.2\"> </polygon> <line x1=\"12\" y1=\"6.2\" x2=\"12\" y2=\"8.2\"> </line> <line x1=\"9.2\" y1=\"4.2\" x2=\"8.8\" y2=\"6.8\"> </line> <line x1=\"14.8\" y1=\"4.2\" x2=\"15.2\" y2=\"6.8\"> </line> <line x1=\"5.2\" y1=\"4.8\" x2=\"6\" y2=\"8.5\"> </line> <line x1=\"18.8\" y1=\"4.8\" x2=\"18\" y2=\"8.5\"> </line> <line x1=\"3.2\" y1=\"8.2\" x2=\"6\" y2=\"8.5\"> </line> <line x1=\"20.8\" y1=\"8.2\" x2=\"18\" y2=\"8.5\"> </line> <line x1=\"2.4\" y1=\"11\" x2=\"6.4\" y2=\"12.2\"> </line> <line x1=\"21.6\" y1=\"11\" x2=\"17.6\" y2=\"12.2\"> </line> <line x1=\"4.4\" y1=\"12.8\" x2=\"8.8\" y2=\"15.2\"> </line> <line x1=\"19.6\" y1=\"12.8\" x2=\"15.2\" y2=\"15.2\"> </line> <line x1=\"7.5\" y1=\"16.8\" x2=\"8.8\" y2=\"15.2\"> </line> <line x1=\"16.5\" y1=\"16.8\" x2=\"15.2\" y2=\"15.2\"> </line> <line x1=\"12\" y1=\"17\" x2=\"12\" y2=\"20.6\"> </line> </g> </svg>"
  },
  {
    "name": "Princess",
    "isExtra": false,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <rect x=\"4\" y=\"4\" width=\"16\" height=\"16\"> </rect> <g stroke-width=\"0.45\"> <polygon points=\"8.2,6.5 15.8,6.5 17.5,8.2 17.5,15.8 15.8,17.5 8.2,17.5 6.5,15.8 6.5,8.2\"> </polygon> <line x1=\"4\" y1=\"4\" x2=\"8.2\" y2=\"6.5\"> </line> <line x1=\"20\" y1=\"4\" x2=\"15.8\" y2=\"6.5\"> </line> <line x1=\"4\" y1=\"20\" x2=\"8.2\" y2=\"17.5\"> </line> <line x1=\"20\" y1=\"20\" x2=\"15.8\" y2=\"17.5\"> </line> <line x1=\"4\" y1=\"4\" x2=\"6.5\" y2=\"8.2\"> </line> <line x1=\"20\" y1=\"4\" x2=\"17.5\" y2=\"8.2\"> </line> <line x1=\"4\" y1=\"20\" x2=\"6.5\" y2=\"15.8\"> </line> <line x1=\"20\" y1=\"20\" x2=\"17.5\" y2=\"15.8\"> </line> <line x1=\"12\" y1=\"4\" x2=\"8.2\" y2=\"6.5\"> </line> <line x1=\"12\" y1=\"4\" x2=\"15.8\" y2=\"6.5\"> </line> <line x1=\"12\" y1=\"20\" x2=\"8.2\" y2=\"17.5\"> </line> <line x1=\"12\" y1=\"20\" x2=\"15.8\" y2=\"17.5\"> </line> <line x1=\"4\" y1=\"12\" x2=\"6.5\" y2=\"8.2\"> </line> <line x1=\"4\" y1=\"12\" x2=\"6.5\" y2=\"15.8\"> </line> <line x1=\"20\" y1=\"12\" x2=\"17.5\" y2=\"8.2\"> </line> <line x1=\"20\" y1=\"12\" x2=\"17.5\" y2=\"15.8\"> </line> </g> </svg>"
  },
  {
    "name": "Marquise",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M12 2.2C16.2 6.8 17.6 10 17.6 12s-1.4 5.2-5.6 9.8C7.8 17.2 6.4 14 6.4 12s1.4-5.2 5.6-9.8z\"> </path> <g stroke-width=\"0.45\"> <polygon points=\"12,5.6 14.1,8.5 14.9,12 14.1,15.5 12,18.4 9.9,15.5 9.1,12 9.9,8.5\"> </polygon> <line x1=\"12\" y1=\"2.2\" x2=\"9.9\" y2=\"8.5\"> </line> <line x1=\"12\" y1=\"2.2\" x2=\"14.1\" y2=\"8.5\"> </line> <line x1=\"12\" y1=\"21.8\" x2=\"9.9\" y2=\"15.5\"> </line> <line x1=\"12\" y1=\"21.8\" x2=\"14.1\" y2=\"15.5\"> </line> <line x1=\"9.8\" y1=\"4.6\" x2=\"12\" y2=\"5.6\"> </line> <line x1=\"14.2\" y1=\"4.6\" x2=\"12\" y2=\"5.6\"> </line> <line x1=\"7.8\" y1=\"7.6\" x2=\"12\" y2=\"5.6\"> </line> <line x1=\"16.2\" y1=\"7.6\" x2=\"12\" y2=\"5.6\"> </line> <line x1=\"7.8\" y1=\"7.6\" x2=\"9.1\" y2=\"12\"> </line> <line x1=\"16.2\" y1=\"7.6\" x2=\"14.9\" y2=\"12\"> </line> <line x1=\"6.4\" y1=\"12\" x2=\"9.9\" y2=\"8.5\"> </line> <line x1=\"17.6\" y1=\"12\" x2=\"14.1\" y2=\"8.5\"> </line> <line x1=\"6.4\" y1=\"12\" x2=\"9.9\" y2=\"15.5\"> </line> <line x1=\"17.6\" y1=\"12\" x2=\"14.1\" y2=\"15.5\"> </line> <line x1=\"7.8\" y1=\"16.4\" x2=\"9.1\" y2=\"12\"> </line> <line x1=\"16.2\" y1=\"16.4\" x2=\"14.9\" y2=\"12\"> </line> <line x1=\"7.8\" y1=\"16.4\" x2=\"12\" y2=\"18.4\"> </line> <line x1=\"16.2\" y1=\"16.4\" x2=\"12\" y2=\"18.4\"> </line> <line x1=\"9.8\" y1=\"19.4\" x2=\"12\" y2=\"18.4\"> </line> <line x1=\"14.2\" y1=\"19.4\" x2=\"12\" y2=\"18.4\"> </line> </g> </svg>"
  },
  {
    "name": "Asscher",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7.5,3.5 16.5,3.5 20.5,7.5 20.5,16.5 16.5,20.5 7.5,20.5 3.5,16.5 3.5,7.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.2,4.7 15.8,4.7 19.3,8.2 19.3,15.8 15.8,19.3 8.2,19.3 4.7,15.8 4.7,8.2\"> </polygon> <polygon points=\"8.9,5.9 15.1,5.9 18.1,8.9 18.1,15.1 15.1,18.1 8.9,18.1 5.9,15.1 5.9,8.9\"> </polygon> <polygon points=\"9.6,7.1 14.4,7.1 16.9,9.6 16.9,14.4 14.4,16.9 9.6,16.9 7.1,14.4 7.1,9.6\"> </polygon> <line x1=\"7.5\" y1=\"3.5\" x2=\"9.6\" y2=\"7.1\"> </line> <line x1=\"16.5\" y1=\"3.5\" x2=\"14.4\" y2=\"7.1\"> </line> <line x1=\"3.5\" y1=\"7.5\" x2=\"7.1\" y2=\"9.6\"> </line> <line x1=\"20.5\" y1=\"7.5\" x2=\"16.9\" y2=\"9.6\"> </line> <line x1=\"3.5\" y1=\"16.5\" x2=\"7.1\" y2=\"14.4\"> </line> <line x1=\"20.5\" y1=\"16.5\" x2=\"16.9\" y2=\"14.4\"> </line> <line x1=\"7.5\" y1=\"20.5\" x2=\"9.6\" y2=\"16.9\"> </line> <line x1=\"16.5\" y1=\"20.5\" x2=\"14.4\" y2=\"16.9\"> </line> </g> </svg>"
  },
  {
    "name": "Sq. Emer.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7.5,3.5 16.5,3.5 20.5,7.5 20.5,16.5 16.5,20.5 7.5,20.5 3.5,16.5 3.5,7.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.5,5.3 15.5,5.3 18.7,8.5 18.7,15.5 15.5,18.7 8.5,18.7 5.3,15.5 5.3,8.5\"> </polygon> <polygon points=\"9.5,7.1 14.5,7.1 16.9,9.5 16.9,14.5 14.5,16.9 9.5,16.9 7.1,14.5 7.1,9.5\"> </polygon> <line x1=\"7.5\" y1=\"3.5\" x2=\"9.5\" y2=\"7.1\"> </line> <line x1=\"16.5\" y1=\"3.5\" x2=\"14.5\" y2=\"7.1\"> </line> <line x1=\"3.5\" y1=\"7.5\" x2=\"7.1\" y2=\"9.5\"> </line> <line x1=\"20.5\" y1=\"7.5\" x2=\"16.9\" y2=\"9.5\"> </line> <line x1=\"3.5\" y1=\"16.5\" x2=\"7.1\" y2=\"14.5\"> </line> <line x1=\"20.5\" y1=\"16.5\" x2=\"16.9\" y2=\"14.5\"> </line> <line x1=\"7.5\" y1=\"20.5\" x2=\"9.5\" y2=\"16.9\"> </line> <line x1=\"16.5\" y1=\"20.5\" x2=\"14.5\" y2=\"16.9\"> </line> </g> </svg>"
  },
  {
    "name": "Radiant",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7,3 17,3 19.5,5.5 19.5,18.5 17,21 7,21 4.5,18.5 4.5,5.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.2,6.5 15.8,6.5 17,8 17,16 15.8,17.5 8.2,17.5 7,16 7,8\"> </polygon> <line x1=\"7\" y1=\"3\" x2=\"8.2\" y2=\"6.5\"> </line> <line x1=\"17\" y1=\"3\" x2=\"15.8\" y2=\"6.5\"> </line> <line x1=\"4.5\" y1=\"5.5\" x2=\"7\" y2=\"8\"> </line> <line x1=\"19.5\" y1=\"5.5\" x2=\"17\" y2=\"8\"> </line> <line x1=\"4.5\" y1=\"18.5\" x2=\"7\" y2=\"16\"> </line> <line x1=\"19.5\" y1=\"18.5\" x2=\"17\" y2=\"16\"> </line> <line x1=\"7\" y1=\"21\" x2=\"8.2\" y2=\"17.5\"> </line> <line x1=\"17\" y1=\"21\" x2=\"15.8\" y2=\"17.5\"> </line> <line x1=\"12\" y1=\"3\" x2=\"8.2\" y2=\"6.5\"> </line> <line x1=\"12\" y1=\"3\" x2=\"15.8\" y2=\"6.5\"> </line> <line x1=\"12\" y1=\"21\" x2=\"8.2\" y2=\"17.5\"> </line> <line x1=\"12\" y1=\"21\" x2=\"15.8\" y2=\"17.5\"> </line> <line x1=\"4.5\" y1=\"12\" x2=\"7\" y2=\"8\"> </line> <line x1=\"4.5\" y1=\"12\" x2=\"7\" y2=\"16\"> </line> <line x1=\"19.5\" y1=\"12\" x2=\"17\" y2=\"8\"> </line> <line x1=\"19.5\" y1=\"12\" x2=\"17\" y2=\"16\"> </line> </g> </svg>"
  },
  {
    "name": "Sq. Rad.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7,3.8 17,3.8 20.2,7 20.2,17 17,20.2 7,20.2 3.8,17 3.8,7\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.5,7 15.5,7 17,8.5 17,15.5 15.5,17 8.5,17 7,15.5 7,8.5\"> </polygon> <line x1=\"7\" y1=\"3.8\" x2=\"8.5\" y2=\"7\"> </line> <line x1=\"17\" y1=\"3.8\" x2=\"15.5\" y2=\"7\"> </line> <line x1=\"3.8\" y1=\"7\" x2=\"7\" y2=\"8.5\"> </line> <line x1=\"20.2\" y1=\"7\" x2=\"17\" y2=\"8.5\"> </line> <line x1=\"3.8\" y1=\"17\" x2=\"7\" y2=\"15.5\"> </line> <line x1=\"20.2\" y1=\"17\" x2=\"17\" y2=\"15.5\"> </line> <line x1=\"7\" y1=\"20.2\" x2=\"8.5\" y2=\"17\"> </line> <line x1=\"17\" y1=\"20.2\" x2=\"15.5\" y2=\"17\"> </line> <line x1=\"12\" y1=\"3.8\" x2=\"8.5\" y2=\"7\"> </line> <line x1=\"12\" y1=\"3.8\" x2=\"15.5\" y2=\"7\"> </line> <line x1=\"12\" y1=\"20.2\" x2=\"8.5\" y2=\"17\"> </line> <line x1=\"12\" y1=\"20.2\" x2=\"15.5\" y2=\"17\"> </line> <line x1=\"3.8\" y1=\"12\" x2=\"7\" y2=\"8.5\"> </line> <line x1=\"3.8\" y1=\"12\" x2=\"7\" y2=\"15.5\"> </line> <line x1=\"20.2\" y1=\"12\" x2=\"17\" y2=\"8.5\"> </line> <line x1=\"20.2\" y1=\"12\" x2=\"17\" y2=\"15.5\"> </line> </g> </svg>"
  },
  {
    "name": "Cus. Mod.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M6.2 4.2 Q12 2.2 17.8 4.2 Q20.5 12 17.8 19.8 Q12 21.8 6.2 19.8 Q3.5 12 6.2 4.2 Z\"> </path> <g stroke-width=\"0.45\"> <polygon points=\"12,6.5 15.5,8.5 16.8,12 15.5,15.5 12,17.5 8.5,15.5 7.2,12 8.5,8.5\"> </polygon> <line x1=\"6.2\" y1=\"4.2\" x2=\"8.5\" y2=\"8.5\"> </line> <line x1=\"17.8\" y1=\"4.2\" x2=\"15.5\" y2=\"8.5\"> </line> <line x1=\"6.2\" y1=\"19.8\" x2=\"8.5\" y2=\"15.5\"> </line> <line x1=\"17.8\" y1=\"19.8\" x2=\"15.5\" y2=\"15.5\"> </line> <line x1=\"12\" y1=\"3.2\" x2=\"12\" y2=\"6.5\"> </line> <line x1=\"12\" y1=\"17.5\" x2=\"12\" y2=\"20.8\"> </line> <line x1=\"4.8\" y1=\"12\" x2=\"7.2\" y2=\"12\"> </line> <line x1=\"16.8\" y1=\"12\" x2=\"19.2\" y2=\"12\"> </line> <line x1=\"12\" y1=\"3.2\" x2=\"8.5\" y2=\"8.5\"> </line> <line x1=\"12\" y1=\"3.2\" x2=\"15.5\" y2=\"8.5\"> </line> <line x1=\"12\" y1=\"20.8\" x2=\"8.5\" y2=\"15.5\"> </line> <line x1=\"12\" y1=\"20.8\" x2=\"15.5\" y2=\"15.5\"> </line> <line x1=\"4.8\" y1=\"12\" x2=\"8.5\" y2=\"8.5\"> </line> <line x1=\"4.8\" y1=\"12\" x2=\"8.5\" y2=\"15.5\"> </line> <line x1=\"19.2\" y1=\"12\" x2=\"15.5\" y2=\"8.5\"> </line> <line x1=\"19.2\" y1=\"12\" x2=\"15.5\" y2=\"15.5\"> </line> </g> </svg>"
  },
  {
    "name": "Cus. Bril.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M5.2 5.2 Q12 2.8 18.8 5.2 Q21.2 12 18.8 18.8 Q12 21.2 5.2 18.8 Q2.8 12 5.2 5.2 Z\"> </path> <g stroke-width=\"0.45\"> <polygon points=\"12,7 15.5,8.5 17,12 15.5,15.5 12,17 8.5,15.5 7,12 8.5,8.5\"> </polygon> <polygon points=\"12,4 14.5,6.2 18.8,5.2 17.8,9.5 20,12 17.8,14.5 18.8,18.8 14.5,17.8 12,20 9.5,17.8 5.2,18.8 6.2,14.5 4,12 6.2,9.5 5.2,5.2 9.5,6.2\"> </polygon> <line x1=\"9.5\" y1=\"6.2\" x2=\"12\" y2=\"7\"> </line> <line x1=\"14.5\" y1=\"6.2\" x2=\"12\" y2=\"7\"> </line> <line x1=\"14.5\" y1=\"6.2\" x2=\"15.5\" y2=\"8.5\"> </line> <line x1=\"17.8\" y1=\"9.5\" x2=\"15.5\" y2=\"8.5\"> </line> <line x1=\"17.8\" y1=\"9.5\" x2=\"17\" y2=\"12\"> </line> <line x1=\"17.8\" y1=\"14.5\" x2=\"17\" y2=\"12\"> </line> <line x1=\"17.8\" y1=\"14.5\" x2=\"15.5\" y2=\"15.5\"> </line> <line x1=\"14.5\" y1=\"17.8\" x2=\"15.5\" y2=\"15.5\"> </line> <line x1=\"14.5\" y1=\"17.8\" x2=\"12\" y2=\"17\"> </line> <line x1=\"9.5\" y1=\"17.8\" x2=\"12\" y2=\"17\"> </line> <line x1=\"9.5\" y1=\"17.8\" x2=\"8.5\" y2=\"15.5\"> </line> <line x1=\"6.2\" y1=\"14.5\" x2=\"8.5\" y2=\"15.5\"> </line> <line x1=\"6.2\" y1=\"14.5\" x2=\"7\" y2=\"12\"> </line> <line x1=\"6.2\" y1=\"9.5\" x2=\"7\" y2=\"12\"> </line> <line x1=\"6.2\" y1=\"9.5\" x2=\"8.5\" y2=\"8.5\"> </line> <line x1=\"9.5\" y1=\"6.2\" x2=\"8.5\" y2=\"8.5\"> </line> </g> </svg>"
  },
  {
    "name": "Eur. Cut.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <circle cx=\"12\" cy=\"12\" r=\"9.4\"> </circle> <g stroke-width=\"0.45\"> <polygon points=\"12,8 14.8,9.2 16,12 14.8,14.8 12,16 9.2,14.8 8,12 9.2,9.2\"> </polygon> <circle cx=\"12\" cy=\"12\" r=\"1.1\"> </circle> <polygon points=\"12,2.6 14.6,6 18.6,5.4 18,9.4 21.4,12 18,14.6 18.6,18.6 14.6,18 12,21.4 9.4,18 5.4,18.6 6,14.6 2.6,12 6,9.4 5.4,5.4 9.4,6\"> </polygon> <line x1=\"9.4\" y1=\"6\" x2=\"12\" y2=\"8\"> </line> <line x1=\"14.6\" y1=\"6\" x2=\"12\" y2=\"8\"> </line> <line x1=\"18\" y1=\"9.4\" x2=\"16\" y2=\"12\"> </line> <line x1=\"18\" y1=\"14.6\" x2=\"16\" y2=\"12\"> </line> <line x1=\"14.6\" y1=\"18\" x2=\"12\" y2=\"16\"> </line> <line x1=\"9.4\" y1=\"18\" x2=\"12\" y2=\"16\"> </line> <line x1=\"6\" y1=\"14.6\" x2=\"8\" y2=\"12\"> </line> <line x1=\"6\" y1=\"9.4\" x2=\"8\" y2=\"12\"> </line> </g> </svg>"
  },
  {
    "name": "Old Min.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M5.2 5.2 Q12 2.8 18.8 5.2 Q21.2 12 18.8 18.8 Q12 21.2 5.2 18.8 Q2.8 12 5.2 5.2 Z\"> </path> <g stroke-width=\"0.45\"> <polygon points=\"12,7.8 15,9 16.2,12 15,15 12,16.2 9,15 7.8,12 9,9\"> </polygon> <circle cx=\"12\" cy=\"12\" r=\"1.2\"> </circle> <line x1=\"5.2\" y1=\"5.2\" x2=\"9\" y2=\"9\"> </line> <line x1=\"18.8\" y1=\"5.2\" x2=\"15\" y2=\"9\"> </line> <line x1=\"5.2\" y1=\"18.8\" x2=\"9\" y2=\"15\"> </line> <line x1=\"18.8\" y1=\"18.8\" x2=\"15\" y2=\"15\"> </line> <line x1=\"12\" y1=\"4\" x2=\"12\" y2=\"7.8\"> </line> <line x1=\"12\" y1=\"16.2\" x2=\"12\" y2=\"20\"> </line> <line x1=\"4\" y1=\"12\" x2=\"7.8\" y2=\"12\"> </line> <line x1=\"16.2\" y1=\"12\" x2=\"20\" y2=\"12\"> </line> </g> </svg>"
  },
  {
    "name": "Baguette",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <rect x=\"6.5\" y=\"3\" width=\"11\" height=\"18\"> </rect> <g stroke-width=\"0.45\"> <rect x=\"9\" y=\"5.5\" width=\"6\" height=\"13\"> </rect> <line x1=\"6.5\" y1=\"3\" x2=\"9\" y2=\"5.5\"> </line> <line x1=\"17.5\" y1=\"3\" x2=\"15\" y2=\"5.5\"> </line> <line x1=\"6.5\" y1=\"21\" x2=\"9\" y2=\"18.5\"> </line> <line x1=\"17.5\" y1=\"21\" x2=\"15\" y2=\"18.5\"> </line> </g> </svg>"
  },
  {
    "name": "Briolette",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M12 2.5C12 2.5 17.5 11 17.5 15.5a5.5 5.5 0 0 1-11 0C6.5 11 12 2.5 12 2.5z\"> </path> <g stroke-width=\"0.45\"> <line x1=\"12\" y1=\"2.5\" x2=\"12\" y2=\"21\"> </line> <line x1=\"12\" y1=\"2.5\" x2=\"9\" y2=\"19.5\"> </line> <line x1=\"12\" y1=\"2.5\" x2=\"15\" y2=\"19.5\"> </line> <line x1=\"7.5\" y1=\"13\" x2=\"16.5\" y2=\"13\"> </line> <line x1=\"6.8\" y1=\"16.5\" x2=\"17.2\" y2=\"16.5\"> </line> <line x1=\"9\" y1=\"13\" x2=\"12\" y2=\"16.5\"> </line> <line x1=\"15\" y1=\"13\" x2=\"12\" y2=\"16.5\"> </line> <line x1=\"9\" y1=\"19.5\" x2=\"12\" y2=\"16.5\"> </line> <line x1=\"15\" y1=\"19.5\" x2=\"12\" y2=\"16.5\"> </line> </g> </svg>"
  },
  {
    "name": "Bullets",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7.5,3 16.5,3 16.5,16.5 12,21 7.5,16.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"9.5,5.5 14.5,5.5 14.5,15.5 12,18.2 9.5,15.5\"> </polygon> <line x1=\"7.5\" y1=\"3\" x2=\"9.5\" y2=\"5.5\"> </line> <line x1=\"16.5\" y1=\"3\" x2=\"14.5\" y2=\"5.5\"> </line> <line x1=\"7.5\" y1=\"16.5\" x2=\"9.5\" y2=\"15.5\"> </line> <line x1=\"16.5\" y1=\"16.5\" x2=\"14.5\" y2=\"15.5\"> </line> <line x1=\"12\" y1=\"18.2\" x2=\"12\" y2=\"21\"> </line> </g> </svg>"
  },
  {
    "name": "Calf",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"6.5,4 17.5,4 19.5,9 12,20.5 4.5,9\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.5,6.8 15.5,6.8 16.8,9.5 12,17 7.2,9.5\"> </polygon> <line x1=\"6.5\" y1=\"4\" x2=\"8.5\" y2=\"6.8\"> </line> <line x1=\"17.5\" y1=\"4\" x2=\"15.5\" y2=\"6.8\"> </line> <line x1=\"4.5\" y1=\"9\" x2=\"7.2\" y2=\"9.5\"> </line> <line x1=\"19.5\" y1=\"9\" x2=\"16.8\" y2=\"9.5\"> </line> <line x1=\"12\" y1=\"17\" x2=\"12\" y2=\"20.5\"> </line> </g> </svg>"
  },
  {
    "name": "Flanders",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"8,3.5 16,3.5 20.5,8 20.5,16 16,20.5 8,20.5 3.5,16 3.5,8\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"12,6.5 17.5,12 12,17.5 6.5,12\"> </polygon> <line x1=\"8\" y1=\"3.5\" x2=\"12\" y2=\"6.5\"> </line> <line x1=\"16\" y1=\"3.5\" x2=\"12\" y2=\"6.5\"> </line> <line x1=\"20.5\" y1=\"8\" x2=\"17.5\" y2=\"12\"> </line> <line x1=\"20.5\" y1=\"16\" x2=\"17.5\" y2=\"12\"> </line> <line x1=\"16\" y1=\"20.5\" x2=\"12\" y2=\"17.5\"> </line> <line x1=\"8\" y1=\"20.5\" x2=\"12\" y2=\"17.5\"> </line> <line x1=\"3.5\" y1=\"16\" x2=\"6.5\" y2=\"12\"> </line> <line x1=\"3.5\" y1=\"8\" x2=\"6.5\" y2=\"12\"> </line> <line x1=\"8\" y1=\"3.5\" x2=\"6.5\" y2=\"12\"> </line> <line x1=\"16\" y1=\"3.5\" x2=\"17.5\" y2=\"12\"> </line> <line x1=\"8\" y1=\"20.5\" x2=\"6.5\" y2=\"12\"> </line> <line x1=\"16\" y1=\"20.5\" x2=\"17.5\" y2=\"12\"> </line> </g> </svg>"
  },
  {
    "name": "Half Moon",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M15 3.2A8.8 8.8 0 0 0 15 20.8Z\"> </path> <g stroke-width=\"0.45\"> <path d=\"M13 6.2A5.8 5.8 0 0 0 13 17.8Z\"> </path> <line x1=\"15\" y1=\"3.2\" x2=\"13\" y2=\"6.2\"> </line> <line x1=\"15\" y1=\"20.8\" x2=\"13\" y2=\"17.8\"> </line> <line x1=\"6.2\" y1=\"12\" x2=\"13\" y2=\"12\"> </line> <line x1=\"7.8\" y1=\"7.8\" x2=\"13\" y2=\"10\"> </line> <line x1=\"7.8\" y1=\"16.2\" x2=\"13\" y2=\"14\"> </line> </g> </svg>"
  },
  {
    "name": "Hexagonal",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7.5,4 16.5,4 21,12 16.5,20 7.5,20 3,12\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"9,6.8 15,6.8 18,12 15,17.2 9,17.2 6,12\"> </polygon> <line x1=\"7.5\" y1=\"4\" x2=\"9\" y2=\"6.8\"> </line> <line x1=\"16.5\" y1=\"4\" x2=\"15\" y2=\"6.8\"> </line> <line x1=\"3\" y1=\"12\" x2=\"6\" y2=\"12\"> </line> <line x1=\"18\" y1=\"12\" x2=\"21\" y2=\"12\"> </line> <line x1=\"7.5\" y1=\"20\" x2=\"9\" y2=\"17.2\"> </line> <line x1=\"16.5\" y1=\"20\" x2=\"15\" y2=\"17.2\"> </line> </g> </svg>"
  },
  {
    "name": "Kite",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"12,2.5 19,9.5 12,21.5 5,9.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"12,6 15.8,9.8 12,17.5 8.2,9.8\"> </polygon> <line x1=\"12\" y1=\"2.5\" x2=\"12\" y2=\"6\"> </line> <line x1=\"12\" y1=\"17.5\" x2=\"12\" y2=\"21.5\"> </line> <line x1=\"5\" y1=\"9.5\" x2=\"8.2\" y2=\"9.8\"> </line> <line x1=\"19\" y1=\"9.5\" x2=\"15.8\" y2=\"9.8\"> </line> </g> </svg>"
  },
  {
    "name": "Lozenge",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"12,2.5 18,12 12,21.5 6,12\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"12,6.2 15.4,12 12,17.8 8.6,12\"> </polygon> <line x1=\"12\" y1=\"2.5\" x2=\"12\" y2=\"6.2\"> </line> <line x1=\"12\" y1=\"17.8\" x2=\"12\" y2=\"21.5\"> </line> <line x1=\"6\" y1=\"12\" x2=\"8.6\" y2=\"12\"> </line> <line x1=\"18\" y1=\"12\" x2=\"15.4\" y2=\"12\"> </line> </g> </svg>"
  },
  {
    "name": "Octagonal",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"8.2,2.8 15.8,2.8 21.2,8.2 21.2,15.8 15.8,21.2 8.2,21.2 2.8,15.8 2.8,8.2\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"9.2,5.2 14.8,5.2 18.8,9.2 18.8,14.8 14.8,18.8 9.2,18.8 5.2,14.8 5.2,9.2\"> </polygon> <polygon points=\"10.2,7.6 13.8,7.6 16.4,10.2 16.4,13.8 13.8,16.4 10.2,16.4 7.6,13.8 7.6,10.2\"> </polygon> <line x1=\"8.2\" y1=\"2.8\" x2=\"10.2\" y2=\"7.6\"> </line> <line x1=\"15.8\" y1=\"2.8\" x2=\"13.8\" y2=\"7.6\"> </line> <line x1=\"21.2\" y1=\"8.2\" x2=\"16.4\" y2=\"10.2\"> </line> <line x1=\"21.2\" y1=\"15.8\" x2=\"16.4\" y2=\"13.8\"> </line> <line x1=\"15.8\" y1=\"21.2\" x2=\"13.8\" y2=\"16.4\"> </line> <line x1=\"8.2\" y1=\"21.2\" x2=\"10.2\" y2=\"16.4\"> </line> <line x1=\"2.8\" y1=\"15.8\" x2=\"7.6\" y2=\"13.8\"> </line> <line x1=\"2.8\" y1=\"8.2\" x2=\"7.6\" y2=\"10.2\"> </line> </g> </svg>"
  },
  {
    "name": "Pentagonal",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"12,3 20.6,9.2 17.3,19.4 6.7,19.4 3.4,9.2\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"12,6.8 17,10.4 15.1,16.4 8.9,16.4 7,10.4\"> </polygon> <line x1=\"12\" y1=\"3\" x2=\"12\" y2=\"6.8\"> </line> <line x1=\"20.6\" y1=\"9.2\" x2=\"17\" y2=\"10.4\"> </line> <line x1=\"17.3\" y1=\"19.4\" x2=\"15.1\" y2=\"16.4\"> </line> <line x1=\"6.7\" y1=\"19.4\" x2=\"8.9\" y2=\"16.4\"> </line> <line x1=\"3.4\" y1=\"9.2\" x2=\"7\" y2=\"10.4\"> </line> </g> </svg>"
  },
  {
    "name": "Rose",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <circle cx=\"12\" cy=\"12\" r=\"9.4\"> </circle> <g stroke-width=\"0.45\"> <polygon points=\"12,7.5 15.9,9.8 15.9,14.2 12,16.5 8.1,14.2 8.1,9.8\"> </polygon> <line x1=\"12\" y1=\"2.6\" x2=\"12\" y2=\"21.4\"> </line> <line x1=\"3.9\" y1=\"7.3\" x2=\"20.1\" y2=\"16.7\"> </line> <line x1=\"20.1\" y1=\"7.3\" x2=\"3.9\" y2=\"16.7\"> </line> <line x1=\"12\" y1=\"2.6\" x2=\"15.9\" y2=\"9.8\"> </line> <line x1=\"12\" y1=\"2.6\" x2=\"8.1\" y2=\"9.8\"> </line> <line x1=\"20.1\" y1=\"7.3\" x2=\"15.9\" y2=\"14.2\"> </line> <line x1=\"3.9\" y1=\"7.3\" x2=\"8.1\" y2=\"14.2\"> </line> <line x1=\"20.1\" y1=\"16.7\" x2=\"12\" y2=\"16.5\"> </line> <line x1=\"3.9\" y1=\"16.7\" x2=\"12\" y2=\"16.5\"> </line> </g> </svg>"
  },
  {
    "name": "Shield",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"6.5,4 17.5,4 19.8,8.5 12,20.5 4.2,8.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.2,6.8 15.8,6.8 17,9.2 12,17 7,9.2\"> </polygon> <line x1=\"6.5\" y1=\"4\" x2=\"8.2\" y2=\"6.8\"> </line> <line x1=\"17.5\" y1=\"4\" x2=\"15.8\" y2=\"6.8\"> </line> <line x1=\"4.2\" y1=\"8.5\" x2=\"7\" y2=\"9.2\"> </line> <line x1=\"19.8\" y1=\"8.5\" x2=\"17\" y2=\"9.2\"> </line> <line x1=\"12\" y1=\"17\" x2=\"12\" y2=\"20.5\"> </line> </g> </svg>"
  },
  {
    "name": "Square",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"> </rect> <g stroke-width=\"0.45\"> <rect x=\"7\" y=\"7\" width=\"10\" height=\"10\" rx=\"1\"> </rect> <line x1=\"4.5\" y1=\"4.5\" x2=\"7.2\" y2=\"7.2\"> </line> <line x1=\"19.5\" y1=\"4.5\" x2=\"16.8\" y2=\"7.2\"> </line> <line x1=\"4.5\" y1=\"19.5\" x2=\"7.2\" y2=\"16.8\"> </line> <line x1=\"19.5\" y1=\"19.5\" x2=\"16.8\" y2=\"16.8\"> </line> </g> </svg>"
  },
  {
    "name": "Star",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"8.5,3 15.5,3 21,8.5 21,15.5 15.5,21 8.5,21 3,15.5 3,8.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"12,5.5 13.8,9.8 18.5,9.5 15,12.5 16.8,17 12,14.5 7.2,17 9,12.5 5.5,9.5 10.2,9.8\"> </polygon> <line x1=\"12\" y1=\"5.5\" x2=\"12\" y2=\"14.5\"> </line> <line x1=\"5.5\" y1=\"9.5\" x2=\"15\" y2=\"12.5\"> </line> <line x1=\"18.5\" y1=\"9.5\" x2=\"9\" y2=\"12.5\"> </line> </g> </svg>"
  },
  {
    "name": "Tap. Bag.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"6.5,3 17.5,3 15,21 9,21\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.5,5.5 15.5,5.5 13.8,18.5 10.2,18.5\"> </polygon> <line x1=\"6.5\" y1=\"3\" x2=\"8.5\" y2=\"5.5\"> </line> <line x1=\"17.5\" y1=\"3\" x2=\"15.5\" y2=\"5.5\"> </line> <line x1=\"9\" y1=\"21\" x2=\"10.2\" y2=\"18.5\"> </line> <line x1=\"15\" y1=\"21\" x2=\"13.8\" y2=\"18.5\"> </line> </g> </svg>"
  },
  {
    "name": "Tap. Bul.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"6,3.5 18,3.5 15.5,19 12,21 8.5,19\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"8.2,6 15.8,6 13.8,17.5 10.2,17.5\"> </polygon> <line x1=\"6\" y1=\"3.5\" x2=\"8.2\" y2=\"6\"> </line> <line x1=\"18\" y1=\"3.5\" x2=\"15.8\" y2=\"6\"> </line> <line x1=\"8.5\" y1=\"19\" x2=\"10.2\" y2=\"17.5\"> </line> <line x1=\"15.5\" y1=\"19\" x2=\"13.8\" y2=\"17.5\"> </line> </g> </svg>"
  },
  {
    "name": "Trapezoid",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"7,3 17,6.5 17,17.5 7,21\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"9.2,6 14.8,8 14.8,16 9.2,18\"> </polygon> <line x1=\"7\" y1=\"3\" x2=\"9.2\" y2=\"6\"> </line> <line x1=\"17\" y1=\"6.5\" x2=\"14.8\" y2=\"8\"> </line> <line x1=\"17\" y1=\"17.5\" x2=\"14.8\" y2=\"16\"> </line> <line x1=\"7\" y1=\"21\" x2=\"9.2\" y2=\"18\"> </line> </g> </svg>"
  },
  {
    "name": "Triangular",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"3,4.5 21,4.5 12,20.5\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"5.5,6 18.5,6 12,17.5\"> </polygon> <polygon points=\"8,7.5 16,7.5 12,14.5\"> </polygon> <line x1=\"3\" y1=\"4.5\" x2=\"8\" y2=\"7.5\"> </line> <line x1=\"21\" y1=\"4.5\" x2=\"16\" y2=\"7.5\"> </line> <line x1=\"12\" y1=\"20.5\" x2=\"12\" y2=\"14.5\"> </line> </g> </svg>"
  },
  {
    "name": "Trilliant",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <path d=\"M12 3.5c4 4.5 7 9.5 9 15.2-5.8 1.5-12.2 1.5-18 0 2-5.7 5-10.7 9-15.2z\"> </path> <g stroke-width=\"0.45\"> <path d=\"M3 18.7 Q11 10 12 3.5\"> </path> <path d=\"M21 18.7 Q13 10 12 3.5\"> </path> <path d=\"M3 18.7 Q12 15 21 18.7\"> </path> </g> </svg>"
  },
  {
    "name": "Other",
    "isExtra": true,
    "svg": ""
  },
  {
    "name": "Circular",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <circle cx=\"12\" cy=\"12\" r=\"9.4\"> </circle> <g stroke-width=\"0.45\"> <polygon points=\"12,7 17,12 12,17 7,12\"> </polygon> <line x1=\"12\" y1=\"2.6\" x2=\"12\" y2=\"7\"> </line> <line x1=\"12\" y1=\"17\" x2=\"12\" y2=\"21.4\"> </line> <line x1=\"2.6\" y1=\"12\" x2=\"7\" y2=\"12\"> </line> <line x1=\"17\" y1=\"12\" x2=\"21.4\" y2=\"12\"> </line> <line x1=\"5.4\" y1=\"5.4\" x2=\"9.5\" y2=\"9.5\"> </line> <line x1=\"18.6\" y1=\"5.4\" x2=\"14.5\" y2=\"9.5\"> </line> <line x1=\"5.4\" y1=\"18.6\" x2=\"9.5\" y2=\"14.5\"> </line> <line x1=\"18.6\" y1=\"18.6\" x2=\"14.5\" y2=\"14.5\"> </line> </g> </svg>"
  },
  {
    "name": "Cir. Bril.",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <circle cx=\"12\" cy=\"12\" r=\"9.4\"> </circle> <g stroke-width=\"0.45\"> <polygon points=\"12,6.8 17.2,12 12,17.2 6.8,12\"> </polygon> <line x1=\"12\" y1=\"2.6\" x2=\"12\" y2=\"6.8\"> </line> <line x1=\"12\" y1=\"17.2\" x2=\"12\" y2=\"21.4\"> </line> <line x1=\"2.6\" y1=\"12\" x2=\"6.8\" y2=\"12\"> </line> <line x1=\"17.2\" y1=\"12\" x2=\"21.4\" y2=\"12\"> </line> <line x1=\"5.4\" y1=\"5.4\" x2=\"9.4\" y2=\"9.4\"> </line> <line x1=\"18.6\" y1=\"5.4\" x2=\"14.6\" y2=\"9.4\"> </line> <line x1=\"5.4\" y1=\"18.6\" x2=\"9.4\" y2=\"14.6\"> </line> <line x1=\"18.6\" y1=\"18.6\" x2=\"14.6\" y2=\"14.6\"> </line> </g> </svg>"
  },
  {
    "name": "Epaulette",
    "isExtra": true,
    "svg": "<svg class=\"w-12 h-12 shrink-0 text-light-on-surface-variant opacity-75\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"0.7\" stroke-linejoin=\"round\" aria-hidden=\"true\"> <polygon points=\"4.5,3 19.5,3 19.5,15 12,21 4.5,15\"> </polygon> <g stroke-width=\"0.45\"> <polygon points=\"7,5.5 17,5.5 17,14 12,18 7,14\"> </polygon> <line x1=\"4.5\" y1=\"3\" x2=\"7\" y2=\"5.5\"> </line> <line x1=\"19.5\" y1=\"3\" x2=\"17\" y2=\"5.5\"> </line> <line x1=\"4.5\" y1=\"15\" x2=\"7\" y2=\"14\"> </line> <line x1=\"19.5\" y1=\"15\" x2=\"17\" y2=\"14\"> </line> <line x1=\"12\" y1=\"18\" x2=\"12\" y2=\"21\"> </line> </g> </svg>"
  }
];
