import { P5CanvasInstance, P5Sketch } from '../../components/P5Sketch';
import { ParameterValues } from '../../components/Parameter';
import { SketchType } from '../Sketch';
import { parameters, setup } from './setup';
import { seedRandomnessModules } from '../utils/seedRandomnessModules';

const Sketch = ({
    paramValues,
}: {
    paramValues: ParameterValues<typeof parameters>;
}) => {
    const sketch = (p5: P5CanvasInstance) => {
        seedRandomnessModules(p5, paramValues['Random Seed']);
        p5.setup = setup(p5, paramValues);
    };
    return <P5Sketch sketch={sketch} />;
};

const TendrilsSketch: SketchType<typeof parameters> = {
    sketch: Sketch,
    parameters,
    sketchName: 'Tendrils',
};
export default TendrilsSketch;
