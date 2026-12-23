import type P5 from 'p5';
import { P5CanvasInstance } from '../../components/P5Sketch';
import { Parameter, ParameterType, ParameterValues, randomSeedParameter } from '../../components/Parameter';
import { seedRandomnessModules } from '../utils/seedRandomnessModules';
import { createSeededRandom } from '../utils/seededRandom';

export const parameters = [
    randomSeedParameter,
    {
        name: 'Branch split probability',
        minValue: 0,
        maxValue: 0.05,
        initialValue: 0.003,
        step: 0.001,
        type: ParameterType.SLIDER,
    },
] as const satisfies Parameter[];

export const setup = (p5: P5CanvasInstance, paramValues: ParameterValues<typeof parameters>) => {
    return () => {
        const random = createSeededRandom(paramValues['Random Seed']);
        const randomInterval = (min: number, max: number) => {
            return random() * (max - min) + min;
        };
        // const randomAround = (value: number, ratio = 0.5) => {
        //     return randomInterval(value * ratio, value / ratio);
        // };
        seedRandomnessModules(p5, paramValues['Random Seed']);

        class Branch {
            x: number;
            y: number;
            width: number;
            direction: P5.Vector;

            constructor(x: number, y: number, width: number, direction: P5.Vector) {
                this.x = x;
                this.y = y;
                this.width = width;
                this.direction = direction;
            }

            isFinished() {
                return this.width <= 0;
            }

            draw(p5: P5CanvasInstance) {
                p5.circle(this.x, this.y, this.width);
            }

            update() {
                const split = random() < paramValues['Branch split probability'];
                if (split) {
                    return [
                        new Branch(
                            this.x + this.direction.x,
                            this.y + this.direction.y,
                            this.width - 0.05,
                            this.direction.copy().rotate(-p5.HALF_PI),
                        ),
                        new Branch(
                            this.x + this.direction.x,
                            this.y + this.direction.y,
                            this.width - 0.05,
                            this.direction.copy().rotate(p5.HALF_PI),
                        ),
                    ];
                } else {
                    return [
                        new Branch(
                            this.x + this.direction.x,
                            this.y + this.direction.y,
                            this.width - 0.05,
                            this.direction,
                        ),
                    ];
                }
            }
        }

        const size = 2048;
        p5.blendMode(p5.LIGHTEST);
        p5.createCanvas(size, size);
        p5.background(0);
        p5.fill(255);
        p5.stroke(255);

        let branches = [
            new Branch(
                randomInterval(size / 3, (2 * size) / 3),
                size,
                randomInterval(40, 70),
                p5.createVector(randomInterval(-0.5, 0.5), -1),
            ),
        ];

        while (!branches.every((b) => b.isFinished())) {
            if (random() < 0.01) {
                console.log('Branches amount:', branches.length);
            }
            const newBranches: Branch[] = [];
            for (const branch of branches) {
                branch.draw(p5);
                const newBranch = branch.update();
                newBranches.push(...newBranch);
            }
            branches = newBranches;

            // console.log(
            //     branches.map((b) => b.width),
            //     branches.map((b) => b.isFinished()),
            // );
        }
    };
};
