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
                equation: analyzer.getDeflectionEquation(beam, load)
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
                equation: analyzer.getBendingMomentEquation(beam, load)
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
                equation: analyzer.getShearForceEquation(beam, load)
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
        return function (x) {
            const {
                length,
                convertedEi,
                j2
            } = getCalculationVariables(beam, load);
            return {
                x: x,
                y: -((load * x) / (24 * convertedEi) * (length**3 - 2 * length * x**2 + x**3)) * j2 * 1000,
            };
        };
    }
    getBendingMomentEquation(beam, load) {
        return function (x) {
            const { length } = getCalculationVariables(beam, load);
            return {
                x: x,
                y: ((load * x / 2) * (length - x)) * -1,
            };
        };
    }
    getShearForceEquation(beam, load) {
        return function (x) {
            const { length } = getCalculationVariables(beam, load);
            return {
                x: x,
                y: load * (length / 2 - x),
            };
        };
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
        return function (x) {
            const {
                primarySpan,
                r1,
                r2,
                convertedEi,
                j2,
            } = getCalculationVariables(beam, load);

            let y = 0;
            if (x > primarySpan) {
                y = (
                    (r1 * x / 6) * (x ** 2 - primarySpan ** 2) +
                    (r2 * x / 6) * (x ** 2 - 3 * primarySpan * x + 3 * (primarySpan ** 2)) -
                    (r2 * (primarySpan ** 3) / 6) -
                    (load * x / 24) * (x ** 3 - primarySpan ** 3)
                ) / convertedEi * j2 * 1000;
            }
            else {
                y = (
                    x / (24 * convertedEi)) *
                    (4 * r1 * (x ** 2) -
                    load * (x ** 3) +
                    load * (primarySpan ** 3) -
                    4 * r1 * (primarySpan ** 2)
                ) * j2 * 1000;
            }

            return {
                x: x,
                y: y
            };
        };
    }
    getBendingMomentEquation(beam, load) {
        return function (x) {
            const {
                primarySpan,
                r1,
                r2,
            } = getCalculationVariables(beam, load);

            let y = 0;
            if (x > primarySpan) {
                y = -((r1 * x + r2 * (x - primarySpan)) - (0.5 * load * (x ** 2)));
            }
            else {
                y = -(r1 * x - 0.5 * load * (x ** 2));
            }

            return {
                x: x,
                y: y
            };
        };
    }
    getShearForceEquation(beam, load) {
        return function (x) {
            const {
                primarySpan,
                r1,
                r2,
            } = getCalculationVariables(beam, load);
            
            if (x === primarySpan) {
                return [
                    {
                        x: x,
                        y: r1 - (load * x),
                    },
                    {
                        x: x,
                        y: r1 + r2 - (load * x),
                    }
                ];
            }
            
            const r2Value = x < primarySpan ? 0 : r2;
            
            return {
                x: x,
                y: r1 + r2Value - (load * x)
            };
        };
    }
};

function getCalculationVariables(beam, load) {
    const { primarySpan, secondarySpan } = beam;
    const length = (primarySpan || 0) + (secondarySpan || 0);
    
    const { EI, J2: j2 } = beam.material.properties;
    const convertedEi = EI / (1000**3);
    
    const m1 = -((load * secondarySpan ** 3) + (load * primarySpan ** 3)) / (8 * length);
    const r1 = m1 / primarySpan + load * primarySpan / 2;
    const r3 = m1 / secondarySpan + load * secondarySpan / 2;
    const r2 = load * primarySpan + load * secondarySpan - r1 - r3;

    return {
        primarySpan,
        length,
        convertedEi,
        j2,
        r1,
        r2,
    }
}