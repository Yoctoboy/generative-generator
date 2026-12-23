import { P5CanvasInstance, P5Sketch } from '../../components/P5Sketch';
import { ParameterValues } from '../../components/Parameter';
import { SketchType } from '../Sketch';
import { seedRandomnessModules } from '../utils/seedRandomnessModules';
import { parameters, setup } from './setup';

const Sketch = ({ paramValues }: { paramValues: ParameterValues<typeof parameters> }) => {
    const sketch = (p5: P5CanvasInstance) => {
        seedRandomnessModules(p5, paramValues['Random Seed']);

        // p5.preload = preload(p5);

        p5.setup = setup(p5, paramValues);
    };
    return <P5Sketch sketch={sketch} />;
};

const GlitchyVHSSketch: SketchType<typeof parameters> = {
    sketch: Sketch,
    parameters,
    sketchName: 'GlitchyVHSSketch',
};
export default GlitchyVHSSketch;
