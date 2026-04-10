'use strict';

/** ============================ Beam Analysis Data Type ============================ */

/**
 * Beam material specification.
 *
 * @param {String} name         Material name
 * @param {Object} properties   Material properties {EI : 0, GA : 0, ....}
 */
class Material {
    constructor(name, properties) {
        this.name = name;
        this.properties = properties;
    }
}

/**
 *
 * @param {Number} primarySpan          Beam primary span length
 * @param {Number} secondarySpan        Beam secondary span length
 * @param {Material} material           Beam material object
 */
class Beam {
    constructor(primarySpan, secondarySpan, material) {
        this.primarySpan = primarySpan;
        this.secondarySpan = secondarySpan;
        this.material = material;
    }
}

/** ============================ Beam Analysis Class ============================ */

class BeamAnalysis {
    constructor() {
        this.options = {
            condition: 'simply-supported'
        };

        this.analyzer = {
            'simply-supported': new BeamAnalysis.analyzer.simplySupported(),
            'two-span-unequal': new BeamAnalysis.analyzer.twoSpanUnequal()
        };
    }
    /**
     *
     * @param {Beam} beam
     * @param {Number} load
     */
    getDeflection(beam, load, condition) {
        var analyzer = this.analyzer[condition];

        if (analyzer) {
            return {
                beam: beam,
                load: load,
                points: analyzer.getDeflectionEquation(beam, load)
            };
        } else {
            throw new Error('Invalid condition');
        }
    }
    getBendingMoment(beam, load, condition) {
        var analyzer = this.analyzer[condition];

        if (analyzer) {
            return {
                beam: beam,
                load: load,
                points: analyzer.getBendingMomentEquation(beam, load)
            };
        } else {
            throw new Error('Invalid condition');
        }
    }
    getShearForce(beam, load, condition) {
        var analyzer = this.analyzer[condition];

        if (analyzer) {
            return {
                beam: beam,
                load: load,
                points: analyzer.getShearForceEquation(beam, load)
            };
        } else {
            throw new Error('Invalid condition');
        }
    }
}




/** ============================ Beam Analysis Analyzer ============================ */

/**
 * Available analyzers for different conditions
 */
BeamAnalysis.analyzer = {};

/**
 * Calculate deflection, bending stress and shear stress for a simply supported beam
 *
 * @param {Beam}   beam   The beam object
 * @param {Number}  load    The applied load
 */
BeamAnalysis.analyzer.simplySupported = class {
    constructor(beam, load) {
        this.beam = beam;
        this.load = load;
    }
    getDeflectionEquation(beam, load) {
        const primarySpan = beam.primarySpan || 0;
        const secondarySpan = beam.secondarySpan || 0;
        const length = primarySpan + secondarySpan;
        const convertedEi = beam.material.properties.EI / (1000**3);
        const j2 = beam.material.properties.J2;
        const points = [];
        for (let index = 0; index <= length; index++) {
            const point = {
                x: index.toFixed(2),
                y: -((load * index) / (24 * convertedEi) * (length**3 - 2 * length * index**2 + index**3)) * j2 * 1000,
            };
            points.push(point);
        }
        return points;
    }
    getBendingMomentEquation(beam, load) {
        const primarySpan = beam.primarySpan || 0;
        const secondarySpan = beam.secondarySpan || 0;
        const length = primarySpan + secondarySpan;
        const points = [];
        for (let index = 0; index <= length; index++) {
            const point = {
                x: index.toString(),
                y: ((load * index / 2) * (length - index)) * -1,
            };
            points.push(point);
        }
        return points;
    }
    getShearForceEquation(beam, load) {
        const primarySpan = beam.primarySpan || 0;
        const secondarySpan = beam.secondarySpan || 0;
        const length = primarySpan + secondarySpan;
        const points = [];
        for (let index = 0; index <= length; index++) {
            const point = {
                x: index.toString(),
                y: load * (length/2 - index),
            };
            points.push(point);
        }
        return points;
    }
};


/**
 * Calculate deflection, bending stress and shear stress for a beam with two spans of equal condition
 *
 * @param {Beam}   beam   The beam object
 * @param {Number}  load    The applied load
 */
BeamAnalysis.analyzer.twoSpanUnequal = class {
    constructor(beam, load) {
        this.beam = beam;
        this.load = load;
    }
    getDeflectionEquation(beam, load) {
        const {
            primarySpan,
            length,
            r1,
            r2,
            convertedEi,
            j2,
        } = this.getCalculationVariables(beam, load);
        const points = [];
        
        for (let index = 0; index <= length; index++) {
            const point = {
                x: index.toString(),
                y: 0,
            }
            if (index > primarySpan) {
                point.y = (
                    (r1 * index / 6) * (index ** 2 - primarySpan ** 2) +
                    (r2 * index / 6) * (index ** 2 - 3 * primarySpan * index + 3 * (primarySpan ** 2)) -
                    (r2 * (primarySpan ** 3) / 6) -
                    (load * index / 24) * (index ** 3 - primarySpan ** 3)
                ) / convertedEi * j2 * 1000;
            }
            else {
                point.y = (index / (24 * convertedEi)) * (4 * r1 * (index ** 2) - load * (index ** 3) + load * (primarySpan ** 3) - 4 * r1 * (primarySpan ** 2)) * j2 * 1000;
            }

            points.push(point);
        }

        return points;
    }
    getBendingMomentEquation(beam, load) {
        const {
            primarySpan,
            length,
            r1,
            r2
        } = this.getCalculationVariables(beam, load); 
        const points = [];

        for (let index = 0; index <= length; index++) {
            const point = {
                x: index.toString(),
                y: 0,
            }
            if (index > primarySpan) {
                point.y = -((r1 * index + r2 * (index - primarySpan)) - (0.5 * load * (index ** 2)));
            }
            else {
                point.y = -(r1 * index - 0.5 * load * (index ** 2));
            }
            points.push(point);
        }

        return points;
    }
    getShearForceEquation(beam, load) {
        const {
            primarySpan,
            length,
            r1,
            r2
        } = this.getCalculationVariables(beam, load);
        const points = [];
        
        // Shear force from zero to primary span
        for (let index = 0; index <= primarySpan; index++) {
            const point = {
                x: index.toString(),
                y: r1 - (load * index),
            }
            points.push(point);
        }

        // shear force from primary span to end
        for (let index = primarySpan; index <= length; index++) {
            const point = {
                x: index.toString(),
                y: r1 + r2 - (load * index),
            }
            points.push(point);
        }

        return points;
    }
    getCalculationVariables(beam, load) {
        const primarySpan = beam.primarySpan || 0;
        const secondarySpan = beam.secondarySpan || 0;
        const length = primarySpan + secondarySpan;
        const convertedEi = beam.material.properties.EI / (1000**3)
        const j2 = beam.material.properties.J2
        const m1 = -((load * secondarySpan ** 3) + (load * primarySpan ** 3)) / (8 * length);
        const r1 = m1 / primarySpan + load * primarySpan / 2;
        const r3 = m1 / secondarySpan + load * secondarySpan / 2;
        const r2 = load * primarySpan + load * secondarySpan - r1 - r3;

        return {
            primarySpan,
            secondarySpan,
            length,
            convertedEi,
            j2,
            m1,
            r1,
            r2,
            r3,
        }
    }
};
