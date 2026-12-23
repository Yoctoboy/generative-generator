import { P5CanvasInstance, P5Sketch } from '../../components/P5Sketch';
import { Parameter, ParameterValues } from '../../components/Parameter';
import { SketchType } from '../Sketch';
import { setup } from './setup';

const parameters = [] as const satisfies Parameter[];

const Sketch = ({
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    paramValues: _paramValues,
}: {
    paramValues: ParameterValues<typeof parameters>;
}) => {
    const sketch = (p5: P5CanvasInstance) => {
        p5.setup = setup(p5);
    };
    return <P5Sketch sketch={sketch} />;
};

const SortedFaceSketch: SketchType<typeof parameters> = {
    sketch: Sketch,
    parameters,
    sketchName: 'Sorted face',
};
export default SortedFaceSketch;
