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
        initialValue: 0.001,
        step: 0.0001,
        type: ParameterType.SLIDER,
    },
    {
        name: 'Elbow probability',
        minValue: 0,
        maxValue: 0.01,
        initialValue: 0.003,
        step: 0.0005,
        type: ParameterType.SLIDER,
    },
    {
        name: 'Min steps before splitting',
        minValue: 0,
        maxValue: 1000,
        initialValue: 200,
        step: 1,
        type: ParameterType.SLIDER,
    },
] as const satisfies Parameter[];

const occupiedPositions: [number, number][] = [];

export const setup = (p5: P5CanvasInstance, paramValues: ParameterValues<typeof parameters>) => {
    return () => {
        let split = 0;
        const random = createSeededRandom(paramValues['Random Seed']);
        const randomInterval = (min: number, max: number) => {
            return random() * (max - min) + min;
        };
        // const randomAround = (value: number, ratio = 0.5) => {
        //     return randomInterval(value * ratio, value / ratio);
        // };
        seedRandomnessModules(p5, paramValues['Random Seed']);
        const upUnitVector = p5.createVector(0, -1);

        class Branch {
            x: number;
            y: number;
            width: number;
            direction: P5.Vector;
            stepsSinceLastSplit: number;
            stepsSinceLastElbow: number;

            constructor(
                x: number,
                y: number,
                width: number,
                direction: P5.Vector,
                stepsSinceLastSplit: number = 0,
                stepsSinceLastElbow: number = 0,
            ) {
                this.x = x;
                this.y = y;
                this.width = width;
                this.direction = direction;
                this.stepsSinceLastSplit = stepsSinceLastSplit;
                this.stepsSinceLastElbow = stepsSinceLastElbow;
            }

            isFinished() {
                return this.width <= 10;
            }

            drawAtCurrentPosition() {
                p5.circle(this.x, this.y, this.width);
            }

            update() {
                this.x += this.direction.x;
                this.y += this.direction.y;
                this.width -= 0.08;
                this.stepsSinceLastElbow += 1;
                this.stepsSinceLastSplit += 1;
            }

            shouldSplit() {
                const branchSplitProbability =
                    this.stepsSinceLastSplit > 400
                        ? paramValues['Branch split probability'] * 2
                        : paramValues['Branch split probability'];
                return (
                    random() < branchSplitProbability &&
                    this.width > 40 &&
                    this.stepsSinceLastSplit > paramValues['Min steps before splitting'] &&
                    this.stepsSinceLastElbow > size / 50
                );
            }

            shouldElbow() {
                return random() < paramValues['Elbow probability'] && this.stepsSinceLastElbow > 20;
            }

            // to update
            findSplittingDirections() {
                let newDirection1 = upUnitVector.copy();
                let newDirection2 = upUnitVector.copy();
                while (Math.abs(newDirection1.angleBetween(newDirection2)) < p5.PI / 6) {
                    newDirection1 = this.direction
                        .copy()
                        .rotate(randomInterval(-3 * p5.QUARTER_PI, 0))
                        .normalize();
                    while (newDirection1.y > 0) {
                        newDirection1.add(upUnitVector).normalize();
                    }
                    newDirection2 = this.direction
                        .copy()
                        .rotate(randomInterval(0, 3 * p5.QUARTER_PI))
                        .normalize();
                    while (newDirection2.y > 0) {
                        newDirection2.add(upUnitVector).normalize();
                    }
                }
                return [newDirection1, newDirection2];
            }

            draw() {
                if (this.isFinished()) return;
                if (this.shouldSplit()) {
                    split++;
                    console.log('Split n°', split);
                    const [newDirection1, newDirection2] = this.findSplittingDirections();
                    const branch1 = new Branch(this.x, this.y, this.width / 1.1, newDirection1, 0, 0);
                    branch1.draw();
                    const branch2 = new Branch(this.x, this.y, this.width / 1.1, newDirection2, 0, 0);
                    branch2.draw();
                } else {
                    if (this.shouldElbow()) {
                        this.direction.rotate(randomInterval(-p5.PI / 8, p5.PI / 8));
                    }
                    this.drawAtCurrentPosition();
                    this.update();
                    this.draw();
                }
            }

            updateAndReturnNewBranches() {
                if (this.shouldSplit()) {
                    let newDirection1 = upUnitVector.copy();
                    let newDirection2 = upUnitVector.copy();
                    while (Math.abs(newDirection1.angleBetween(newDirection2)) < p5.PI / 6) {
                        newDirection1 = this.direction
                            .copy()
                            .rotate(randomInterval(-3 * p5.QUARTER_PI, 0))
                            .normalize();
                        while (newDirection1.y > 0) {
                            newDirection1.add(upUnitVector).normalize();
                        }
                        newDirection2 = this.direction
                            .copy()
                            .rotate(randomInterval(0, 3 * p5.QUARTER_PI))
                            .normalize();
                        while (newDirection2.y > 0) {
                            newDirection2.add(upUnitVector).normalize();
                        }
                    }
                    return [
                        new Branch(this.x, this.y, this.width / randomInterval(1.1, 1.2), newDirection1),
                        new Branch(this.x, this.y, this.width / randomInterval(1.1, 1.2), newDirection2),
                    ];
                } else {
                    const elbow = random() < paramValues['Elbow probability'];
                    const newDirection = elbow
                        ? this.direction.copy().rotate(randomInterval(-p5.PI / 8, p5.PI / 8))
                        : this.direction.copy().rotate(randomInterval(-p5.PI / 200, p5.PI / 200));
                    while (newDirection.y > 0) {
                        newDirection.add(upUnitVector).normalize();
                    }
                    const newWidth = this.width - (0.07 * 2048) / size;
                    return [
                        new Branch(
                            this.x + this.direction.x,
                            this.y + this.direction.y,
                            newWidth,
                            newDirection,
                            elbow ? 0 : this.stepsSinceLastElbow + 1,
                            this.stepsSinceLastSplit + 1,
                        ),
                    ];
                }
            }
        }

        const size = 2048;
        p5.createCanvas(size, size);
        p5.background(0);
        p5.blendMode(p5.LIGHTEST);
        p5.fill(p5.color('#EDE8D0'));
        p5.stroke(p5.color('#EDE8D0'));

        const trunk = new Branch(
            randomInterval(size / 3, (2 * size) / 3),
            size,
            randomInterval(300, 400),
            p5.createVector(randomInterval(-0.2, 0.2), -1).normalize(),
            0,
            0,
        );

        trunk.draw();
    };
};
