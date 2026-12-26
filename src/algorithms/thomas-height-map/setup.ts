import P5 from 'p5';
import { P5CanvasInstance } from '../../components/P5Sketch';
import { Parameter, ParameterValues, randomSeedParameter } from '../../components/Parameter';
import { createSeededRandom } from '../utils/seededRandom';

export const parameters = [randomSeedParameter] as const satisfies Parameter[];

const size = 1024;
const r = 10;
const cellSize = r / Math.sqrt(2);
const gridRowsCols = Math.ceil(size / cellSize);
const grid: (P5.Vector | null)[] = Array(gridRowsCols * gridRowsCols).fill(null);

const addToGrid = (p: P5.Vector) => {
    const col = Math.floor(p.x / cellSize);
    const row = Math.floor(p.y / cellSize);
    grid[row * gridRowsCols + col] = p;
};

const getGridPoint = (col: number, row: number) => {
    return grid[row * gridRowsCols + col] || null;
};

const drawPoint = (p5: P5CanvasInstance, p: P5.Vector) => {
    p5.circle(p.x, p.y, 2);
};

const isValid = (p: P5.Vector): boolean => {
    if (p.x < 0 || p.x > size || p.y < 0 || p.y > size) return false;
    const pCol = Math.floor(p.x / cellSize);
    const pRow = Math.floor(p.y / cellSize);
    for (let col = pCol - 2; col <= pCol + 2; col++) {
        for (let row = pRow - 2; row <= pRow + 2; row++) {
            if (col < 0 || row < 0 || col > gridRowsCols || row > gridRowsCols) continue;
            const gridPoint = getGridPoint(col, row);
            if (gridPoint !== null) {
                if (p.dist(gridPoint) < r) {
                    return false;
                }
            }
        }
    }
    return true;
};

export const setup = (p5Canvas: P5CanvasInstance, paramValues: ParameterValues<typeof parameters>) => {
    return () => {
        grid.forEach((v, i) => (grid[i] = null));
        const random = createSeededRandom(paramValues['Random Seed']);
        p5Canvas.createCanvas(size, size);
        p5Canvas.background(0);
        p5Canvas.fill(255);
        p5Canvas.stroke(255);

        const points = [];
        const active: P5.Vector[] = [];
        const k = 30;

        const firstPoint = p5Canvas.createVector(random() * size, random() * size);
        points.push(firstPoint);
        active.push(firstPoint);
        addToGrid(firstPoint);

        while (active.length != 0) {
            const randomPointIndex = Math.floor(random() * active.length);
            const randomPoint = active[randomPointIndex];
            let tryIndex = 1;
            let validCandidateFound = false;
            while (tryIndex <= k) {
                const angle = random() * Math.PI * 2;
                const distance = r * (1 + random()); // between r and 2r
                const candidate = P5.Vector.fromAngle(angle, distance).add(randomPoint);
                if (isValid(candidate)) {
                    validCandidateFound = true;
                    points.push(candidate);
                    active.push(candidate);
                    addToGrid(candidate);
                    break;
                }
                tryIndex++;
            }
            if (!validCandidateFound) {
                active.splice(randomPointIndex, 1);
            }
        }

        for (const p of points) {
            drawPoint(p5Canvas, p);
        }
    };
};
