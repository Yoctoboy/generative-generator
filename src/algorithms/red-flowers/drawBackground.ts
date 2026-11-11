import { P5CanvasInstance } from '@p5-wrapper/react';
import { ParameterValues } from '../../components/Parameter';
import { randomInterval } from '../utils/mathFunctions';
import { parameters } from './parameters';

const LINES_AMOUNT = 300000;

export const drawBackground = (p5: P5CanvasInstance, paramValues: ParameterValues<typeof parameters>, size: number) => {
    p5.background(p5.color(randomInterval(210, 255), randomInterval(210, 255), randomInterval(180, 225)));
    for (let i = 0; i < LINES_AMOUNT; i++) {
        const x1 = Math.random() * size;
        const y1 = Math.random() * size;
        const theta = Math.random() * 2 * Math.PI;
        const segmentLength = Math.random() * 10 + 2;
        const x2 = Math.cos(theta) * segmentLength + x1;
        const y2 = Math.sin(theta) * segmentLength + y1;
        p5.stroke(5 + Math.random() * 7, 5 + Math.random() * 7, 5 + Math.random() * 7, 5 + Math.random() * 7);
        p5.line(x1, y1, x2, y2);
    }
};
