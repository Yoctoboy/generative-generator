import P5 from 'p5';
import { useEffect, useRef } from 'react';

export type P5CanvasInstance = P5;
export type P5SketchFunction = (p5: P5CanvasInstance) => void;

/**
 * Mounts a p5 instance-mode sketch in a div, and tears it down on unmount.
 * A new `sketch` function (e.g. one closing over new parameter values) restarts the sketch from scratch.
 *
 * p5 v2 starts instances asynchronously: the canvas only exists a few microtasks after `new P5()`,
 * so calling `remove()` right away (as React StrictMode does when it mounts/unmounts/remounts) is a no-op,
 * and the instance would later add its canvas anyway. To guard against that, each instance gets its own
 * node that is detached on cleanup, and a cancelled instance skips the sketch's setup and removes itself
 * once p5 is done starting it.
 */
export const P5Sketch = ({ sketch }: { sketch: P5SketchFunction }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (container === null) return;

        const node = document.createElement('div');
        container.appendChild(node);
        let cancelled = false;

        const instance = new P5((p5: P5CanvasInstance) => {
            sketch(p5);
            const sketchSetup = p5.setup;
            p5.setup = async () => {
                if (cancelled) {
                    p5.noLoop();
                    setTimeout(() => void p5.remove());
                    return;
                }
                await sketchSetup?.call(p5);
            };
        }, node);

        return () => {
            cancelled = true;
            void instance.remove();
            node.remove();
        };
    }, [sketch]);

    return <div ref={containerRef} />;
};
