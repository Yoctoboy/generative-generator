import type P5 from 'p5';
import { P5CanvasInstance } from '../../components/P5Sketch';
import { Parameter, ParameterType, ParameterValues, randomSeedParameter } from '../../components/Parameter';
import { createSeededRandom } from '../utils/seededRandom';

const parameters = [
    randomSeedParameter,
    {
        name: 'Sources',
        minValue: 1,
        maxValue: 10,
        initialValue: 3,
        step: 1,
        type: ParameterType.SLIDER,
    },
    {
        name: 'Deformation steps',
        minValue: 0,
        maxValue: 20,
        initialValue: 7,
        step: 1,
        type: ParameterType.SLIDER,
    },
    {
        name: 'Layers per source',
        minValue: 1,
        maxValue: 200,
        initialValue: 80,
        step: 1,
        type: ParameterType.SLIDER,
    },
    {
        name: 'Randomization Amount',
        minValue: 1,
        maxValue: 1000,
        initialValue: 10,
        step: 1,
        type: ParameterType.SLIDER,
    },
] as const satisfies Parameter[];

/**
 * Draws onto `target` (a graphics buffer or the main canvas). `p5` must be the sketch instance itself,
 * since p5 v2 graphics buffers don't expose constants (nor random/noise functions).
 */
export const drawPetals = (
    p5: P5CanvasInstance,
    target: P5CanvasInstance | P5.Graphics,
    paramValues: ParameterValues<typeof parameters>,
) => {
    const random = createSeededRandom(paramValues['Random Seed']);
    const randomInterval = (min: number, max: number) => {
        return random() * (max - min) + min;
    };

    class Coords {
        x: number;
        y: number;

        constructor(x: number, y: number) {
            this.x = x;
            this.y = y;
        }

        randomize(amount: number) {
            return new Coords(this.x + random() * amount - amount / 2, this.y + random() * amount - amount / 2);
        }

        average(c: Coords) {
            return new Coords((this.x + c.x) / 2, (this.y + c.y) / 2);
        }
    }

    const size = 2048;
    // p5.createCanvas(size, size);
    target.background(0);
    target.noStroke();
    for (let sourceIndex = 0; sourceIndex < paramValues['Sources']; sourceIndex++) {
        // define the coordinates of a square placed somewhat randomly on the canvas
        const squareSize = randomInterval(size / 4, size / 2);
        const topLeft = new Coords(randomInterval(0, size - squareSize), randomInterval(0, size - squareSize));
        const initialCoords: Coords[] = [
            topLeft,
            new Coords(topLeft.x + squareSize, topLeft.y),
            new Coords(topLeft.x + squareSize, topLeft.y + squareSize),
            new Coords(topLeft.x, topLeft.y + squareSize),
        ];
        target.fill(
            randomInterval(0, 256),
            randomInterval(0, 256),
            randomInterval(0, 256),
            255 / paramValues['Layers per source'],
        );
        for (let layer = 0; layer < paramValues['Layers per source']; layer++) {
            let coords = [...initialCoords];
            for (let s = 0; s < paramValues['Deformation steps']; s++) {
                const newCoords = [];
                for (let i = 0; i < 4 * Math.pow(2, s); i++) {
                    const avg = coords[i].average(coords[(i + 1) % coords.length]);
                    newCoords.push(avg.randomize(paramValues['Randomization Amount'] / Math.pow(2, s)));
                    newCoords.push(
                        coords[(i + 1) % coords.length].randomize(paramValues['Randomization Amount'] / Math.pow(2, s)),
                    );
                }
                coords = newCoords;
            }
            target.beginShape();
            for (const coord of coords) {
                target.vertex(coord.x, coord.y);
            }
            target.endShape(p5.CLOSE);
        }
    }
};
