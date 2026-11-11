import { P5CanvasInstance } from '../../components/P5Sketch';
import { ParameterValues } from '../../components/Parameter';
import { seedRandomnessModules } from '../utils/seedRandomnessModules';
import { drawBackground } from './drawBackground';
import { drawFlowers } from './drawFlowers';
import { drawWall } from './drawWall';
import { parameters } from './parameters';

export const setup = (p5: P5CanvasInstance, paramValues: ParameterValues<typeof parameters>) => {
    return () => {
        const size = 2048;
        p5.createCanvas(size, size);
        seedRandomnessModules(p5, paramValues['Random Seed']);

        drawBackground(p5, paramValues, size);
        drawWall(p5, paramValues, size);
        drawFlowers(p5, paramValues, size);
    };
};
